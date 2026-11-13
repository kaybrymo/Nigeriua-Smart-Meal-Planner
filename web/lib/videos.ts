import { CURATED_VIDEOS } from "./data/videos";

export type CookVideo = (typeof CURATED_VIDEOS)[number];
export const thumb = (v: CookVideo) => `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`;
export const embed = (v: CookVideo) => `https://www.youtube-nocookie.com/embed/${v.videoId}?rel=0&modestbranding=1&playsinline=1`;

export function findBestVideoForDish(dishName: string): CookVideo {
  const lower = dishName.toLowerCase().trim();
  const direct = CURATED_VIDEOS.find((v) => v.matchingKeywords.some((k) => lower.includes(k)));
  if (direct) return direct;
  const byId = (id: string) => CURATED_VIDEOS.find((v) => v.id === id) ?? CURATED_VIDEOS[0];
  if (lower.includes("soup")) return byId("vid_egusi_sisiyemmie");
  if (lower.includes("yam")) return byId("vid_yam_gardenegg_zeelicious");
  if (lower.includes("rice")) return byId("vid_jollof_sisiyemmie");
  if (lower.includes("akara") || lower.includes("pap") || lower.includes("ogi")) return byId("vid_akara_floc");
  return CURATED_VIDEOS[0];
}

export function searchVideos(query = "", cook = "All Cooks", category = "All Categories"): CookVideo[] {
  const q = query.toLowerCase().trim();
  return CURATED_VIDEOS.filter((v) => {
    const mq = !q || v.title.toLowerCase().includes(q) || v.cookName.toLowerCase().includes(q) || v.channelName.toLowerCase().includes(q) || v.matchingKeywords.some((k) => k.includes(q));
    const cookKey = cook.split(" (")[0].toLowerCase();
    const mc = cook === "All Cooks" || v.cookName.toLowerCase().includes(cookKey) || cookKey.includes(v.cookName.toLowerCase()) || v.channelName.toLowerCase().includes(cookKey);
    const mcat = category === "All Categories" || v.dishCategory.toLowerCase() === category.toLowerCase();
    return mq && mc && mcat;
  });
}
