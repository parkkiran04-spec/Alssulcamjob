"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { EventCategory } from "./events";

const FAVORITES_KEY = "tu-events:favorites";
const SUBSCRIBED_KEY = "tu-events:subscribedCategories";

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readRaw(key: string): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function writeArray(key: string, value: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage 접근 불가(프라이빗 모드 등)면 조용히 무시
  }
  emitChange();
}

function getFavoritesSnapshot() {
  return readRaw(FAVORITES_KEY);
}
function getSubscribedSnapshot() {
  return readRaw(SUBSCRIBED_KEY);
}
function getServerSnapshot() {
  return "[]";
}
function getMountedSnapshot() {
  return true;
}
function getMountedServerSnapshot() {
  return false;
}

// SSR/CSR 하이드레이션 불일치 없이 localStorage(외부 시스템)를 읽으려고
// useSyncExternalStore를 쓴다 — 서버에서는 항상 빈 값/false를 스냅샷으로 주고,
// 클라이언트 마운트 이후에는 실제 값으로 안전하게 전환된다.
export function useSubscriptions() {
  const mounted = useSyncExternalStore(subscribe, getMountedSnapshot, getMountedServerSnapshot);
  const favoritesRaw = useSyncExternalStore(subscribe, getFavoritesSnapshot, getServerSnapshot);
  const subscribedRaw = useSyncExternalStore(subscribe, getSubscribedSnapshot, getServerSnapshot);

  const favorites = new Set<string>(JSON.parse(favoritesRaw) as string[]);
  const subscribed = new Set<EventCategory>(JSON.parse(subscribedRaw) as EventCategory[]);

  const toggleFavorite = useCallback((id: string) => {
    const current = new Set(JSON.parse(readRaw(FAVORITES_KEY)) as string[]);
    if (current.has(id)) current.delete(id);
    else current.add(id);
    writeArray(FAVORITES_KEY, [...current]);
  }, []);

  const toggleSubscribed = useCallback((category: EventCategory) => {
    const current = new Set(JSON.parse(readRaw(SUBSCRIBED_KEY)) as EventCategory[]);
    if (current.has(category)) current.delete(category);
    else current.add(category);
    writeArray(SUBSCRIBED_KEY, [...current]);
  }, []);

  return { mounted, favorites, subscribed, toggleFavorite, toggleSubscribed };
}
