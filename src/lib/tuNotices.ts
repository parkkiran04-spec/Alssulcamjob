import * as cheerio from "cheerio";
import type { EventCategory, SchoolEvent } from "./events";

interface BoardConfig {
  code: string;
  base: string;
  tag: "tuhome" | "global";
  category: EventCategory;
  // 전용 게시판(공모전/교내채용/국제교류)은 게시판 분류를 그대로 신뢰하고,
  // 범용 게시판(공지/학사/행사·모집)만 제목 키워드로 재분류를 시도한다.
  applyOverrides: boolean;
}

const BOARDS: BoardConfig[] = [
  { code: "sub07_01_01", base: "https://www.tu.ac.kr/tuhome", tag: "tuhome", category: "academic", applyOverrides: true },
  { code: "sub07_01_02", base: "https://www.tu.ac.kr/tuhome", tag: "tuhome", category: "academic", applyOverrides: true },
  { code: "sub07_01_05", base: "https://www.tu.ac.kr/tuhome", tag: "tuhome", category: "activity", applyOverrides: true },
  { code: "sub07_01_11", base: "https://www.tu.ac.kr/tuhome", tag: "tuhome", category: "contest", applyOverrides: false },
  { code: "sub07_01_07", base: "https://www.tu.ac.kr/tuhome", tag: "tuhome", category: "campusHiring", applyOverrides: false },
  { code: "sub05_01", base: "https://global.tu.ac.kr/global", tag: "global", category: "exchange", applyOverrides: false },
];

const CATEGORY_OVERRIDES: { pattern: RegExp; category: EventCategory }[] = [
  { pattern: /채용|취업|인턴|일자리|잡페어|채용박람회/, category: "career" },
  { pattern: /공모전|경진대회|콘테스트/, category: "contest" },
];

function applyCategoryOverride(title: string, base: EventCategory): EventCategory {
  const hit = CATEGORY_OVERRIDES.find(({ pattern }) => pattern.test(title));
  return hit ? hit.category : base;
}

async function fetchBoard(board: BoardConfig): Promise<SchoolEvent[]> {
  const listUrl = `${board.base}/${board.code}.do?mode=list&article.offset=0`;
  const res = await fetch(listUrl, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`${board.code} 요청 실패: ${res.status}`);

  const html = await res.text();
  const $ = cheerio.load(html);
  const events: SchoolEvent[] = [];

  $("table.listTypeA tr").each((_, el) => {
    const row = $(el);
    const link = row.find("td.subject a");
    const href = link.attr("href");
    const title = link.text().trim();
    const dateText = row.find("td.data").text().trim();
    if (!href || !title || !dateText) return;

    const articleNoMatch = href.match(/articleNo=(\d+)/);
    if (!articleNoMatch) return;
    const articleNo = articleNoMatch[1];

    const category = board.applyOverrides
      ? applyCategoryOverride(title, board.category)
      : board.category;

    events.push({
      id: `tu-${board.tag}-${board.code}-${articleNo}`,
      category,
      title,
      postedAt: dateText,
      summary: board.tag === "global" ? "동명대학교 국제교류처 게시글" : "동명대학교 홈페이지 게시글",
      sourceUrl: `${board.base}/${board.code}.do?mode=view&articleNo=${articleNo}`,
      kind: "notice",
    });
  });

  return events;
}

export async function fetchAllNotices(): Promise<{ notices: SchoolEvent[]; error?: string }> {
  const results = await Promise.allSettled(BOARDS.map(fetchBoard));

  const notices: SchoolEvent[] = [];
  let failCount = 0;
  results.forEach((result) => {
    if (result.status === "fulfilled") notices.push(...result.value);
    else failCount += 1;
  });

  if (failCount === results.length) {
    throw new Error("모든 게시판 스크레이핑에 실패했습니다.");
  }

  return {
    notices,
    error: failCount > 0 ? `${failCount}개 게시판을 불러오지 못했어요.` : undefined,
  };
}
