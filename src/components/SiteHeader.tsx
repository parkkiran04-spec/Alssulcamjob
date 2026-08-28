"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/events", icon: "📅", label: "학사 캘린더" },
  { href: "/lunch", icon: "🍽️", label: "점심 룰렛" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 px-4 py-3 sm:px-6">
      <div className="glass-card mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-5 py-3">
        <Link
          href="/"
          className="themedHeading text-sm font-extrabold tracking-tight whitespace-nowrap text-[var(--glass-text)]"
        >
          🏫 동명대 알쓸캠잡
        </Link>
        <nav
          className="themedChip flex items-center gap-1.5 bg-[var(--glass-bg-strong)] p-1"
          style={{ borderColor: "var(--chip-border-color)" }}
          aria-label="주요 화면 전환"
        >
          {TABS.map((tab) => {
            const active = pathname === tab.href || pathname.startsWith(tab.href + "/");
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`themedChip flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-[var(--hero-accent)] text-white"
                    : "border-transparent text-[var(--glass-muted)] hover:text-[var(--glass-text)]"
                }`}
                style={active ? { borderColor: "var(--chip-border-color)" } : undefined}
              >
                <span className="leading-none">{tab.icon}</span>
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
