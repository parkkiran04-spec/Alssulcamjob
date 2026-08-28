import Link from "next/link";
import ThemeSwitcher from "@/components/ThemeSwitcher";

const FEATURES = [
  {
    href: "/events",
    emoji: "🗓️",
    title: "학생 일정 허브",
    description: "학사·행사/모집·공모전·취업·교내채용·국제교류 소식을 한곳에서, 캘린더로 정리해드려요.",
    ready: true,
  },
  {
    href: "/lunch",
    emoji: "🍽️",
    title: "점심 룰렛",
    description: "학교 주변 도보/배달 식당·메뉴를 룰렛으로 추천해드려요.",
    ready: true,
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
      <p className="glass-pill w-fit px-4 py-1.5 text-xs font-bold tracking-wide text-[var(--glass-muted)]">
        동명대학교 캠퍼스 유틸리티
      </p>
      <h1 className="themedHeading mt-6 max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
        학교 소식과 점심 고민,
        <br />
        한 곳에서 끝내요.
      </h1>
      <p className="mt-4 max-w-xl text-base text-[var(--glass-muted)]">
        여기저기 흩어진 공지·일정을 카테고리와 캘린더로 정리하고, 즐겨찾기한 소식은 마감 전에
        알림으로 챙겨드려요.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {FEATURES.map((feature) => {
          const content = (
            <div
              className={`glass-card h-full p-6 transition ${
                feature.ready ? "hover:bg-[var(--glass-bg-strong)]" : "opacity-60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{feature.emoji}</span>
                {!feature.ready && (
                  <span className="glass-pill px-2.5 py-1 text-[10px] font-bold text-[var(--glass-muted)]">
                    준비 중
                  </span>
                )}
              </div>
              <h2 className="mt-4 text-lg font-bold text-white">{feature.title}</h2>
              <p className="mt-2 text-sm text-[var(--glass-muted)]">{feature.description}</p>
            </div>
          );

          return feature.ready ? (
            <Link key={feature.title} href={feature.href}>
              {content}
            </Link>
          ) : (
            <div key={feature.title}>{content}</div>
          );
        })}
      </div>

      <ThemeSwitcher />
    </main>
  );
}
