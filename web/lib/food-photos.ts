// Photos of dishes, each checked by eye against the dish it is filed under.
// A dish with no checked photo shows a neutral tile: a wrong picture is worse than none.
export type FoodPhoto = { src: string; credit: string; license: string; source: string };

/** Keyed by a phrase the meal or drink name must contain. Longer keys are tried first. */
export const FOOD_PHOTOS: Record<string, FoodPhoto> = {};

const KEYS = () => Object.keys(FOOD_PHOTOS).sort((a, b) => b.length - a.length);

export function foodPhoto(name: string): FoodPhoto | null {
  const lower = name.toLowerCase();
  const key = KEYS().find((k) => lower.includes(k));
  return key ? FOOD_PHOTOS[key] : null;
}
