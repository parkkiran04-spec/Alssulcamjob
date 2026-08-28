"use client";

import { useEffect, useState } from "react";
import { SCHOOL_EVENTS, type SchoolEvent } from "./events";
import { inferFields } from "./eventFields";

// fields가 이미 있으면(로컬 샘플 데이터에서 수동 지정) 그대로 두고, 없으면 제목/요약
// 키워드로 자동 추정한다.
function withInferredFields(event: SchoolEvent): SchoolEvent {
  if (event.fields && event.fields.length > 0) return event;
  const fields = inferFields(event.title, event.summary);
  return fields.length > 0 ? { ...event, fields } : event;
}

interface NoticesResponse {
  notices: SchoolEvent[];
  error?: string;
}
interface ScheduleResponse {
  schedule: SchoolEvent[];
  error?: string;
}

export type SchoolEventsStatus = "loading" | "ready" | "error";

// /api/notices와 /api/schedule을 동시에 호출해 실시간 데이터를 모으고,
// 여기에 로컬 샘플 데이터(취업 카테고리)를 합쳐 하나의 목록으로 제공한다.
// 두 소스 모두 실패했을 때만 status: "error".
export function useSchoolEvents() {
  const [events, setEvents] = useState<SchoolEvent[]>(() => SCHOOL_EVENTS.map(withInferredFields));
  const [status, setStatus] = useState<SchoolEventsStatus>("loading");
  const [error, setError] = useState<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [noticesResult, scheduleResult] = await Promise.allSettled([
        fetch("/api/notices").then((r) => r.json() as Promise<NoticesResponse>),
        fetch("/api/schedule").then((r) => r.json() as Promise<ScheduleResponse>),
      ]);

      if (cancelled) return;

      const live: SchoolEvent[] = [];
      let succeeded = false;
      let combinedError: string | undefined;

      if (noticesResult.status === "fulfilled") {
        live.push(...noticesResult.value.notices);
        succeeded = true;
        if (noticesResult.value.error) combinedError = noticesResult.value.error;
      }
      if (scheduleResult.status === "fulfilled") {
        live.push(...scheduleResult.value.schedule);
        succeeded = true;
        combinedError = combinedError ?? scheduleResult.value.error;
      }

      setEvents([...live.map(withInferredFields), ...SCHOOL_EVENTS.map(withInferredFields)]);
      setStatus(succeeded ? "ready" : "error");
      setError(succeeded ? combinedError : "학사 소식을 불러오지 못했어요.");
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { events, status, error };
}
