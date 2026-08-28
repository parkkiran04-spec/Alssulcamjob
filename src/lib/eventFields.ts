import type { FieldCategory } from "./events";

// 실시간으로 크롤링되는 학사공지/일정 데이터는 애초에 "분야" 정보가 없다. 제목+요약에
// 들어간 키워드로 느슨하게 분야를 추정한다(정확한 분류가 아니라 필터링을 위한 근사치).
const FIELD_KEYWORDS: Array<{ field: FieldCategory; keywords: string[] }> = [
  { field: "design", keywords: ["디자인", "미술", "일러스트", "시각디자인", "산업디자인", "디자이너"] },
  { field: "ad", keywords: ["광고", "홍보", "마케팅", "브랜드", "콘텐츠 공모"] },
  { field: "ai", keywords: ["AI", "인공지능", "머신러닝", "딥러닝", "빅데이터", "데이터분석", "데이터 분석"] },
  { field: "startup", keywords: ["창업", "스타트업", "예비창업", "청년창업", "기업가정신"] },
  { field: "it", keywords: ["IT", "소프트웨어", "SW", "개발자", "코딩", "프로그래밍", "앱 개발", "웹개발", "정보통신", "ICT"] },
];

export function inferFields(title: string, summary: string): FieldCategory[] {
  const text = `${title} ${summary}`;
  const found = new Set<FieldCategory>();
  for (const { field, keywords } of FIELD_KEYWORDS) {
    if (keywords.some((keyword) => text.includes(keyword))) found.add(field);
  }
  return Array.from(found);
}
