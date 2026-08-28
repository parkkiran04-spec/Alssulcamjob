export interface DateRange {
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD (포함)
}

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function eachDateStr(start: string, end: string): string[] {
  const dates: string[] = [];
  let cur = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  while (cur.getTime() <= last.getTime()) {
    dates.push(toDateStr(cur));
    cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1);
  }
  return dates;
}

export function eventDateRange(e: { postedAt: string; deadline?: string }): DateRange {
  return { start: e.postedAt, end: e.deadline ?? e.postedAt };
}

// year/month(0-indexed, JS Date 관례) 기준으로 이전/다음 달의 실제 날짜로
// 앞뒤 칸을 채운 주 단위 그리드를 만들어요(플레이스홀더 없음).
export function buildWeeks(year: number, month: number): Date[][] {
  const firstOfMonth = new Date(year, month, 1);
  const gridStart = new Date(year, month, 1 - firstOfMonth.getDay());

  const lastOfMonth = new Date(year, month + 1, 0);
  const gridEnd = new Date(year, month + 1, 6 - lastOfMonth.getDay());

  const weeks: Date[][] = [];
  let cur = new Date(gridStart);
  while (cur.getTime() <= gridEnd.getTime()) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(cur));
      cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export function buildMonthGrid(year: number, month: number): Date[][] {
  return buildWeeks(year, month);
}

export interface WeekBar<T> {
  item: T;
  colStart: number; // 0~6
  colEnd: number; // 0~6, 포함
  lane: number;
}

export interface WeekLayout<T> {
  bars: WeekBar<T>[];
  overflowCounts: number[]; // 요일(7)별로 레인 초과로 생략된 항목 수
}

// 한 주 안에서 겹치는 이벤트를 그리디 알고리즘으로 레인에 배치해요.
// 겹치지 않는 두 이벤트는 같은 레인을 재사용하고, maxLanes를 넘는 항목은
// 이 주의 막대에서는 생략하되(overflowCounts로 +N 배지 처리) 데이터 자체는
// 잃지 않아요 — 날짜 클릭 시 하단 상세 목록에는 그대로 노출하면 돼요.
export function layoutWeekBars<T>(
  week: Date[],
  items: T[],
  getRange: (item: T) => DateRange,
  maxLanes = 3
): WeekLayout<T> {
  const weekStartStr = toDateStr(week[0]);
  const weekEndStr = toDateStr(week[6]);

  const overlapping = items
    .map((item) => {
      const range = getRange(item);
      if (range.end < weekStartStr || range.start > weekEndStr) return null;
      const clampedStart = range.start < weekStartStr ? weekStartStr : range.start;
      const clampedEnd = range.end > weekEndStr ? weekEndStr : range.end;
      const colStart = week.findIndex((d) => toDateStr(d) === clampedStart);
      const colEnd = week.findIndex((d) => toDateStr(d) === clampedEnd);
      if (colStart === -1 || colEnd === -1) return null;
      return { item, colStart, colEnd };
    })
    .filter((x): x is { item: T; colStart: number; colEnd: number } => x !== null)
    .sort((a, b) => a.colStart - b.colStart || b.colEnd - b.colStart - (a.colEnd - a.colStart));

  const laneEnds: number[] = []; // laneEnds[i] = 그 레인 마지막 항목의 colEnd
  const bars: WeekBar<T>[] = [];
  const overflow: { colStart: number; colEnd: number }[] = [];

  overlapping.forEach(({ item, colStart, colEnd }) => {
    let lane = laneEnds.findIndex((end) => end < colStart);
    if (lane === -1) {
      if (laneEnds.length >= maxLanes) {
        overflow.push({ colStart, colEnd });
        return;
      }
      lane = laneEnds.length;
      laneEnds.push(colEnd);
    } else {
      laneEnds[lane] = colEnd;
    }
    bars.push({ item, colStart, colEnd, lane });
  });

  const overflowCounts = new Array(7).fill(0) as number[];
  overflow.forEach(({ colStart, colEnd }) => {
    for (let c = colStart; c <= colEnd; c++) overflowCounts[c] += 1;
  });

  return { bars, overflowCounts };
}
