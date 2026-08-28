// 서버 컴포넌트(layout.tsx)에서도 값을 그대로 읽을 수 있도록,
// "use client" 경계가 없는 순수 상수 모듈로 분리한다.
// (클라이언트 모듈의 값 export를 서버 컴포넌트에서 import하면 참조가 undefined로
// 치환되는 Next.js RSC 클라이언트 레퍼런스 동작 때문에 분리가 필요함.)

export type ThemeId = "default" | "pixel" | "cute" | "soft" | "bold";

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  description: string;
  // 미리보기 스와치용 3색: [배경, 강조색1, 강조색2]
  swatch: [string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: "default",
    label: "기본",
    description: "지금 쓰고 있는 다크 히어로 + 라이트 카드",
    swatch: ["#0B1220", "#5B8DEF", "#22D3EE"],
  },
  {
    id: "pixel",
    label: "도트 · 픽셀 게임",
    description: "파스텔 핑크·옐로우·스카이블루 그라데이션, 픽셀 폰트",
    swatch: ["#FFD6E8", "#FFD23F", "#BAE6FD"],
  },
  {
    id: "cute",
    label: "귀여운 스타일",
    description: "파스텔 라벤더 + 베이비블루, 아주 둥근 카드",
    swatch: ["#4A3F6B", "#8FC1E3", "#F4A6C6"],
  },
  {
    id: "soft",
    label: "깔끔하고 부드럽게",
    description: "슬레이트 + 틸 톤, 넉넉한 여백",
    swatch: ["#2B3440", "#5EB6A8", "#8FA3E8"],
  },
  {
    id: "bold",
    label: "깔끔하고 잘 보이게",
    description: "크림 배경 + 굵은 테두리 + 라임그린 고대비",
    swatch: ["#0D0D0D", "#CFFF04", "#FAF7ED"],
  },
];

export const STORAGE_KEY = "campus-hub:theme";
export const DEFAULT_THEME: ThemeId = "default";
