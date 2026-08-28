import { NextResponse } from "next/server";
import { fetchAllNotices } from "@/lib/tuNotices";

export async function GET() {
  try {
    const { notices, error } = await fetchAllNotices();
    return NextResponse.json({ notices, error });
  } catch {
    return NextResponse.json(
      { notices: [], error: "공지사항을 불러오지 못했어요." },
      { status: 502 }
    );
  }
}
