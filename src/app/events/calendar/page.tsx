"use client";

import { useMemo, useState } from "react";
import CategoryFilter from "@/components/events/CategoryFilter";
import MonthCalendar from "@/components/events/MonthCalendar";
import { useSchoolEvents } from "@/lib/useSchoolEvents";
import { useSubscriptions } from "@/lib/subscriptions";
import { useDeadlineReminders } from "@/lib/notifications";
import type { EventCategory } from "@/lib/events";

export default function EventsCalendarPage() {
  const { events, status, error } = useSchoolEvents();
  const { favorites, subscribed } = useSubscriptions();
  useDeadlineReminders(events, favorites, subscribed);

  const [selected, setSelected] = useState<Set<EventCategory>>(new Set());

  const filtered = useMemo(() => {
    if (selected.size === 0) return events;
    return events.filter((e) => selected.has(e.category));
  }, [events, selected]);

  return (
    <main className="rounded-[var(--radius-lg)] bg-[var(--events-bg)] p-5 sm:p-8">
      {status === "error" && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>
      )}
      <div className="mb-5">
        <CategoryFilter mode="multiple" selected={selected} onChange={setSelected} />
      </div>
      <MonthCalendar events={filtered} favorites={favorites} />
    </main>
  );
}
