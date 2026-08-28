"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import styles from "./LunchRoulette.module.css";
import { MENU_TREE, type LunchMode, type MenuItem } from "@/lib/lunch/menus";
import { RESTAURANTS, type Restaurant } from "@/lib/lunch/restaurants";
import { isRestaurantEligible, withinWalkRange } from "@/lib/lunch/eligibility";
import { findBestRestaurantMatch } from "@/lib/lunch/matching";

// Next.js 번들러가 leaflet의 기본 마커 아이콘 경로를 못 찾는 문제(흔한 이슈)를
// 고쳐준다 — 안 하면 학교 위치를 표시하는 기본 마커 이미지가 깨져 보인다.
type IconDefaultWithPrivate = typeof L.Icon.Default & {
  prototype: L.Icon.Default & { _getIconUrl?: unknown };
};
delete (L.Icon.Default as IconDefaultWithPrivate).prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: (markerIcon2x as unknown as { src: string }).src ?? (markerIcon2x as unknown as string),
  iconUrl: (markerIcon as unknown as { src: string }).src ?? (markerIcon as unknown as string),
  shadowUrl: (markerShadow as unknown as { src: string }).src ?? (markerShadow as unknown as string),
});

interface Pair {
  category: string;
  item: MenuItem;
}

// CSS 변수(var(--wheel-slice-N))를 그대로 배경값으로 써서, UI 테마가 바뀌면
// data-theme 속성만 바뀌어도 원판 색이 자동으로 따라 바뀌게 해요(JS 리렌더 불필요).
const SLICE_COLORS = [
  { fill: "var(--wheel-slice-1)", text: "var(--wheel-slice-1-text)" },
  { fill: "var(--wheel-slice-2)", text: "var(--wheel-slice-2-text)" },
  { fill: "var(--wheel-slice-3)", text: "var(--wheel-slice-3-text)" },
];

function readCssVar(name: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

const SPIN_DURATION_MS = 3800;
const BULB_COUNT = 20;

const CAMPUS_LAT = 35.1219955;
const CAMPUS_LNG = 129.1017248;
// 아무리 축소해도 부산 바깥으로는 안 나가게 막아주는 범위예요.
const BUSAN_BOUNDS: L.LatLngBoundsExpression = [
  [34.87, 128.75],
  [35.4, 129.35],
];

function itemPasses(item: MenuItem, mode: string): boolean {
  return mode === "전체" || item.modes.includes(mode as LunchMode);
}

function categoryHasRealRestaurant(category: string, mode: string): boolean {
  const list = RESTAURANTS[category] || [];
  return list.some((r) => isRestaurantEligible(r, mode));
}

// 룰렛 A(카테고리) 후보는 menus.ts의 추상적인 태그가 아니라, restaurants.ts에
// 실제로 그 이동수단으로 갈 수 있는 식당이 하나라도 있는지로 판단해요.
function eligibleCategories(mode: string): string[] {
  return Object.keys(MENU_TREE).filter((cat) => categoryHasRealRestaurant(cat, mode));
}

function eligibleItems(category: string, mode: string): MenuItem[] {
  return MENU_TREE[category].filter((item) => itemPasses(item, mode));
}

function buildAllPairs(mode: string): Pair[] {
  const pairs: Pair[] = [];
  eligibleCategories(mode).forEach((category) => {
    eligibleItems(category, mode).forEach((item) => pairs.push({ category, item }));
  });
  return pairs;
}

// 지도에 "현재 후보로 보여줄 만한" 도보 식당 전체를 모아줘요 (카테고리 상관없이).
function getAllEligibleWalkableRestaurants(mode: string): Restaurant[] {
  const result: Restaurant[] = [];
  Object.keys(RESTAURANTS).forEach((category) => {
    RESTAURANTS[category].forEach((r) => {
      if (!r.modes.includes("도보")) return;
      if (typeof r.lat !== "number" || typeof r.lng !== "number") return;
      if (mode === "배달") return;
      if (!withinWalkRange(r.walkMinutes)) return;
      result.push(r);
    });
  });
  return result;
}

function pickSecondDish(category: string, excludeName: string): MenuItem | null {
  const rest = MENU_TREE[category].filter((item) => item.name !== excludeName);
  if (rest.length === 0) return null;
  return rest[Math.floor(Math.random() * rest.length)];
}

function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

const WINNER_PIN_ICON = L.divIcon({
  className: styles.winnerPin,
  html:
    '<svg width="28" height="40" viewBox="0 0 28 40" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.3 21.7 0 14 0z" fill="#E63946" stroke="#150B2E" stroke-width="1.5"/>' +
    '<circle cx="14" cy="14" r="6" fill="#FFFFFF"/>' +
    "</svg>",
  iconSize: [28, 40],
  iconAnchor: [14, 40],
  popupAnchor: [0, -34],
});

export default function LunchRoulette() {
  const wheelRef = useRef<HTMLDivElement>(null);
  const bulbsRef = useRef<HTMLDivElement>(null);
  const startBtnRef = useRef<HTMLButtonElement>(null);
  const rerollBtnRef = useRef<HTMLButtonElement>(null);
  const resultPanelRef = useRef<HTMLElement>(null);
  const resultIconRef = useRef<HTMLSpanElement>(null);
  const resultCategoryRef = useRef<HTMLSpanElement>(null);
  const resultNameRef = useRef<HTMLHeadingElement>(null);
  const resultNoteRef = useRef<HTMLParagraphElement>(null);
  const restaurantPanelRef = useRef<HTMLElement>(null);
  const restaurantNameRef = useRef<HTMLHeadingElement>(null);
  const restaurantModesRef = useRef<HTMLSpanElement>(null);
  const restaurantAddressRef = useRef<HTMLParagraphElement>(null);
  const restaurantMenuRef = useRef<HTMLUListElement>(null);
  const matchNoticeRef = useRef<HTMLParagraphElement>(null);
  const emptyMsgRef = useRef<HTMLParagraphElement>(null);
  const confettiLayerRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const tab전체Ref = useRef<HTMLButtonElement>(null);
  const tab도보Ref = useRef<HTMLButtonElement>(null);
  const tab배달Ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const wheel = wheelRef.current;
    const bulbsLayer = bulbsRef.current;
    const startBtn = startBtnRef.current;
    const rerollBtn = rerollBtnRef.current;
    const resultPanel = resultPanelRef.current;
    const resultIcon = resultIconRef.current;
    const resultCategory = resultCategoryRef.current;
    const resultName = resultNameRef.current;
    const resultNote = resultNoteRef.current;
    const restaurantPanel = restaurantPanelRef.current;
    const restaurantName = restaurantNameRef.current;
    const restaurantModes = restaurantModesRef.current;
    const restaurantAddress = restaurantAddressRef.current;
    const restaurantMenu = restaurantMenuRef.current;
    const matchNotice = matchNoticeRef.current;
    const emptyMsg = emptyMsgRef.current;
    const confettiLayer = confettiLayerRef.current;
    const mapContainer = mapContainerRef.current;
    const tabs = [tab전체Ref.current, tab도보Ref.current, tab배달Ref.current].filter(
      (el): el is HTMLButtonElement => el !== null
    );

    if (
      !wheel || !bulbsLayer || !startBtn || !rerollBtn || !resultPanel || !resultIcon ||
      !resultCategory || !resultName || !resultNote || !restaurantPanel || !restaurantName ||
      !restaurantModes || !restaurantAddress || !restaurantMenu || !emptyMsg || !confettiLayer ||
      !mapContainer
    ) {
      return;
    }

    let currentMode = "전체";
    let categoriesForA: string[] = [];
    let lastKey: string | null = null;
    let isSpinning = false;
    let currentWinningRestaurant: Restaurant | null = null;
    const pendingTimeouts: number[] = [];

    // ---------- 지도 ----------
    const campusMap = L.map(mapContainer, {
      center: [CAMPUS_LAT, CAMPUS_LNG],
      zoom: 16,
      minZoom: 11, // 이보다 더 축소는 안 돼요 (부산 규모 정도까지만)
      maxZoom: 18,
      maxBounds: BUSAN_BOUNDS,
      maxBoundsViscosity: 1.0, // 경계에서 더 안 끌리도록(부산 밖으로 못 나감)
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(campusMap);

    L.marker([CAMPUS_LAT, CAMPUS_LNG]).addTo(campusMap).bindPopup("동명대학교");

    let restaurantMarkers: L.Layer[] = [];

    function clearRestaurantMarkers() {
      restaurantMarkers.forEach((marker) => campusMap.removeLayer(marker));
      restaurantMarkers = [];
    }

    // 대기 상태: 지금 조건에 맞는 도보 식당들을 전부 금색 점으로 보여줘요.
    function showAllRestaurantMarkers(restaurants: Restaurant[]) {
      clearRestaurantMarkers();
      const rimColor = readCssVar("--wheel-rim", "#F3C348");
      restaurants.forEach((restaurant) => {
        if (typeof restaurant.lat !== "number" || typeof restaurant.lng !== "number") return;
        const marker = L.circleMarker([restaurant.lat, restaurant.lng], {
          radius: 7,
          color: rimColor,
          weight: 2,
          fillColor: rimColor,
          fillOpacity: 0.85,
        })
          .addTo(campusMap)
          .bindPopup(restaurant.name);
        restaurantMarkers.push(marker);
      });
    }

    // 당첨 상태: 다른 표식은 다 지우고, 당첨된 식당 하나만 빨간 핀으로 남겨요.
    function highlightWinningRestaurant(restaurant: Restaurant) {
      clearRestaurantMarkers();
      if (typeof restaurant.lat !== "number" || typeof restaurant.lng !== "number") return;

      const marker = L.marker([restaurant.lat, restaurant.lng], { icon: WINNER_PIN_ICON })
        .addTo(campusMap)
        .bindPopup(restaurant.name + (restaurant.address ? "<br>" + restaurant.address : ""))
        .openPopup();
      restaurantMarkers.push(marker);
      campusMap.panTo([restaurant.lat, restaurant.lng]);
    }

    function refreshMapMarkersForCurrentState() {
      if (currentWinningRestaurant) {
        highlightWinningRestaurant(currentWinningRestaurant);
      } else {
        showAllRestaurantMarkers(getAllEligibleWalkableRestaurants(currentMode));
      }
    }

    // ---------- 전구 장식 ----------
    function buildBulbs() {
      bulbsLayer!.innerHTML = "";
      for (let i = 0; i < BULB_COUNT; i++) {
        const angle = (360 / BULB_COUNT) * i;
        const rad = (angle * Math.PI) / 180;
        const x = 50 + 50 * Math.sin(rad);
        const y = 50 - 50 * Math.cos(rad);
        const bulb = document.createElement("div");
        bulb.className = styles.bulb;
        bulb.style.left = x + "%";
        bulb.style.top = y + "%";
        bulb.style.animationDelay = (i % 4) * 0.25 + "s";
        bulbsLayer!.appendChild(bulb);
      }
    }

    // ---------- 원판 ----------
    // labels 배열 그대로를 각 조각의 글자로 써요. 미리 가리고 싶으면 "?"로 채운 배열을 넘기면 돼요.
    // 회전은 항상 0deg로 즉시 리셋해요 (원판을 A→B로 바꿔치기할 때도 이 함수를 그대로 써요).
    function renderWheelSlices(labels: string[]) {
      wheel!.style.transition = "none";
      wheel!.style.transform = "rotate(0deg)";
      wheel!.innerHTML = "";

      const count = labels.length;
      if (count === 0) {
        wheel!.style.background = "var(--surface)";
        return;
      }

      const sliceAngle = 360 / count;
      const stops: string[] = [];

      for (let i = 0; i < count; i++) {
        const color = SLICE_COLORS[i % SLICE_COLORS.length];
        const from = (sliceAngle * i).toFixed(2);
        const to = (sliceAngle * (i + 1)).toFixed(2);
        stops.push(`${color.fill} ${from}deg ${to}deg`);

        const midAngle = sliceAngle * i + sliceAngle / 2;
        const rad = (midAngle * Math.PI) / 180;
        const radius = 34;
        const x = 50 + radius * Math.sin(rad);
        const y = 50 - radius * Math.cos(rad);

        const label = document.createElement("div");
        label.className = styles.wheelLabel;
        label.style.left = x + "%";
        label.style.top = y + "%";
        label.style.color = color.text;
        label.textContent = labels[i];
        label.dataset.index = String(i);
        wheel!.appendChild(label);
      }

      wheel!.style.background = `conic-gradient(from 0deg, ${stops.join(", ")})`;
    }

    function revealLabels(texts: string[]) {
      wheel!.querySelectorAll<HTMLDivElement>(`.${styles.wheelLabel}`).forEach((label, i) => {
        if (texts[i] !== undefined) label.textContent = texts[i];
      });
    }

    function highlightSlice(index: number) {
      const label = wheel!.querySelector<HTMLDivElement>(
        `.${styles.wheelLabel}[data-index="${index}"]`
      );
      if (!label) return;
      label.classList.remove(styles.winning);
      void label.offsetWidth; // 애니메이션 재시작을 위한 강제 리플로우
      label.classList.add(styles.winning);
    }

    // 포인터(12시 방향)에 targetIndex 조각이 오도록 필요한 회전 각도를 계산해요.
    function computeSpinRotation(targetIndex: number, sliceCount: number): number {
      const sliceAngle = 360 / sliceCount;
      const jitter = (Math.random() - 0.5) * sliceAngle * 0.6;
      const sliceCenter = sliceAngle * targetIndex + sliceAngle / 2 + jitter;
      const base = (((360 - (sliceCenter % 360)) % 360) + 360) % 360;
      const extraTurns = 5 + Math.floor(Math.random() * 4); // 5~8바퀴
      return base + extraTurns * 360; // 원판을 매번 0deg에서 다시 시작하므로 remainder는 항상 0
    }

    function spinWheelTo(targetIndex: number, sliceCount: number) {
      const newRotation = computeSpinRotation(targetIndex, sliceCount);
      // renderWheelSlices()가 방금 transition:none으로 0deg를 세팅해뒀는데, 그 상태를
      // 강제로 리플로우해서 "커밋"시키지 않으면 브라우저가 두 스타일 변경을 한 번에
      // 묶어버려서 직전 회전 값에서 이어 도는 것처럼 보일 수 있어요. 그래서 여기서
      // 한 번 강제로 리플로우해줘요.
      void wheel!.offsetWidth;
      wheel!.style.transition = `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.67, 0.1, 1)`;
      wheel!.style.transform = `rotate(${newRotation}deg)`;
    }

    function renderIcon(el: HTMLElement, icon: string) {
      el.innerHTML = "";
      if (/\.(png|jpg|jpeg|gif|webp|svg)$/i.test(icon)) {
        const img = document.createElement("img");
        img.src = icon;
        img.alt = "";
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "contain";
        el.appendChild(img);
      } else {
        el.textContent = icon;
      }
    }

    // ---------- 관련 식당 ----------
    // matchTag: "exact"면 "룰렛 결과", "similar"면 "비슷한 메뉴" 배지를 붙여요.
    function buildDishRow(dish: { name: string; price: number }, matchTag: "exact" | "similar" | null) {
      const li = document.createElement("li");
      if (matchTag) li.classList.add(styles.picked);

      const nameWrap = document.createElement("span");
      nameWrap.className = styles.dishName;
      nameWrap.append(dish.name);
      if (matchTag === "exact") {
        const tag = document.createElement("span");
        tag.className = styles.pickTag;
        tag.textContent = "룰렛 결과";
        nameWrap.appendChild(tag);
      } else if (matchTag === "similar") {
        const tag = document.createElement("span");
        tag.className = styles.similarTag;
        tag.textContent = "비슷한 메뉴";
        nameWrap.appendChild(tag);
      }

      const priceSpan = document.createElement("span");
      priceSpan.className = styles.dishPrice;
      priceSpan.textContent = formatPrice(dish.price);

      li.appendChild(nameWrap);
      li.appendChild(priceSpan);
      return li;
    }

    // 룰렛 결과와 완전히 같은 메뉴를 파는 식당이 없을 수 있다는 전제로,
    // findBestRestaurantMatch가 골라준 등급(exact/similar/category)에 따라
    // 안내 문구와 메뉴 배지를 다르게 보여줘요 (lib/lunch/matching.ts 참고).
    function renderRestaurant(category: string, targetItem: MenuItem) {
      const match = findBestRestaurantMatch(category, targetItem, currentMode);
      const restaurant = match?.restaurant ?? null;
      currentWinningRestaurant = restaurant;
      refreshMapMarkersForCurrentState();

      if (!restaurant || !match) {
        restaurantPanel!.hidden = true;
        return;
      }

      restaurantName!.textContent = restaurant.name;
      restaurantModes!.innerHTML = "";
      restaurant.modes.forEach((mode) => {
        const pill = document.createElement("span");
        pill.classList.add(styles.modePill, mode === "도보" ? styles.modePillWalk : styles.modePillDelivery);
        pill.textContent = mode;
        restaurantModes!.appendChild(pill);
      });

      restaurantAddress!.textContent = restaurant.address || "";
      restaurantAddress!.hidden = !restaurant.address;

      restaurantMenu!.innerHTML = "";

      if (matchNotice) {
        if (match.matchType === "similar") {
          matchNotice.hidden = false;
          matchNotice.textContent = `"${targetItem.name}"와 완벽히 같은 메뉴를 파는 곳은 없지만, 비슷한 메뉴를 찾아드릴게요!`;
        } else {
          matchNotice.hidden = true;
        }
      }

      if (match.dish) {
        // 실제 메뉴가 있는 식당 — 그 식당의 대표 메뉴를 그대로 보여주고,
        // 매칭된 메뉴에만(등급이 exact/similar일 때만) 배지를 붙여요.
        // matchType이 "category"면 특별히 비슷하다고 확인된 게 아니라 카테고리만
        // 같은 것이므로, 어떤 메뉴에도 배지를 붙이지 않아요.
        const badgeType = match.matchType === "category" ? null : match.matchType;
        restaurant.menu!.forEach((dish) => {
          const tag = dish === match.dish ? badgeType : null;
          restaurantMenu!.appendChild(buildDishRow(dish, tag));
        });
      } else {
        // 아직 실제 메뉴 데이터가 없는 식당은, 룰렛 결과 메뉴 + 같은 카테고리의
        // 다른 메뉴로 대신 채워줘요.
        const secondDish = pickSecondDish(category, targetItem.name);
        restaurantMenu!.appendChild(buildDishRow(targetItem, "exact"));
        if (secondDish) restaurantMenu!.appendChild(buildDishRow(secondDish, null));
      }

      restaurantPanel!.hidden = false;
    }

    // ---------- 스핀 흐름 ----------
    function resetForMode(mode: string) {
      currentMode = mode;
      categoriesForA = eligibleCategories(mode);
      isSpinning = false;
      lastKey = null;

      // 대기 화면에는 항상 룰렛 A(카테고리)가 실제 글자로 떠 있어요.
      renderWheelSlices(categoriesForA);

      resultPanel!.hidden = true;
      restaurantPanel!.hidden = true;
      rerollBtn!.hidden = true;

      const hasItems = categoriesForA.length > 0;
      emptyMsg!.hidden = hasItems;
      startBtn!.disabled = !hasItems;

      currentWinningRestaurant = null;
      refreshMapMarkersForCurrentState();
    }

    function pickPair(): Pair {
      const pairs = buildAllPairs(currentMode);
      const candidates =
        pairs.length > 1 ? pairs.filter((p) => `${p.category}|${p.item.name}` !== lastKey) : pairs;
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    function spin() {
      if (isSpinning || categoriesForA.length === 0) return;
      isSpinning = true;
      startBtn!.disabled = true;
      rerollBtn!.disabled = true;
      resultPanel!.hidden = true;
      restaurantPanel!.hidden = true;

      const pair = pickPair();
      const targetCategory = pair.category;
      const targetItem = pair.item;

      // 1단계: 룰렛 A(카테고리)를 스핀
      renderWheelSlices(categoriesForA);
      const targetIndexA = categoriesForA.indexOf(targetCategory);
      spinWheelTo(targetIndexA, categoriesForA.length);

      const t1 = window.setTimeout(() => {
        // 2단계: 딜레이·결과창 없이 곧바로 같은 원판을 룰렛 B(메뉴)로 바꿔서 이어서 스핀
        const itemsForTargetCategory = eligibleItems(targetCategory, currentMode);
        const targetIndexB = itemsForTargetCategory.findIndex((it) => it.name === targetItem.name);

        renderWheelSlices(Array(itemsForTargetCategory.length).fill("?"));
        spinWheelTo(targetIndexB, itemsForTargetCategory.length);

        const t2 = window.setTimeout(() => {
          revealLabels(itemsForTargetCategory.map((it) => it.name));
          highlightSlice(targetIndexB);
          finishSpin(targetCategory, targetItem);
        }, SPIN_DURATION_MS + 80);
        pendingTimeouts.push(t2);
      }, SPIN_DURATION_MS + 60);
      pendingTimeouts.push(t1);
    }

    function finishSpin(targetCategory: string, targetItem: MenuItem) {
      lastKey = `${targetCategory}|${targetItem.name}`;

      renderIcon(resultIcon!, targetItem.icon);
      resultCategory!.textContent = targetCategory;
      resultName!.textContent = targetItem.name;
      resultNote!.textContent = `오늘은 ${targetCategory} 중에서 ${targetItem.name} 어때요?`;
      resultPanel!.hidden = false;

      renderRestaurant(targetCategory, targetItem);

      burstConfetti();
      playChime();

      isSpinning = false;
      startBtn!.disabled = false;
      rerollBtn!.disabled = false;
      rerollBtn!.hidden = false;
    }

    // ---------- 연출 ----------
    function burstConfetti() {
      const colors = [
        readCssVar("--wheel-rim", "#F3C348"),
        readCssVar("--wheel-rim-soft", "#F7D774"),
        readCssVar("--wheel-hover", "#5B8DEF"),
        readCssVar("--glass-text", "#F5F7FA"),
        "#059669",
      ];
      const originX = window.innerWidth / 2;

      for (let i = 0; i < 40; i++) {
        const piece = document.createElement("div");
        piece.className = styles.confettiPiece;
        const drift = (Math.random() - 0.5) * 320;
        const spinDeg = 360 + Math.random() * 360;
        const duration = 1.1 + Math.random() * 0.9;
        const delay = Math.random() * 0.25;

        piece.style.left = originX + (Math.random() - 0.5) * 40 + "px";
        piece.style.top = "160px";
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.setProperty("--drift", drift + "px");
        piece.style.setProperty("--spin", spinDeg + "deg");
        piece.style.animationDuration = duration + "s";
        piece.style.animationDelay = delay + "s";

        confettiLayer!.appendChild(piece);
        const t = window.setTimeout(() => piece.remove(), (duration + delay) * 1000 + 100);
        pendingTimeouts.push(t);
      }
    }

    function playChime() {
      try {
        const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
      } catch {
        // 오디오 재생이 막힌 환경이면 조용히 넘어가요.
      }
    }

    // ---------- 이벤트 연결 ----------
    function handleTabClick(tab: HTMLButtonElement) {
      if (isSpinning) return;
      tabs.forEach((t) => {
        t.setAttribute("aria-pressed", "false");
        t.classList.remove(styles.tabActive);
      });
      tab.setAttribute("aria-pressed", "true");
      tab.classList.add(styles.tabActive);
      resetForMode(tab.dataset.mode as string);
    }

    const tabHandlers = tabs.map((tab) => {
      const handler = () => handleTabClick(tab);
      tab.addEventListener("click", handler);
      return { tab, handler };
    });

    startBtn.addEventListener("click", spin);
    rerollBtn.addEventListener("click", spin);

    buildBulbs();
    resetForMode(currentMode);

    return () => {
      pendingTimeouts.forEach((id) => window.clearTimeout(id));
      tabHandlers.forEach(({ tab, handler }) => tab.removeEventListener("click", handler));
      startBtn.removeEventListener("click", spin);
      rerollBtn.removeEventListener("click", spin);
      campusMap.remove();
    };
  }, []);

  return (
    <div className={styles.root}>
      <header className={styles.top}>
        <p className={styles.eyebrow}>동명대학교 · 점심시간</p>
        <h1 className={styles.title}>오늘 점메추 룰렛</h1>
        <p className={styles.sub}>돌려서 정하는 오늘의 점심</p>
      </header>

      <div className={styles.contentCard}>
        <div className={styles.tabs} role="tablist" aria-label="이동 방식 선택">
          <button
            ref={tab전체Ref}
            type="button"
            className={`${styles.tab} ${styles.tabActive}`}
            data-mode="전체"
            aria-pressed="true"
          >
            전체
          </button>
          <button ref={tab도보Ref} type="button" className={styles.tab} data-mode="도보" aria-pressed="false">
            도보
          </button>
          <button ref={tab배달Ref} type="button" className={styles.tab} data-mode="배달" aria-pressed="false">
            배달
          </button>
        </div>

        <section className={styles.wheelStage}>
          <div ref={bulbsRef} className={styles.bulbs} aria-hidden="true" />
          <div className={styles.pointer} aria-hidden="true" />
          <div ref={wheelRef} className={styles.wheel} />
        </section>

        <button ref={startBtnRef} type="button" className={styles.startBtn}>
          START
        </button>

        <section ref={resultPanelRef} className={styles.resultPanel} hidden>
          <span ref={resultIconRef} className={styles.resultIconBadge} />
          <span ref={resultCategoryRef} className={styles.resultCategory} />
          <h2 ref={resultNameRef} className={styles.resultName} />
          <p ref={resultNoteRef} className={styles.resultNote} />
        </section>

        <section ref={restaurantPanelRef} className={styles.restaurantPanel} hidden>
          <p className={styles.restaurantEyebrow}>관련 식당</p>
          <p ref={matchNoticeRef} className={styles.matchNotice} hidden>
            🔍 비슷한 메뉴를 찾아드릴게요!
          </p>
          <div className={styles.restaurantHead}>
            <h3 ref={restaurantNameRef} className={styles.restaurantName} />
            <span ref={restaurantModesRef} className={styles.restaurantModes} />
          </div>
          <p ref={restaurantAddressRef} className={styles.restaurantAddress} hidden />
          <ul ref={restaurantMenuRef} className={styles.restaurantMenu} />
        </section>

        <section className={styles.mapPanel}>
          <p className={styles.mapEyebrow}>학교 주변 지도</p>
          <div ref={mapContainerRef} className={styles.mapFrame} />
          <a
            className={styles.mapLink}
            href="https://www.openstreetmap.org/?mlat=35.1219955&mlon=129.1017248#map=16/35.1219955/129.1017248"
            target="_blank"
            rel="noopener noreferrer"
          >
            더 크게 보기 ↗
          </a>
        </section>

        <div className={styles.actions}>
          <button ref={rerollBtnRef} type="button" className={styles.btnSecondary} hidden>
            다시 돌리기
          </button>
        </div>

        <p ref={emptyMsgRef} className={styles.emptyMsg} hidden>
          이 조건에 맞는 메뉴가 아직 없어요.
        </p>
      </div>

      <div ref={confettiLayerRef} className={styles.confettiLayer} aria-hidden="true" />
    </div>
  );
}
