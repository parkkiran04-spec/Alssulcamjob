import type { Restaurant } from "./restaurants";

// 학교(정문 기준) 도보 20분 이내인 곳만 도보 추천 후보로 남긴다.
export function withinWalkRange(minutes: number | undefined): boolean {
  return typeof minutes === "number" && minutes <= 20;
}

// 배달은 도보 거리와 무관하게 항상 후보. 도보는 학교에서 20분 이내인 곳만 후보로 남겨요.
// walkMinutes 값이 아직 없는 도보 전용 식당은 일단 후보에서 제외돼요.
export function isRestaurantEligible(restaurant: Restaurant, mode: string): boolean {
  const walkable = restaurant.modes.includes("도보");
  const deliverable = restaurant.modes.includes("배달");

  if (mode === "배달") return deliverable;
  if (mode === "도보") return walkable && withinWalkRange(restaurant.walkMinutes);

  // 전체: 배달 가능하면 거리 상관없이 후보, 아니면 도보 거리 기준을 통과해야 후보
  if (deliverable) return true;
  return walkable && withinWalkRange(restaurant.walkMinutes);
}
