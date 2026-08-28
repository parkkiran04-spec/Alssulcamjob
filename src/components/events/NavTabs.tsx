"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/events", label: "목록" },
  { href: "/events/calendar", label: "캘린더" },
  { href: "/events/favorites", label: "즐겨찾기 캘린더" },
];

export default function NavTabs() {
  const pathname = usePathname();
  return (
    <nav className="glass-pill w-fit p-1 text-sm font-semibold">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-full px-4 py-2 transition ${
              active ? "bg-white text-[var(--hero-bg-1)]" : "text-[var(--glass-muted)] hover:text-white"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
