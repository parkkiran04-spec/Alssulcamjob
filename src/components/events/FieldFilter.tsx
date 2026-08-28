"use client";

import { FIELD_CATEGORIES, FIELD_CATEGORY_ORDER, type FieldCategory } from "@/lib/events";

interface FieldFilterProps {
  selected: FieldCategory | null;
  onChange: (next: FieldCategory | null) => void;
}

// 학사 캘린더의 기존 카테고리(학사공지/공모전/취업 등)와는 완전히 독립적으로 작동하는
// 두 번째 필터. 둘 다 선택하면 AND로 결합된다(예: 카테고리=공모전 + 분야=AI → AI 공모전만).
export default function FieldFilter({ selected, onChange }: FieldFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-pressed={selected === null}
        className={`themedChip px-4 py-2 text-sm font-semibold transition ${
          selected === null
            ? "border-transparent bg-[var(--events-text)] text-white"
            : "border-[var(--events-border)] bg-[var(--events-surface)] text-[var(--events-muted)] hover:text-[var(--events-text)]"
        }`}
      >
        전체 분야
      </button>
      {FIELD_CATEGORY_ORDER.map((field) => {
        const meta = FIELD_CATEGORIES[field];
        const active = selected === field;
        return (
          <button
            key={field}
            type="button"
            onClick={() => onChange(active ? null : field)}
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
