"use client";

import { CATEGORIES, CATEGORY_ORDER, type EventCategory } from "@/lib/events";

interface CategoryFilterProps {
  mode: "single" | "multiple";
  selected: Set<EventCategory>;
  onChange: (next: Set<EventCategory>) => void;
}

// 빈 Set은 두 모드 모두에서 "전체"를 의미한다.
export default function CategoryFilter({ mode, selected, onChange }: CategoryFilterProps) {
  function toggle(category: EventCategory) {
    if (mode === "single") {
      onChange(selected.has(category) ? new Set() : new Set([category]));
      return;
    }
    const next = new Set(selected);
    if (next.has(category)) next.delete(category);
    else next.add(category);
    onChange(next);
  }

  const allSelected = selected.size === 0;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange(new Set())}
        aria-pressed={allSelected}
        className={`themedChip px-4 py-2 text-sm font-semibold transition ${
          allSelected
            ? "border-transparent bg-[var(--events-text)] text-white"
            : "border-[var(--events-border)] bg-[var(--events-surface)] text-[var(--events-muted)] hover:text-[var(--events-text)]"
        }`}
      >
        전체
      </button>
      {CATEGORY_ORDER.map((category) => {
        const meta = CATEGORIES[category];
        const active = selected.has(category);
        return (
          <button
            key={category}
            type="button"
            onClick={() => toggle(category)}
            aria-pressed={active}
            className="themedChip px-4 py-2 text-sm font-semibold transition"
            style={
              active
                ? { background: meta.color, borderColor: meta.color, color: "#fff" }
                : {
                    background: "var(--events-surface)",
                    borderColor: "var(--events-border)",
                    color: "var(--events-muted)",
                  }
            }
          >
            <span className="mr-1">{meta.emoji}</span>
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
