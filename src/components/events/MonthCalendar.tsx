"use client";

import { useMemo, useState } from "react";
import { buildMonthGrid, eventDateRange, layoutWeekBars, toDateStr } from "@/lib/calendar";
import { CATEGORIES, type SchoolEvent } from "@/lib/events";

interface MonthCalendarProps {
  events: SchoolEvent[];
  favorites: Set<string>;
}

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

export default function MonthCalendar({ events, favorites }: MonthCalendarProps) {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const weeks = useMemo(() => buildMonthGrid(cursor.getFullYear(), cursor.getMonth()), [cursor]);
  const todayStr = toDateStr(today);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, SchoolEvent[]>();
    events.forEach((event) => {
      const range = eventDateRange(event);
      let cur = new Date(`${range.start}T00:00:00`);
      const last = new Date(`${range.end}T00:00:00`);
      while (cur.getTime() <= last.getTime()) {
        const key = toDateStr(cur);
        const list = map.get(key) ?? [];
        list.push(event);
        map.set(key, list);
        cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1);
      }
    });
    return map;
  }, [events]);

  function goToMonth(offset: number) {
    setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
    setSelectedDate(null);
  }

  const selectedEvents = selectedDate ? (eventsByDate.get(selectedDate) ?? []) : [];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goToMonth(-1)}
          className="themedChip border-[var(--events-border)] px-3 py-1.5 text-sm font-semibold text-[var(--events-muted)] hover:text-[var(--events-text)]"
        >
          ← 이전 달
        </button>
        <h2 className="themedHeading text-lg font-bold text-[var(--events-text)]">
          {cursor.getFullYear()}년 {cursor.getMonth() + 1}월
        </h2>
        <button
          type="button"
          onClick={() => goToMonth(1)}
          className="themedChip border-[var(--events-border)] px-3 py-1.5 text-sm font-semibold text-[var(--events-muted)] hover:text-[var(--events-text)]"
        >
          다음 달 →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[var(--events-muted)]">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="py-1">
            {label}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        {weeks.map((week, weekIndex) => {
          const { bars, overflowCounts } = layoutWeekBars(week, events, eventDateRange, 3);
          return (
            <div key={weekIndex} className="relative">
              <div className="grid grid-cols-7 gap-1">
                {week.map((day) => {
                  const dayStr = toDateStr(day);
                  const inMonth = day.getMonth() === cursor.getMonth();
                  const isToday = dayStr === todayStr;
                  const isSelected = dayStr === selectedDate;
                  return (
                    <button
                      key={dayStr}
                      type="button"
                      onClick={() => setSelectedDate(dayStr)}
                      className={`flex h-24 flex-col items-start rounded-[var(--radius-sm)] border-[length:var(--card-border-width)] p-1.5 text-left text-xs transition ${
                        isSelected ? "" : "border-transparent hover:border-[var(--events-border)]"
                      }`}
                      style={
                        isSelected
                          ? {
                              borderColor: "var(--hero-accent)",
                              backgroundColor: "color-mix(in srgb, var(--hero-accent) 12%, var(--events-surface))",
                            }
                          : undefined
                      }
                    >
                      <span
                        className={`font-semibold ${
                          !inMonth
                            ? "text-[var(--events-border)]"
                            : isToday
                              ? "text-[var(--hero-accent)]"
                              : "text-[var(--events-text)]"
                        }`}
                      >
                        {day.getDate()}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 기간 막대: CSS Grid로 여러 날에 걸친 막대를 그린다(spec §7.2) */}
              <div
                className="pointer-events-none absolute inset-x-0 top-7 grid grid-cols-7 gap-x-1"
                style={{ gridAutoRows: "16px" }}
              >
                {bars.map(({ item, colStart, colEnd, lane }) => (
                  <div
                    key={item.id}
                    className="mx-0.5 truncate rounded-[var(--radius-sm)] px-1 text-[9px] font-semibold leading-4 text-white"
                    style={{
                      gridColumn: `${colStart + 1} / ${colEnd + 2}`,
                      gridRow: lane + 1,
                      background: CATEGORIES[item.category].color,
                    }}
                  >
                    {favorites.has(item.id) ? "★ " : ""}
                    {item.title}
                  </div>
                ))}
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-1 grid grid-cols-7 gap-1 px-0.5">
                {overflowCounts.map((count, i) => (
                  <span key={i} className="justify-self-end text-[9px] font-semibold text-[var(--events-muted)]">
                    {count > 0 ? `+${count}` : ""}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selectedDate && (
        <div className="mt-6 rounded-[var(--radius-md)] border-[length:var(--card-border-width)] border-[var(--events-border)] bg-[var(--events-surface)] p-4">
          <h3 className="mb-3 text-sm font-bold text-[var(--events-text)]">{selectedDate}</h3>
          {selectedEvents.length === 0 ? (
            <p className="text-sm text-[var(--events-muted)]">이 날짜에는 일정이 없어요.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {selectedEvents.map((event) => {
                const meta = CATEGORIES[event.category];
                return (
                  <li key={event.id} className="flex items-center gap-2 text-sm">
                    <span
                      className="themedChip px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ background: meta.color, borderColor: "var(--chip-border-color)" }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[var(--events-text)]">
                      {favorites.has(event.id) ? "★ " : ""}
                      {event.title}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
