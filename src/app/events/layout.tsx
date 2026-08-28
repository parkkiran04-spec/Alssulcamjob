import type { ReactNode } from "react";
import NavTabs from "@/components/events/NavTabs";

export default function EventsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pb-16 sm:px-6">
      <div className="py-8">
        <p className="text-xs font-bold tracking-wide text-[var(--glass-muted)]">동명대학교</p>
        <h1 className="themedHeading mt-2 text-3xl font-extrabold text-white">학생 일정 허브</h1>
        <p className="mt-2 max-w-xl text-sm text-[var(--glass-muted)]">
          학사·행사/모집·공모전·취업·교내채용·국제교류 소식을 모아봐요.
        </p>
        <div className="mt-5">
          <NavTabs />
        </div>
      </div>
      {children}
    </div>
  );
}
