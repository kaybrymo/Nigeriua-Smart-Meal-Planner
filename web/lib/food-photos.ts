// Photos of dishes from Wikimedia Commons. Each was looked at and matched to its dish by hand
// (file names and contents checked on 14 Nov 2026). A dish with no checked photo shows a neutral
// tile: a wrong picture is worse than none. Credits are shown on the /credits page as the licences require.
export type FoodPhoto = { src: string; credit: string; license: string; source: string };

/** Keyed by a phrase the meal or drink name must contain. Longer keys are tried first. */
export const FOOD_PHOTOS: Record<string, FoodPhoto> = {
  "nigerian jollof": { src: "/food/jollof-2.webp", credit: "Halima Waziri", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ANigerian_jollof_rice.jpg" },
  "fried rice": { src: "/food/fried-rice-4.webp", credit: "Bukky658", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AFried_rice_and_chicken_garnished_with_sweet_corn%2C_carrot_and_green_peas.jpg" },
  "white rice + stew": { src: "/food/white-rice-stew-5.webp", credit: "Halima Waziri", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AWhite_rice_and_stew_with_chicken.jpg" },
  "ofada": { src: "/food/ofada-4.webp", credit: "Itsmrchacha", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOfada_rise_with_fried_plantain_and_beaf.jpg" },
  "coconut rice": { src: "/food/coconut-rice-1.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ACoconut_Rice.jpg" },
  "rice & beans": { src: "/food/rice-beans-3.webp", credit: "Zahraswaty", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ARice_and_beans_food_in_Northern_Nigeria.jpg" },
  "native jollof": { src: "/food/native-jollof-0.webp", credit: "Atimukoh", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ANative_Jollof_Rice.jpg" },
  "beans porridge": { src: "/food/beans-porridge-0.webp", credit: "Vickyblue77", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ANigeria_Porridge_Cowpea%28Beans%29.jpg" },
  "beans + fried plantain": { src: "/food/ewa-agoyin-1.webp", credit: "secretlondon123", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File%3AAganyin_Beans_with_Plantain_and_Meat.jpg" },
  "beans + boiled yam": { src: "/food/beans-yam-1.webp", credit: "Bukky658", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABrown_beans_and_yam_porridge.jpg" },
  "moi moi (steamed": { src: "/food/moi-moi-4.webp", credit: "Hajjare", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AMoi_moi_In_Northern_Nigeria_7.jpg" },
  "akara (crispy": { src: "/food/akara-0.webp", credit: "AkinkuotuFunmi", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABeans_Ball-Akara.jpg" },
  "ekuru": { src: "/food/ekuru-0.webp", credit: "Atimukoh", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AEkuru_and_ata_din_din.jpg" },
  "adalu": { src: "/food/adalu-1.webp", credit: "Radiant04", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AAdalu.jpg" },
  "asaro": { src: "/food/asaro-5.webp", credit: "Nancy Nwachukwu", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AYam_porridge.jpg" },
  "garden egg sauce": { src: "/food/yam-garden-egg-0.webp", credit: "Bukky658", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABoiled_yam_and_garden_egg_sauce.jpg" },
  "boiled yam + nigerian egg sauce": { src: "/food/yam-egg-1.webp", credit: "Sunday Glory", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABoiled_yam_and_egg_sauce.jpg" },
  "fried yam": { src: "/food/dundun-2.webp", credit: "Globalgab", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AFried_Yam_Using_Locally_Made_Nigerian_Palm_Oil.jpg" },
  "ikokore": { src: "/food/ikokore-1.webp", credit: "Psalmbusy", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AWater_Yam_Porridge_05.jpg" },
  "plantain + scrambled egg": { src: "/food/plantain-veg-1.webp", credit: "James Moore200", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABoiled_Plantain_with_Egg_Sauce.jpg" },
  "boiled unripe plantain": { src: "/food/plantain-veg-0.webp", credit: "Bukky658", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABoiled_plantain_with_Vegetable_soup.jpg" },
  "plantain porridge": { src: "/food/plantain-porridge-0.webp", credit: "Nancy Nwachukwu", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AUnripe_plantain_porridge.jpg" },
  "akara + hot pap": { src: "/food/akara-pap-0.webp", credit: "FOODIEAFRICAN", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AAkara_na_Akamu_%28Fried_Bean_cakes_and_Pap%29.jpg" },
  "fura da nono": { src: "/food/fura-0.webp", credit: "Tolba2020", license: "CC0", source: "https://commons.wikimedia.org/wiki/File%3ANono_da_Fura.jpg" },
  "amala": { src: "/food/amala-1.webp", credit: "Bukky658", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AAmala_and_Gbegiri_with_Ewedu_soup.jpg" },
  "pounded yam + egusi": { src: "/food/pounded-yam-egusi-0.webp", credit: "Onyenachi64", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AEgusi_soup_with_pounded_yam_and_assorted_meats.jpg" },
  "eba + rich efo": { src: "/food/eba-efo-0.webp", credit: "Umar A Muhammad", license: "CC0", source: "https://commons.wikimedia.org/wiki/File%3AEba_and_efo_riro.jpg" },
  "pounded yam + efo": { src: "/food/pounded-yam-efo-3.webp", credit: "Halima Waziri", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3APounded_yam_with_vegetable_soup.jpg" },
  "ofe nsala": { src: "/food/nsala-0.webp", credit: "Atimukoh", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AAfia_Efere.jpg" },
  "eba + okro": { src: "/food/eba-okro-0.webp", credit: "Yemisi Ogbe", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOkro_Soup_and_Yellow_Gari.jpg" },
  "afang": { src: "/food/afang-0.webp", credit: "Yemisi Ogbe", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AAfang_Soup.jpg" },
  "banga": { src: "/food/banga-5.webp", credit: "Olugold", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOfe_akw%E1%BB%A5.jpg" },
  "catfish pepper soup": { src: "/food/catfish-pepper-soup-0.webp", credit: "Halima Waziri", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ACatfish_pepper_soup_with_vegetables.jpg" },
  "goat meat pepper soup": { src: "/food/goat-pepper-soup-1.webp", credit: "Halima Waziri", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ASpicy_Goat_meat_pepper_soup.jpg" },
  "chicken pepper soup": { src: "/food/chicken-pepper-soup-0.webp", credit: "NiferO", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AChicken_pepper_soup.jpg" },
  "zobo": { src: "/food/zobo-5.webp", credit: "Lyndadelz", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AZobo_drink.jpg" },
  "kunu zaki": { src: "/food/kunu-3.webp", credit: "Zahraswaty", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AKunu_in_Northern_Nigeria.jpg" },
  "kunu aya": { src: "/food/tigernut-1.webp", credit: "Hajjare", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AKunun_Aya_In_Northern_Nigeria_4.jpg" },
  "tsamiya": { src: "/food/tamarind-0.webp", credit: "daSupremo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ATamarind_drink_in_plastic.jpg" },
  "pineapple": { src: "/food/pineapple-0.webp", credit: "Srini297", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3APineapple_Juice_in_Glass_Jar.jpg" },
  "soya milk": { src: "/food/soya-milk-0.webp", credit: "LinasD (this version uploaded by SlimVirgin)", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File%3ASoy_milk_%282%29.jpg" },
  "coconut water": { src: "/food/coconut-water-0.webp", credit: "Jakub Hałun", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ACoconut_Drink%2C_Ubud%2C_Bali%2C_20220822_1345_0126.jpg" },
  "lemonade": { src: "/food/lemonade-2.webp", credit: "Grasshalm", license: "CC0", source: "https://commons.wikimedia.org/wiki/File%3AArmenian_lemonade.jpg" },
  // Added 22 Nov 2026 for the regional dishes; each checked by eye against its file name.
  "miyan geda": { src: "/food/miyan-geda-0.webp", credit: "Blackmapapa", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AGroundnut_Soup.JPG" },
  "atama": { src: "/food/atama-2.webp", credit: "Daniel Paullll", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AGarri_and_atama_soup.jpg" },
  "abacha": { src: "/food/abacha-0.webp", credit: "NiferO", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AA_plate_of_abacha_%28african_salad%29_ready_for_consumption.jpg" },
  "ofe onugbu": { src: "/food/ofe-onugbu-5.webp", credit: "Asuzu Obinna Justin", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOnugbu_Soup_served_with_Semovita_2.jpg" },
  "ofe oha": { src: "/food/ofe-oha-1.webp", credit: "Beendy234", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ASoup_and_swallow_%28_Oha_soup_and_swallow%29.jpg" },
  "ofe okazi": { src: "/food/ofe-okazi-0.webp", credit: "Iwuala Lucy", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOkazi_Soup.jpg" },
  "okpa": { src: "/food/okpa-3.webp", credit: "Confidence24", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOkpa_%28A_traditional_Igbo_steamed_delicacy%29.jpg" },
  "ji mmiri oku": { src: "/food/ji-mmiri-oku-0.webp", credit: "NiferO", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ANative_yam_pepper_soup_%28ji_mmiri_oku%29.jpg" },
  "ofe akwu": { src: "/food/ofe-akwu-0.webp", credit: "Olugold", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOfe_akw%E1%BB%A5.jpg" },
  "ukwa": { src: "/food/ukwa-1.webp", credit: "NiferO", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AA_plate_of_Breadfruit_porridge_%28ukwa%29_ready_to_eat.jpg" },
  "nkwobi": { src: "/food/nkwobi-1.webp", credit: "Joan Onanyo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ANkwobi_03.jpg" },
  "tuwo masara + miyan kuka": { src: "/food/miyan-kuka-5.webp", credit: "Zahrah0", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ATuwo_da_miyan_kuka.jpg" },
  "tuwo shinkafa + miyan kuka": { src: "/food/tuwo-shinkafa-1.webp", credit: "Bukky658", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ATuwo_Shinkafa_with_Mia_Kuka_and_Beef.jpg" },
  "masa (waina)": { src: "/food/masa-4.webp", credit: "Fateekachan", license: "CC0", source: "https://commons.wikimedia.org/wiki/File%3AWaina_masa.jpg" },
  "dan wake": { src: "/food/dan-wake-3.webp", credit: "Zahraswaty", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ADan_wake_with_cabbage_tomato_and_egg.jpg" },
  "shinkafa da wake": { src: "/food/shinkafa-da-wake-1.webp", credit: "Salaha mahmood", license: "CC0", source: "https://commons.wikimedia.org/wiki/File%3AShinkafa_da_wake_da_albasa.jpg" },
  "edikang ikong": { src: "/food/edikang-ikong-0.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AEdikang_ikong.jpg" },
  "afia efere": { src: "/food/afia-efere-1.webp", credit: "Utibe Noah Silas", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AWhite_soup_aka_Afia_Efere_of_Akwa_Ibom_people.jpg" },
  "ekpang nkukwo": { src: "/food/ekpang-2.webp", credit: "TessiDon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AA_plate_of_Ekpang_%28Nigerian_local_dish%29.jpg" },
  "owo soup": { src: "/food/owo-soup-2.webp", credit: "Justdifference", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOwo_%28Palm_Oil_Soup%29.jpg" },
  "fisherman's soup": { src: "/food/fisherman-soup-0.webp", credit: "Mis3009", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AFisherman_Soup.jpg" },
  "kekefiyai": { src: "/food/kekefiyai-3.webp", credit: "Adimora chidinma", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3APlantain_porridge_with_mangala.jpg" },
  "owho": { src: "/food/starch-0.webp", credit: "Drkevwe", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOgwo_%2C_soup%2C_cowhead%2C_starch..jpg" },
  "ukodo (yam & goat meat pepper soup)": { src: "/food/ukodo-0.webp", credit: "Randybloc", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3APicture_Of_Ukodo.jpg" },
  // Kosai is the Hausa name for akara, so it shares the akara photo.
  "kosai": { src: "/food/akara-0.webp", credit: "AkinkuotuFunmi", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABeans_Ball-Akara.jpg" },
  "fisherman’s soup": { src: "/food/fisherman-soup-0.webp", credit: "Mis3009", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AFisherman_Soup.jpg" },
  "miyan kuka": { src: "/food/miyan-kuka-5.webp", credit: "Zahrah0", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ATuwo_da_miyan_kuka.jpg" },
  // Regional dishes, looked at and matched by hand on 24 Dec 2026.
  "beniseed soup (eka)": { src: "/food/beniseed-soup-0.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABeniseed_Soup.jpg" },
  "okoho soup": { src: "/food/okoho-soup-0.webp", credit: "Patrotic9gerian", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOkoho111222.jpg" },
  "pounded yam + okra soup": { src: "/food/pounded-yam-okra-0.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3APounded_Yam_served_with_Okro_Soup.jpg" },
  "roasted yam + palm oil": { src: "/food/roasted-yam-0.webp", credit: "Meritkosy", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ARoasted_yam_with_red_oil.jpg" },
  "onunu": { src: "/food/onunu-0.webp", credit: "TopmanJnr1", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOnunu_Dish.jpg" },
  "boiled plantain + fresh fish pepper soup": { src: "/food/plantain-fish-pepper-soup-0.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ACatfish_and_Plantain_Pepper_Soup.jpg" },
  "bole + roasted fish": { src: "/food/bole-fish-0.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ARoasted_plantain_with_fish.jpg" },
  "rivers native soup": { src: "/food/rivers-native-soup-0.webp", credit: "Kobo Medlyn", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File%3AA_rich_plate_of_Native_soup.jpg" },
  "seafood okra soup": { src: "/food/seafood-okra-0.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ASeafood_Okro.jpg" },
  "otong soup": { src: "/food/otong-soup-0.webp", credit: "1qfoodplatter", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AOtong_soup.jpg" },
  "banga rice": { src: "/food/banga-rice-0.webp", credit: "Atimukoh", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3ABanga_rice.jpg" },
  "isi ewu": { src: "/food/isi-ewu-0.webp", credit: "Aderiqueza", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File%3AIsi_ewu.jpg" },
};

/** The small copy of a photo (about 5 KB instead of 50), made by scripts/make-small-photos.mjs. */
export const smallPhoto = (src: string) => src.replace("/food/", "/food/small/");
export const SMALL_PHOTOS = [...new Set(Object.values(FOOD_PHOTOS).map((p) => smallPhoto(p.src)))];

const KEYS = Object.keys(FOOD_PHOTOS).sort((a, b) => b.length - a.length);

export function foodPhoto(name: string): FoodPhoto | null {
  const lower = name.toLowerCase();
  const key = KEYS.find((k) => lower.includes(k));
  return key ? FOOD_PHOTOS[key] : null;
}
