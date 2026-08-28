import type { SchoolEvent } from "./events";

function icsDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function escapeIcsText(text: string): string {
  return text.replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
}

function buildVEvent(event: SchoolEvent): string {
  const start = event.postedAt;
  // 종일 이벤트는 DTEND가 배타적(마지막 날 다음 날짜)이어야 하는 RFC 5545 규약
  const end = addDays(event.deadline ?? event.postedAt, 1);

  const lines = [
    "BEGIN:VEVENT",
    `UID:${event.id}@tu-events`,
    `DTSTART;VALUE=DATE:${icsDate(start)}`,
    `DTEND;VALUE=DATE:${icsDate(end)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.summary)}`,
    `URL:${event.sourceUrl}`,
  ];

  if (event.deadline) {
    lines.push(
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:마감 하루 전 알림",
      "TRIGGER:-P1D",
      "END:VALARM"
    );
  }

  lines.push("END:VEVENT");
  return lines.join("\r\n");
}

function wrapCalendar(vevents: string[]): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TU Events//KO",
    "CALSCALE:GREGORIAN",
    ...vevents,
    "END:VCALENDAR",
  ].join("\r\n");
}

export function buildIcsForEvent(event: SchoolEvent): string {
  return wrapCalendar([buildVEvent(event)]);
}

export function buildIcsForEvents(events: SchoolEvent[]): string {
  return wrapCalendar(events.map(buildVEvent));
}

export function downloadIcsFile(filename: string, icsContent: string) {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
