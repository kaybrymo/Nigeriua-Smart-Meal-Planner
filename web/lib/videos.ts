import { CURATED_VIDEOS, type CookVideo } from "./data/videos";

export type { CookVideo };
/**
 * In-app player address. YouTube refuses to play embeds that do not say which site they are on,
 * so the page's origin is passed and the iframe must send a referrer (see VideoPlayer).
 */
export const embed = (v: CookVideo) => {
  const origin = typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`;
  return `https://www.youtube.com/embed/${v.videoId}?rel=0&modestbranding=1&playsinline=1&enablejsapi=1${origin}`;
};
/** The name to look up our own photo by, where a video's dish goes by a shorter name than the photo. */
const COVER: Record<string, string> = {
  "Jollof rice": "Nigerian Jollof Rice", "Egusi soup": "Pounded Yam + Egusi Soup", "Efo riro": "Eba + Rich Efo Riro", "Okro and vegetable soup": "Eba + Okro Soup",
  "Pounded yam": "Pounded Yam + Efo Riro", Akara: "Akara (Crispy Bean Fritters)", "Moi moi": "Moi Moi (Steamed Bean Pudding)",
};
export const coverName = (v: CookVideo) => COVER[v.dish] ?? v.dish;
export const youtubeSearch = (dish: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to cook Nigerian ${dish}`)}`;

const matches = (v: CookVideo, lower: string) => v.match.some((k) => lower.includes(k)) && !(v.exclude ?? []).some((k) => lower.includes(k));

/**
 * Videos that teach a dish named in this meal. A combination such as "Pounded Yam + Egusi Soup"
 * returns one video per part. Nothing is returned when no video is about the dish: a wrong video is worse than none.
 */
export function videosForDish(dishName: string): CookVideo[] {
  const lower = dishName.toLowerCase();
  return CURATED_VIDEOS.filter((v) => matches(v, lower));
}

export function searchVideos(query = "", category = "All"): CookVideo[] {
  const q = query.toLowerCase().trim();
  return CURATED_VIDEOS.filter((v) =>
    (category === "All" || v.category === category) &&
    (!q || `${v.title} ${v.channel} ${v.dish}`.toLowerCase().includes(q) || v.match.some((k) => k.includes(q) || q.includes(k))));
}
