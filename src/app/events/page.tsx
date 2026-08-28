"use client";

import { useMemo, useState } from "react";
import CategoryFilter from "@/components/events/CategoryFilter";
import FieldFilter from "@/components/events/FieldFilter";
import EventCard from "@/components/events/EventCard";
import NotificationSettings from "@/components/events/NotificationSettings";
import { useSchoolEvents } from "@/lib/useSchoolEvents";
import { useSubscriptions } from "@/lib/subscriptions";
import { useDeadlineReminders } from "@/lib/notifications";
import type { EventCategory, FieldCategory } from "@/lib/events";

type SortMode = "latest" | "deadline";

// 한 번에 이만큼만 보여주고, 나머지는 "더보기"로 펼쳐요(특히 학사공지처럼
// 목록이 아주 길어지는 카테고리에서 스크롤이 끝없이 길어지는 걸 막아줘요).
const PAGE_SIZE = 8;

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export default function EventsListPage() {
  const { events, status, error } = useSchoolEvents();
  const { mounted, favorites, subscribed, toggleFavorite, toggleSubscribed } = useSubscriptions();
  useDeadlineReminders(events, favorites, subscribed);

  const [selected, setSelected] = useState<Set<EventCategory>>(new Set());
  const [selectedField, setSelectedField] = useState<FieldCategory | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("deadline");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    let list = events;
    if (selected.size > 0) list = list.filter((e) => selected.has(e.category));
    // 분야 필터는 카테고리 필터와 완전히 독립적으로 AND 결합된다.
    if (selectedField) list = list.filter((e) => e.fields?.includes(selectedField));
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((e) => e.title.toLowerCase().includes(q));
    }

    if (sort === "deadline") {
      // v1.2: 마감임박순 정렬 시 이미 마감이 지난 일정은 제외(마감일 없는 항목은 영향 없음)
      list = list.filter((e) => !e.deadline || daysUntil(e.deadline) >= 0);
      list = [...list].sort((a, b) => {
        if (!a.deadline && !b.deadline) return b.postedAt.localeCompare(a.postedAt);
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    } else {
      list = [...list].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    }

    return list;
  }, [events, selected, selectedField, query, sort]);

  // 필터/검색/정렬이 바뀌면 다시 처음 페이지 분량만 보여줘요. useEffect 대신
  // 렌더링 중에 바로 조정하는 방식(React가 권장하는 "존재하던 상태를 입력값이
  // 바뀔 때 리셋하기" 패턴)을 써서 불필요한 추가 렌더링을 피해요.
  const filterKey = `${[...selected].sort().join(",")}|${selectedField ?? ""}|${query}|${sort}`;
  const [lastFilterKey, setLastFilterKey] = useState(filterKey);
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey);
    setVisibleCount(PAGE_SIZE);
  }

  const visibleEvents = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleEvents.length;
  const isExpanded = visibleCount > PAGE_SIZE;

  return (
    <main className="rounded-[var(--radius-lg)] bg-[var(--events-bg)] p-5 sm:p-8">
      {status === "error" && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>
      )}

      <div className="mb-5">
        <NotificationSettings
          subscribed={subscribed}
          onToggleSubscribed={toggleSubscribed}
          exportEvents={events.filter((e) => favorites.has(e.id) || subscribed.has(e.category))}
        />
      </div>

      <div className="mb-4 flex flex-col gap-3">
        <CategoryFilter mode="single" selected={selected} onChange={setSelected} />
        <FieldFilter selected={selectedField} onChange={setSelectedField} />
      </div>

      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
        <div className="flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="제목 검색"
            className="rounded-full border border-[var(--events-border)] bg-[var(--events-surface)] px-4 py-2 text-sm text-[var(--events-text)] outline-none focus:border-[var(--hero-accent)]"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="rounded-full border border-[var(--events-border)] bg-[var(--events-surface)] px-3 py-2 text-sm font-semibold text-[var(--events-text)]"
          >
            <option value="latest">최신순</option>
            <option value="deadline">마감임박순</option>
          </select>
        </div>
      </div>

      {status === "loading" && filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-[var(--events-muted)]">불러오는 중이에요...</p>
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-[var(--events-muted)]">조건에 맞는 소식이 없어요.</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {visibleEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                favorited={mounted && favorites.has(event.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>

          {(hasMore || isExpanded) && (
            <div className="mt-6 flex justify-center gap-2">
              {hasMore && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="rounded-full border border-[var(--events-border)] bg-[var(--events-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--events-text)] transition hover:border-[var(--hero-accent)]"
                >
                  더보기 ({filtered.length - visibleEvents.length}개 더 있어요) ↓
                </button>
              )}
              {isExpanded && (
                <button
                  type="button"
                  onClick={() => setVisibleCount(PAGE_SIZE)}
                  className="rounded-full border border-[var(--events-border)] bg-[var(--events-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--events-text)] transition hover:border-[var(--hero-accent)]"
                >
                  접기 ↑
                </button>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
