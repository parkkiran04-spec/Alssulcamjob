import type { MenuItem } from "./menus";
import { RESTAURANTS, type Restaurant, type RestaurantDish } from "./restaurants";
import { isRestaurantEligible } from "./eligibility";

// 실제 식당 메뉴 이름(자유 텍스트)에는 태그가 없어서, 이름에 들어간 키워드로
// "국물류인지/면인지/밥인지/매운지" 같은 특징을 추론한다. 외부 API 없이 로컬
// 규칙만으로 동작하는 1차 구현 — 정확한 영양/맛 분류가 아니라, 룰렛 결과와
// "결이 비슷한 메뉴"를 찾기 위한 느슨한 근사치라는 점에 유의한다.
const KEYWORD_TAGS: Array<{ keywords: string[]; tags: string[] }> = [
  { keywords: ["찌개", "탕", "국밥", "해장국", "감자탕", "찜", "전골"], tags: ["국물", "얼큰"] },
  { keywords: ["국수", "칼국수", "우동", "라면", "냉면", "밀면"], tags: ["면류", "국물"] },
  { keywords: ["짜장", "짬뽕"], tags: ["면류"] },
  { keywords: ["마라"], tags: ["국물", "매콤", "얼큰"] },
  { keywords: ["비빔", "덮밥", "볶음밥", "도시락", "솥밥", "정식", "덮가"], tags: ["밥류"] },
  { keywords: ["초밥", "회덮밥", "물회", "육회"], tags: ["회"] },
  { keywords: ["까스", "가스", "탕수육", "강정", "튀김"], tags: ["튀김"] },
  { keywords: ["치킨", "닭"], tags: ["고기", "튀김"] },
  { keywords: ["피자"], tags: ["빵", "치즈"] },
  { keywords: ["버거", "샌드위치", "토스트", "핫도그", "베이글"], tags: ["빵"] },
  { keywords: ["매운", "떡볶이", "엽기", "매콤", "청양"], tags: ["매콤"] },
  { keywords: ["샐러드", "포케"], tags: ["가벼움", "채소"] },
  { keywords: ["파스타", "리조또", "크림"], tags: ["면류", "크림"] },
  { keywords: ["삼겹", "곱도리탕", "닭도리탕", "양꼬치", "스테이크", "곱창"], tags: ["고기"] },
  { keywords: ["카레"], tags: ["카레", "밥류"] },
  { keywords: ["김밥", "충무"], tags: ["분식", "가벼움"] },
  { keywords: ["순대"], tags: ["분식"] },
];

export function inferDishTags(dishName: string): string[] {
  const tags = new Set<string>();
  for (const { keywords, tags: matchedTags } of KEYWORD_TAGS) {
    if (keywords.some((keyword) => dishName.includes(keyword))) {
      matchedTags.forEach((tag) => tags.add(tag));
    }
  }
  return Array.from(tags);
}

function normalize(name: string): string {
  return name.replace(/\s+/g, "");
}

// 이름이 서로 부분 문자열로 겹치면(예: "짜장면" ~ "짜장면", "비빔밥" ~ "육회비빔밥")
// 사실상 같은 메뉴로 본다.
function isNameMatch(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  if (na.length < 2 || nb.length < 2) return na === nb;
  return na.includes(nb) || nb.includes(na);
}

function overlapScore(a: string[], b: string[]): number {
  const setB = new Set(b);
  return a.reduce((count, tag) => count + (setB.has(tag) ? 1 : 0), 0);
}

export type MatchType = "exact" | "similar" | "category";

export interface RestaurantMatch {
  restaurant: Restaurant;
  dish: RestaurantDish | null;
  matchType: MatchType;
}

// 룰렛 결과(targetItem)와 가장 잘 맞는 "식당 + 그 식당의 실제 메뉴" 조합을 고른다.
//
// 등급(matchType):
// - "exact": 식당의 실제 메뉴 이름이 룰렛 결과 이름과 겹친다(예: "짜장면" ~ "짜장면").
// - "similar": 이름은 다르지만 태그가 1개 이상 겹치는 메뉴가 있다
//   (예: "찌개"(국물·얼큰) 당첨 → "한양김치찜"의 "김치찜"(국물·얼큰) 추천).
// - "category": 같은 카테고리의 식당이긴 하지만 태그가 겹치는 메뉴를 못 찾았다
//   (또는 그 식당의 실제 메뉴 데이터가 아직 없다) — 카테고리만 보고 추천하는 최후 등급.
//
// 동점일 때는 매번 같은 식당만 나오지 않도록 그 안에서 무작위로 고른다.
export function findBestRestaurantMatch(
  category: string,
  targetItem: MenuItem,
  mode: string
): RestaurantMatch | null {
  const candidates = (RESTAURANTS[category] || []).filter((r) => isRestaurantEligible(r, mode));
  if (candidates.length === 0) return null;

  const targetTags = targetItem.tags ?? [];
  const scored: Array<{ restaurant: Restaurant; dish: RestaurantDish | null; matchType: MatchType; score: number }> =
    [];

  for (const restaurant of candidates) {
    const dishes = restaurant.menu ?? [];
    if (dishes.length === 0) {
      scored.push({ restaurant, dish: null, matchType: "category", score: 0 });
      continue;
    }

    for (const dish of dishes) {
      if (isNameMatch(dish.name, targetItem.name)) {
        scored.push({ restaurant, dish, matchType: "exact", score: 100 });
        continue;
      }
      const score = overlapScore(targetTags, inferDishTags(dish.name));
      scored.push({ restaurant, dish, matchType: score > 0 ? "similar" : "category", score });
    }
  }

  if (scored.length === 0) return null;

  const maxScore = Math.max(...scored.map((s) => s.score));
  const best = scored.filter((s) => s.score === maxScore);
  const pick = best[Math.floor(Math.random() * best.length)];
  return { restaurant: pick.restaurant, dish: pick.dish, matchType: pick.matchType };
}
