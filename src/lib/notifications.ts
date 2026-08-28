"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { EventCategory, SchoolEvent } from "./events";

const NOTIFIED_KEY = "tu-events:notified";
const THRESHOLDS = [3, 1, 0];
const CHECK_INTERVAL_MS = 30 * 60 * 1000;

export type NotificationPermissionState = "default" | "granted" | "denied" | "unsupported";

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission as NotificationPermissionState;
}

type Listener = () => void;
const permissionListeners = new Set<Listener>();

function subscribePermission(listener: Listener) {
  permissionListeners.add(listener);
  return () => permissionListeners.delete(listener);
}
function getServerPermission(): NotificationPermissionState {
  return "default";
}

// Notification.permission은 외부(브라우저) 상태라 useSyncExternalStore로 읽는다.
// requestNotificationPermission()이 성공하면 리스너들에게 변경을 알려 재렌더시킨다.
export function useNotificationPermission(): NotificationPermissionState {
  return useSyncExternalStore(subscribePermission, getNotificationPermission, getServerPermission);
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  const result = await Notification.requestPermission();
  permissionListeners.forEach((listener) => listener());
  return result as NotificationPermissionState;
}

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function readNotifiedKeys(): Set<string> {
  try {
    const raw = window.localStorage.getItem(NOTIFIED_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function markNotified(key: string) {
  const set = readNotifiedKeys();
  set.add(key);
  try {
    window.localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...set]));
  } catch {
    // 무시
  }
}

function checkAndNotify(
  events: SchoolEvent[],
  favorites: Set<string>,
  subscribedCategories: Set<EventCategory>
) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const notifiedKeys = readNotifiedKeys();
  const targets = events.filter(
    (e) => e.deadline && (favorites.has(e.id) || subscribedCategories.has(e.category))
  );

  targets.forEach((event) => {
    const remaining = daysUntil(event.deadline as string);
    THRESHOLDS.forEach((threshold) => {
      if (remaining !== threshold) return;
      const key = `${event.id}:D-${threshold}`;
      if (notifiedKeys.has(key)) return;

      new Notification(`마감 D-${threshold}: ${event.title}`, {
        body: event.summary,
        tag: key,
      });
      markNotified(key);
    });
  });
}

// 즐겨찾기했거나 구독 카테고리에 속하고 deadline이 있는 이벤트에 대해
// D-3/D-1/D-0 시점에 브라우저 알림을 띄운다. 탭이 열려 있거나 최근
// 방문했을 때만 동작하는 best-effort 기능이다(서버 푸시 인프라 없음).
export function useDeadlineReminders(
  events: SchoolEvent[],
  favorites: Set<string>,
  subscribedCategories: Set<EventCategory>
) {
  const stateRef = useRef({ events, favorites, subscribedCategories });

  // ref 갱신은 렌더 중이 아니라 이펙트 안에서 한다(react-hooks/refs).
  useEffect(() => {
    stateRef.current = { events, favorites, subscribedCategories };
  }, [events, favorites, subscribedCategories]);

  useEffect(() => {
    function run() {
      const { events, favorites, subscribedCategories } = stateRef.current;
      checkAndNotify(events, favorites, subscribedCategories);
    }

    run();
    const interval = window.setInterval(run, CHECK_INTERVAL_MS);

    function onVisibilityChange() {
      if (document.visibilityState === "visible") run();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);
}
