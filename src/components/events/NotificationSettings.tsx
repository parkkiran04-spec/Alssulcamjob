"use client";

import { CATEGORIES, CATEGORY_ORDER, type EventCategory, type SchoolEvent } from "@/lib/events";
import {
  requestNotificationPermission,
  useNotificationPermission,
  type NotificationPermissionState,
} from "@/lib/notifications";
import { buildIcsForEvents, downloadIcsFile } from "@/lib/ics";

interface NotificationSettingsProps {
  subscribed: Set<EventCategory>;
  onToggleSubscribed: (category: EventCategory) => void;
  exportEvents: SchoolEvent[];
}

const PERMISSION_LABEL: Record<NotificationPermissionState, string> = {
  default: "알림 꺼짐",
  granted: "알림 켜짐",
  denied: "알림 차단됨",
  unsupported: "알림 미지원",
};

// v1.1: 라이트 콘텐츠 영역(/events)에 놓이므로 --glass-* 대신 --events-* 토큰만 사용한다(§8, §12).
export default function NotificationSettings({
  subscribed,
  onToggleSubscribed,
  exportEvents,
}: NotificationSettingsProps) {
  const permission = useNotificationPermission();

  async function handleEnable() {
    await requestNotificationPermission();
  }

  return (
    <div className="rounded-[var(--radius-md)] border-[length:var(--card-border-width)] border-[var(--events-border)] bg-[var(--events-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[var(--events-text)]">마감 알림</h2>
          <p className="mt-1 text-xs text-[var(--events-muted)]">
            즐겨찾기하거나 구독한 카테고리의 마감 D-3/D-1/D-0에 브라우저 알림을 보내드려요.
          </p>
        </div>
        <span
          className={`themedChip px-3 py-1 text-xs font-bold ${
            permission === "granted"
              ? "bg-emerald-100 text-emerald-700"
              : permission === "denied"
                ? "bg-red-100 text-red-600"
                : "bg-[var(--events-bg)] text-[var(--events-muted)]"
          }`}
          style={{ borderColor: "var(--chip-border-color)" }}
        >
          {PERMISSION_LABEL[permission]}
        </span>
      </div>

      {permission !== "granted" && permission !== "unsupported" && (
        <button
          type="button"
          onClick={handleEnable}
          className="themedChip mt-3 bg-[var(--events-text)] px-4 py-2 text-xs font-bold text-white"
          style={{ borderColor: "var(--chip-border-color)" }}
        >
          브라우저 알림 켜기
        </button>
      )}

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold text-[var(--events-muted)]">구독 카테고리</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((category) => {
            const meta = CATEGORIES[category];
            const active = subscribed.has(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => onToggleSubscribed(category)}
                aria-pressed={active}
                className="themedChip px-3 py-1.5 text-xs font-semibold transition"
                style={
                  active
                    ? { background: meta.color, borderColor: meta.color, color: "#fff" }
                    : {
                        background: "var(--events-bg)",
                        borderColor: "var(--events-border)",
                        color: "var(--events-muted)",
                      }
                }
              >
                {meta.emoji} {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        disabled={exportEvents.length === 0}
        onClick={() => downloadIcsFile("tu-events.ics", buildIcsForEvents(exportEvents))}
        className="themedChip mt-4 border-[var(--events-border)] px-4 py-2 text-xs font-bold text-[var(--events-text)] disabled:opacity-40"
      >
        전체 .ics로 내보내기 ({exportEvents.length}건)
      </button>
    </div>
  );
}
