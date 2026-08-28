"use client";

import dynamic from "next/dynamic";

// 원판 애니메이션 + Leaflet 지도가 window/document에 크게 의존해서
// 서버 렌더링 없이 클라이언트에서만 그려요.
const LunchRoulette = dynamic(() => import("@/components/lunch/LunchRoulette"), {
  ssr: false,
});

export default function LunchPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <LunchRoulette />
    </main>
  );
}
