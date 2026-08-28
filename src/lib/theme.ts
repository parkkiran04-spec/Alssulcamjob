"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_THEME, STORAGE_KEY, THEMES, type ThemeId, type ThemeMeta } from "./theme-constants";

export { DEFAULT_THEME, STORAGE_KEY, THEMES };
export type { ThemeId, ThemeMeta };

type Listener = () => void;
const listeners = new Set<Listener>();

function isThemeId(value: string | null): value is ThemeId {
  return !!value && THEMES.some((t) => t.id === value);
}

function applyThemeToDom(theme: ThemeId) {
  if (theme === DEFAULT_THEME) {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", theme);
  }
}

function getSnapshot(): ThemeId {
  if (typeof document === "undefined") return DEFAULT_THEME;
  const attr = document.documentElement.getAttribute("data-theme");
  return isThemeId(attr) ? attr : DEFAULT_THEME;
}

function getServerSnapshot(): ThemeId {
  return DEFAULT_THEME;
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setTheme(theme: ThemeId) {
  applyThemeToDom(theme);
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // localStorage 접근 불가(프라이빗 모드 등)면 조용히 무시 — 이번 방문 동안만 적용돼요.
  }
  listeners.forEach((listener) => listener());
}

// data-theme은 layout.tsx의 인라인 스크립트가 페인트 전에 이미 세팅해두므로,
// 여기서는 그 DOM 속성을 그대로 읽기만 한다(하이드레이션 시 깜빡임 없음).
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const change = useCallback((next: ThemeId) => setTheme(next), []);
  return { theme, setTheme: change };
}
