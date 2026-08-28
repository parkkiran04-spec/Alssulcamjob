import { NextResponse } from "next/server";
import { fetchAcademicSchedule } from "@/lib/tuSchedule";

export async function GET() {
  try {
    const { schedule, error } = await fetchAcademicSchedule();
    return NextResponse.json({ schedule, error });
  } catch {
    return NextResponse.json(
      { schedule: [], error: "학사일정을 불러오지 못했어요." },
      { status: 502 }
    );
  }
}
