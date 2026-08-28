"use client";

import { useMemo } from "react";
import MonthCalendar from "@/components/events/MonthCalendar";
import { useSchoolEvents } from "@/lib/useSchoolEvents";
import { useSubscriptions } from "@/lib/subscriptions";
import { useDeadlineReminders } from "@/lib/notifications";

// v1.4: 목록 페이지가 아니라 즐겨찾기 ∪ 구독 카테고리로 걸러낸 이벤트를
// 같은 MonthCalendar에 넘기는 캘린더 페이지로 통합됐다.
export default function EventsFavoritesPage() {
  const { events, status, error } = useSchoolEvents();
  const { mounted, favorites, subscribed } = useSubscriptions();
  useDeadlineReminders(events, favorites, subscribed);

  const filtered = useMemo(
    () => events.filter((e) => favorites.has(e.id) || subscribed.has(e.category)),
    [events, favorites, subscribed]
  );

  const hasAny = mounted && (favorites.size > 0 || subscribed.size > 0);

  return (
    <main className="rounded-[var(--radius-lg)] bg-[var(--events-bg)] p-5 sm:p-8">
      {status === "error" && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>
      )}

      {!mounted ? null : !hasAny ? (
        <div className="py-16 text-center">
          <p className="text-sm font-semibold text-[var(--events-text)]">
            아직 즐겨찾기하거나 구독한 카테고리가 없어요.
          </p>
          <p className="mt-2 text-sm text-[var(--events-muted)]">
            목록에서 ☆를 눌러 즐겨찾기하거나, 알림 설정에서 카테고리를 구독해보세요.
          </p>
        </div>
      ) : (
        <MonthCalendar events={filtered} favorites={favorites} />
      )}
    </main>
  );
}
