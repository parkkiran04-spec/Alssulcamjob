export type LunchMode = "도보" | "배달";

export interface MenuItem {
  name: string;
  modes: LunchMode[];
  icon: string;
  price: number;
  // 이 메뉴의 특징 태그(국물/면류/밥류/매콤 등). 룰렛 결과와 완전히 같은 메뉴를
  // 파는 식당이 없을 때, 실제 식당 메뉴 중 이 태그를 가장 많이 공유하는 메뉴를
  // "비슷한 메뉴"로 대신 추천하는 데 쓰인다 (lib/lunch/matching.ts 참고).
  tags: string[];
}

// 카테고리(한식/양식/...) → 세부 메뉴 목록. icon은 지금은 이모지지만,
// 나중에 "assets/gukbap.png" 같은 이미지 경로로 바꿔도 결과 배지 구조는 그대로 써먹을 수 있어요.
export const MENU_TREE: Record<string, MenuItem[]> = {
  "한식": [
    { name: "국밥", modes: ["도보", "배달"], icon: "🍲", price: 8000, tags: ["국물", "밥류", "얼큰"] },
    { name: "국수", modes: ["도보"], icon: "🍜", price: 7500, tags: ["면류", "국물"] },
    { name: "덮밥", modes: ["배달"], icon: "🍚", price: 8500, tags: ["밥류"] },
    { name: "비빔밥", modes: ["도보", "배달"], icon: "🥗", price: 8000, tags: ["밥류", "매콤"] },
    { name: "찌개", modes: ["도보"], icon: "🍛", price: 8500, tags: ["국물", "얼큰", "매콤"] },
  ],
  "양식": [
    { name: "파스타", modes: ["도보", "배달"], icon: "🍝", price: 11000, tags: ["면류", "크림"] },
    { name: "스테이크", modes: ["도보"], icon: "🥩", price: 13000, tags: ["구이", "고기"] },
    { name: "샐러드", modes: ["도보", "배달"], icon: "🥙", price: 9000, tags: ["가벼움", "채소"] },
    { name: "포케", modes: ["배달"], icon: "🍱", price: 10000, tags: ["밥류", "가벼움", "회"] },
    { name: "리조또", modes: ["도보", "배달"], icon: "🥘", price: 11000, tags: ["밥류", "크림"] },
  ],
  "중식": [
    { name: "짜장면", modes: ["도보", "배달"], icon: "🍜", price: 7000, tags: ["면류"] },
    { name: "짬뽕", modes: ["도보", "배달"], icon: "🍲", price: 8000, tags: ["면류", "국물", "매콤"] },
    { name: "마라탕", modes: ["배달"], icon: "🌶️", price: 12000, tags: ["국물", "매콤", "얼큰"] },
    { name: "양꼬치", modes: ["도보"], icon: "🍢", price: 12000, tags: ["구이", "고기"] },
    { name: "탕수육", modes: ["도보", "배달"], icon: "🍖", price: 13000, tags: ["튀김", "고기"] },
  ],
  "일식": [
    { name: "돈카츠", modes: ["도보"], icon: "🍱", price: 9500, tags: ["튀김", "고기"] },
    { name: "초밥", modes: ["도보", "배달"], icon: "🍣", price: 13000, tags: ["회", "밥류"] },
    { name: "라멘", modes: ["도보"], icon: "🍜", price: 9000, tags: ["면류", "국물"] },
    { name: "카레", modes: ["도보", "배달"], icon: "🍛", price: 8500, tags: ["카레", "밥류"] },
    { name: "우동", modes: ["도보", "배달"], icon: "🍜", price: 8000, tags: ["면류", "국물"] },
  ],
  "패스트푸드": [
    { name: "버거", modes: ["도보", "배달"], icon: "🍔", price: 6500, tags: ["빵", "고기"] },
    { name: "피자", modes: ["배달"], icon: "🍕", price: 13000, tags: ["빵", "치즈"] },
    { name: "치킨", modes: ["배달"], icon: "🍗", price: 13000, tags: ["튀김", "고기"] },
    { name: "샌드위치", modes: ["도보"], icon: "🥪", price: 6000, tags: ["빵", "가벼움"] },
    { name: "핫도그", modes: ["도보"], icon: "🌭", price: 6000, tags: ["빵", "튀김"] },
  ],
  "분식": [
    { name: "떡볶이", modes: ["도보", "배달"], icon: "🍢", price: 6000, tags: ["매콤", "분식"] },
    { name: "김밥", modes: ["도보"], icon: "🍙", price: 6000, tags: ["밥류", "분식", "가벼움"] },
    { name: "순대", modes: ["도보"], icon: "🍥", price: 7000, tags: ["분식", "고기"] },
    { name: "튀김", modes: ["도보", "배달"], icon: "🍤", price: 6500, tags: ["튀김", "분식"] },
    { name: "라볶이", modes: ["도보", "배달"], icon: "🍲", price: 6500, tags: ["면류", "매콤", "국물"] },
  ],
  "도시락": [
    { name: "제육도시락", modes: ["배달"], icon: "🍱", price: 7000, tags: ["밥류", "매콤", "고기"] },
    { name: "치킨마요도시락", modes: ["배달"], icon: "🍱", price: 6500, tags: ["밥류", "튀김", "고기"] },
    { name: "오므라이스", modes: ["도보"], icon: "🍳", price: 7500, tags: ["밥류", "계란"] },
    { name: "비빔도시락", modes: ["도보", "배달"], icon: "🍱", price: 7000, tags: ["밥류", "매콤"] },
    { name: "김치볶음밥도시락", modes: ["배달"], icon: "🍚", price: 6500, tags: ["밥류", "매콤", "얼큰"] },
  ],
};
