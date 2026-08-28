"use client";

import { THEMES, useTheme } from "@/lib/theme";

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <section className="mt-12">
      <p className="glass-pill w-fit px-4 py-1.5 text-xs font-bold tracking-wide text-[var(--glass-muted)]">
        화면 테마
      </p>
      <p className="mt-3 max-w-xl text-sm text-[var(--glass-muted)]">
        마음에 드는 스타일을 골라보세요. 바로 적용되고, 다음에 다시 와도 유지돼요.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {THEMES.map((t) => {
          const active = theme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTheme(t.id)}
              aria-pressed={active}
              className={`glass-card flex flex-col gap-3 p-4 text-left transition ${
                active ? "ring-2 ring-white/70" : "hover:bg-[var(--glass-bg-strong)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex overflow-hidden rounded-full border border-white/20">
                  {t.swatch.map((color, i) => (
                    <span key={i} className="h-6 w-6" style={{ background: color }} />
                  ))}
                </div>
                {active && (
                  <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-black">
                    적용 중
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{t.label}</p>
                <p className="mt-1 text-xs leading-snug text-[var(--glass-muted)]">{t.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
