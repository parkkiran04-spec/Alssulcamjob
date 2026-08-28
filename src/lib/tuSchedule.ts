import * as cheerio from "cheerio";
import type { SchoolEvent } from "./events";

// scheduleTable.do는 3월에 시작하는 학년도 기준 표를 준다.
function currentAcademicYear(): number {
  const now = new Date();
  const month = now.getMonth() + 1;
  return month >= 3 ? now.getFullYear() : now.getFullYear() - 1;
}

function fmt(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

interface ParsedDate {
  startDate: string;
  endDate: string;
}

// "1(금)" / "1(금) ~ 7(목)" / "26(금) ~ 7.01(수)" / "22(화) ~ 2027.1.13(수)" 형식을 해석한다.
function parseDateCell(raw: string, currentMonth: number, currentYear: number): ParsedDate | null {
  const text = raw.replace(/\s+/g, "");
  if (!text) return null;

  const startMatch = text.match(/^(\d+)\(/);
  if (!startMatch) return null;
  const startDay = parseInt(startMatch[1], 10);
  const startDate = fmt(currentYear, currentMonth, startDay);

  const rangeMatch = text.match(/~([\d.]+)\(/);
  if (!rangeMatch) {
    return { startDate, endDate: startDate };
  }

  const parts = rangeMatch[1].split(".");
  let endYear = currentYear;
  let endMonth = currentMonth;
  let endDay: number;

  if (parts.length === 1) {
    // 같은 달 내 구간: "7"
    endDay = parseInt(parts[0], 10);
  } else if (parts.length === 2) {
    // 달을 넘는 구간: "7.01" → 종료월이 시작월보다 작으면 해를 넘긴 것
    endMonth = parseInt(parts[0], 10);
    endDay = parseInt(parts[1], 10);
    if (endMonth < currentMonth) endYear = currentYear + 1;
  } else {
    // 연도까지 명시된 구간: "2027.1.13"
    endYear = parseInt(parts[0], 10);
    endMonth = parseInt(parts[1], 10);
    endDay = parseInt(parts[2], 10);
  }

  return { startDate, endDate: fmt(endYear, endMonth, endDay) };
}

export async function fetchAcademicSchedule(): Promise<{ schedule: SchoolEvent[]; error?: string }> {
  const schYear = currentAcademicYear();
  const url = `https://www.tu.ac.kr/tuhome/scheduleTable.do?schYear=${schYear}`;

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`학사일정 요청 실패: ${res.status}`);

  const html = await res.text();
  const $ = cheerio.load(html);
  const schedule: SchoolEvent[] = [];

  let currentMonth = 3; // schYear 학년도는 3월부터 시작
  let currentYear = schYear;
  let prevMonth = 3;
  let index = 0;

  $("table.listTypeA tr").each((_, el) => {
    const row = $(el);

    const monthHeader = row.find("th.name").first();
    if (monthHeader.length > 0) {
      const monthNum = parseInt(monthHeader.text().replace(/[^0-9]/g, ""), 10);
      if (!Number.isNaN(monthNum)) {
        if (monthNum < prevMonth) currentYear = schYear + 1; // 12월 → 1월로 넘어감
        currentMonth = monthNum;
        prevMonth = monthNum;
      }
    }

    const dateText = row.find("td.name").text();
    const title = row.find("td.subject").text().trim();
    if (!dateText || !title) return;

    const parsed = parseDateCell(dateText, currentMonth, currentYear);
    if (!parsed) return;

    index += 1;
    schedule.push({
      id: `sched-${schYear}-${parsed.startDate}-${index}`,
      category: "academic",
      kind: "period",
      title,
      postedAt: parsed.startDate,
      deadline: parsed.endDate !== parsed.startDate ? parsed.endDate : undefined,
      summary: `동명대학교 ${schYear}학년도 학사일정`,
      sourceUrl: url,
    });
  });

  return { schedule };
}
