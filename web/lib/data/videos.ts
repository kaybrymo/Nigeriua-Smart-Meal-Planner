// Cooking videos. Titles and channels are the real ones reported by YouTube for each video id
// (checked 14 Nov 2026). The Android app's original list carried wrong titles for most of these,
// so view counts, ratings and durations from that list were dropped as unverifiable.

export type CookVideo = {
  id: string;
  videoId: string;
  /** The video's real YouTube title. */
  title: string;
  /** The real YouTube channel. */
  channel: string;
  /** The single dish this video teaches, in the app's own words. */
  dish: string;
  category: "Rice" | "Soups & Stews" | "Swallow" | "Beans" | "Grills & Pepper Soup";
  /** A meal matches when its name contains one of these... */
  match: string[];
  /** ...and none of these (keeps look-alike dishes apart, e.g. Ekuru is not Moi Moi). */
  exclude?: string[];
};

export const CURATED_VIDEOS: CookVideo[] = [
  { id: "jollof", videoId: "R_Bl-OK5NXM", title: "The BEST JOLLOF You Will Ever Make - BEEF JOLLOF RICE", channel: "SisiYemmieTV", dish: "Jollof rice", category: "Rice", match: ["jollof"], exclude: ["native"] },
  { id: "fried-rice", videoId: "Td35lo50TCs", title: "Nigerian Fried Rice Recipe - Chef Lola's Kitchen", channel: "Chef Lola's Kitchen", dish: "Nigerian fried rice", category: "Rice", match: ["fried rice"] },
  { id: "ayamase", videoId: "8AD-yN3BC7U", title: "AYAMASE (OFADA STEW) RECIPE!", channel: "SisiYemmieTV", dish: "Ayamase (Ofada stew)", category: "Soups & Stews", match: ["ayamase", "ofada"] },
  { id: "egusi", videoId: "UHe8K6uM-Z0", title: "The BEST WAY TO Cook EGUSI SOUP | SISIYEMMIE 2025 UPGRADE!", channel: "SisiYemmieTV", dish: "Egusi soup", category: "Soups & Stews", match: ["egusi"] },
  { id: "efo-riro", videoId: "cRMvJ3zPxYE", title: "HOW TO COOK EFO RIRO SOUP | THE SISIYEMMIE VERSION", channel: "SisiYemmieTV", dish: "Efo riro", category: "Soups & Stews", match: ["efo riro"] },
  { id: "ogbono", videoId: "uHbVB7vu1Sk", title: "Ogbono Soup that went to UNN | All Nigerian Recipes | Flo Chinyere", channel: "Flo Chinyere", dish: "Ogbono soup", category: "Soups & Stews", match: ["ogbono"] },
  { id: "banga", videoId: "7EsAJ9D_9wc", title: "HOW TO MAKE BANGA SOUP - OFE AKWU NIGERIAN STYLE - ZEELICIOUS FOODS", channel: "Zeelicious Foods", dish: "Banga soup", category: "Soups & Stews", match: ["banga"] },
  { id: "okro", videoId: "ROwnndu8RwI", title: "OKRO PLUS VEGETABLE SOUP! BLISS | HOW TO MAKE OKRO AND VEGETABLE SOUP", channel: "DIARY OF A KITCHEN LOVER", dish: "Okro and vegetable soup", category: "Soups & Stews", match: ["okro", "okra"] },
  { id: "pounded-yam", videoId: "mzwTWmDYj3c", title: "Easy way to prepare pounded yam", channel: "Food Mistress", dish: "Pounded yam", category: "Swallow", match: ["pounded yam", "iyan"] },
  { id: "akara", videoId: "r2hVi_f4M6g", title: "How To Make THE BEST AKARA | Cook With Me On Saturday Morning!", channel: "SisiYemmieTV", dish: "Akara", category: "Beans", match: ["akara"] },
  { id: "moi-moi", videoId: "cuuJQMiH7PE", title: "How to make Moi moi", channel: "Kikifoodies", dish: "Moi moi", category: "Beans", match: ["moi moi", "moin moin"], exclude: ["ekuru", "white moi moi"] },
  { id: "suya", videoId: "BCGpwVLxJG8", title: "Ground Beef Kebab | Easy Kebab (Suya!!!)", channel: "Chef Lola's Kitchen", dish: "Suya-style beef kebab", category: "Grills & Pepper Soup", match: ["suya"] },
  { id: "turkey-pepper-soup", videoId: "a1HCVVBtm4s", title: "THE BEST TURKEY PEPPERSOUP AND SCENT LEAF WHITE RICE!", channel: "DIARY OF A KITCHEN LOVER", dish: "Turkey pepper soup", category: "Grills & Pepper Soup", match: ["turkey pepper"] },
];

export const DISH_CATEGORIES = ["All", "Rice", "Soups & Stews", "Swallow", "Beans", "Grills & Pepper Soup"] as const;
