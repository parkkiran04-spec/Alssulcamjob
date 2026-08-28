"use client";

import { CATEGORIES, FIELD_CATEGORIES, type SchoolEvent } from "@/lib/events";

interface EventCardProps {
  event: SchoolEvent;
  favorited: boolean;
  onToggleFavorite: (id: string) => void;
}

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export default function EventCard({ event, favorited, onToggleFavorite }: EventCardProps) {
  const meta = CATEGORIES[event.category];
  const dday = event.deadline ? daysUntil(event.deadline) : null;

  return (
    <article className="rounded-[var(--radius-md)] border-[length:var(--card-border-width)] border-[var(--events-border)] bg-[var(--events-surface)] p-5 shadow-[var(--card-shadow)]">
      <div className="flex items-start justify-between gap-3">
        <span
          className="themedChip inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-white"
          style={{ background: meta.color, borderColor: "var(--chip-border-color)" }}
        >
          {meta.emoji} {meta.label}
        </span>
        <div className="flex items-center gap-2">
          {dday !== null && (
            <span
              className={`themedChip px-2.5 py-1 text-xs font-bold ${
                dday <= 1 ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700"
              }`}
              style={{ borderColor: "var(--chip-border-color)" }}
            >
              {dday === 0 ? "오늘 마감" : dday > 0 ? `D-${dday}` : "마감"}
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(event.id)}
            aria-pressed={favorited}
            aria-label="즐겨찾기"
            className={`text-lg leading-none ${favorited ? "text-amber-400" : "text-[var(--events-border)]"}`}
          >
            {favorited ? "★" : "☆"}
          </button>
        </div>
      </div>

      <h3 className="mt-3 text-base font-semibold text-[var(--events-text)]">{event.title}</h3>
      <p className="mt-1 text-sm text-[var(--events-muted)]">{event.summary}</p>

      {event.fields && event.fields.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {event.fields.map((field) => {
            const fmeta = FIELD_CATEGORIES[field];
            return (
              <span
                key={field}
                className="themedChip bg-transparent px-2 py-0.5 text-[10px] font-bold"
                style={{ color: fmeta.color, borderColor: fmeta.color }}
              >
                {fmeta.emoji} {fmeta.label}
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--events-muted)]">
        <span>
          {event.postedAt}
          {event.deadline && event.deadline !== event.postedAt ? ` ~ ${event.deadline}` : ""}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleFavorite(event.id)}
            aria-pressed={favorited}
            className={`font-semibold underline-offset-2 hover:underline ${
              favorited ? "text-emerald-600" : "text-[var(--events-text)]"
            }`}
          >
            {favorited ? "즐겨찾기 캘린더에 담김 ✓" : "캘린더 담기"}
          </button>
          <a
            href={event.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--events-text)] underline-offset-2 hover:underline"
          >
            원문 보기 ↗
          </a>
        </div>
      </div>
    </article>
  );
}
