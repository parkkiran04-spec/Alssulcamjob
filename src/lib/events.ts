export type EventCategory =
  | "academic"
  | "contest"
  | "activity"
  | "career"
  | "campusHiring"
  | "exchange";

// 기존 카테고리(학사공지/공모전/취업 등)와는 완전히 독립적으로 작동하는 두 번째 축의
// 필터. 예: 카테고리="공모전" + 분야="AI"를 동시에 선택하면 AI 관련 공모전만 남는다.
export type FieldCategory = "design" | "ad" | "ai" | "startup" | "it";

export interface SchoolEvent {
  id: string;
  category: EventCategory;
  title: string;
  postedAt: string; // YYYY-MM-DD. kind="period"면 시작일
  deadline?: string; // YYYY-MM-DD. kind="period"면 종료일
  summary: string;
  sourceUrl: string;
  kind?: "notice" | "period";
  // 실시간 크롤링 데이터는 처음엔 비어 있고, useSchoolEvents가 제목/요약 키워드로
  // 자동 추정해서 채워준다(lib/eventFields.ts). 로컬 샘플 데이터는 여기서 직접 지정.
  fields?: FieldCategory[];
}

export interface CategoryMeta {
  label: string;
  emoji: string;
  color: string;
}

export const CATEGORIES: Record<EventCategory, CategoryMeta> = {
  academic: { label: "학사공지", emoji: "📘", color: "#5B8DEF" },
  activity: { label: "행사/모집", emoji: "🎉", color: "#FF7A45" },
  contest: { label: "공모전", emoji: "🏆", color: "#F5A623" },
  career: { label: "취업", emoji: "💼", color: "#12B76A" },
  campusHiring: { label: "교내채용", emoji: "🧑‍💼", color: "#7C5CFC" },
  exchange: { label: "국제교류", emoji: "🌏", color: "#00B8D9" },
};

export const CATEGORY_ORDER: EventCategory[] = [
  "academic",
  "activity",
  "contest",
  "career",
  "campusHiring",
  "exchange",
];

export interface FieldMeta {
  label: string;
  emoji: string;
  color: string;
}

export const FIELD_CATEGORIES: Record<FieldCategory, FieldMeta> = {
  design: { label: "디자인·미술", emoji: "🎨", color: "#E85D9C" },
  ad: { label: "광고·홍보", emoji: "📣", color: "#FF9F1C" },
  ai: { label: "AI", emoji: "🤖", color: "#6C5CE7" },
  startup: { label: "창업", emoji: "🚀", color: "#00B894" },
  it: { label: "IT", emoji: "💻", color: "#2D9CDB" },
};

export const FIELD_CATEGORY_ORDER: FieldCategory[] = ["design", "ad", "ai", "startup", "it"];

// 학교 홈페이지에 학생 대상 채용정보 게시판(공식 목록형)이 없어 취업 카테고리만
// 샘플 데이터로 대체한다(§9 제약사항).
export const SCHOOL_EVENTS: SchoolEvent[] = [
  {
    id: "career-sample-1",
    category: "career",
    title: "2026 하반기 부산·경남 중소기업 공동채용 박람회",
    postedAt: "2026-08-20",
    deadline: "2026-09-10",
    summary: "부산·경남 지역 중소기업 120여 곳이 참여하는 채용 박람회. 사전 등록 시 우선 면접 기회 제공.",
    sourceUrl: "https://www.work.go.kr",
    kind: "notice",
  },
  {
    id: "career-sample-2",
    category: "career",
    title: "삼성전자 SW 역량테스트(SCT) 상시 접수",
    postedAt: "2026-08-15",
    deadline: "2026-09-05",
    summary: "채용 연계형 SW 역량테스트. 통과 시 서류 전형 면제 혜택.",
    sourceUrl: "https://www.samsungcareers.com",
    kind: "notice",
    fields: ["it"],
  },
  {
    id: "career-sample-3",
    category: "career",
    title: "부산 남구 청년 인턴십 지원 사업 모집",
    postedAt: "2026-08-25",
    deadline: "2026-09-15",
    summary: "부산 남구 소재 기업 대상 3개월 인턴십, 인턴 수료 시 취업장려금 지급.",
    sourceUrl: "https://www.busan.go.kr",
    kind: "notice",
  },
  {
    id: "career-sample-4",
    category: "career",
    title: "공공기관 청년인턴 통합 채용 공고",
    postedAt: "2026-08-10",
    deadline: "2026-08-31",
    summary: "부산 지역 공공기관 15곳 청년인턴 동시 채용. 기관별 상이한 자격요건 확인 필요.",
    sourceUrl: "https://www.alio.go.kr",
    kind: "notice",
  },
  {
    id: "career-sample-5",
    category: "career",
    title: "IT 스타트업 연합 채용설명회 - 부산 캠퍼스타운",
    postedAt: "2026-09-01",
    deadline: "2026-09-20",
    summary: "부산 소재 IT 스타트업 20곳이 참여하는 연합 채용설명회 및 실무진 멘토링.",
    sourceUrl: "https://www.k-startup.go.kr",
    kind: "notice",
    fields: ["it", "startup"],
  },
];
