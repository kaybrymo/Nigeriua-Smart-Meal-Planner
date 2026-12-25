// What the New dishes page fills in for an administrator to check. Written for this app, not copied from any article.
// Keys are dishKey(name). Only dishes whose usual ingredients are well known are here; the rest are left for the administrator.
import { dishKey } from "../found-dishes";

export type DishDetails = { category: string; mealPeriods: string[]; cuisines: string[]; ingredients: string; description: string; defaultProtein?: string; defaultSwallow?: string };

const MAIN = ["LUNCH", "DINNER"], MORNING = ["BREAKFAST"], ALL_DAY = ["BREAKFAST", "LUNCH", "DINNER"];
const [ALL, YORUBA, IGBO, HAUSA, EFIK] = ["Popular across Nigeria", "Yoruba", "Igbo", "Hausa/Fulani", "Efik/Ibibio"];
const FUFU = "Fufu (Akpu)", POUNDED = "Pounded Yam", TUWO = "Tuwo Shinkafa";
const dish = (category: string, mealPeriods: string[], cuisine: string, ingredients: string, description: string, more: Pick<DishDetails, "defaultProtein" | "defaultSwallow"> = {}): DishDetails =>
  ({ category, mealPeriods, cuisines: [cuisine], ingredients, description, ...more });

export const DISH_DETAILS: Record<string, DishDetails> = {
  // Snacks and breakfast
  "aadun": dish("Snack", MORNING, YORUBA, "Roasted corn flour, Palm oil, Ground dried pepper, Salt", "Roasted corn flour mixed with palm oil and pepper."),
  "alkaki": dish("Snack", MORNING, HAUSA, "Wheat flour, Yeast, Butter, Sugar, Honey, Lemon juice, Vegetable oil", "Fried wheat dough soaked in sweet syrup."),
  "baba dudu": dish("Snack", MORNING, YORUBA, "Coconut milk, Sugar", "Dark, chewy coconut milk candy."),
  "beske": dish("Snack", MORNING, YORUBA, "Soya beans, Lemon juice, Ground dried pepper, Onions, Seasoning cubes, Salt, Vegetable oil", "Fried soya bean curd."),
  "chin chin": dish("Snack", MORNING, ALL, "Wheat flour, Sugar, Butter, Eggs, Milk, Nutmeg, Baking powder, Salt, Vegetable oil", "Small crunchy pieces of fried sweet dough."),
  "coconut candy": dish("Snack", MORNING, ALL, "Coconut, Sugar", "Grated coconut cooked in sugar until golden."),
  "corn mosa": dish("Snack", MORNING, YORUBA, "Fresh corn, Wheat flour, Yeast, Sugar, Salt, Vegetable oil", "Soft fried balls of corn batter."),
  "plantain mosa": dish("Snack", MORNING, YORUBA, "Overripe plantains, Wheat flour, Yeast, Sugar, Salt, Vegetable oil", "Soft fried balls of ripe plantain batter."),
  "dodo ikire": dish("Snack", MORNING, YORUBA, "Overripe plantains, Ground dried pepper, Salt, Palm oil", "Mashed ripe plantain with pepper, fried dark in palm oil."),
  "kokoro": dish("Snack", MORNING, YORUBA, "Corn flour, Garri, Sugar, Salt, Vegetable oil", "Crunchy fried corn sticks."),
  "kuli kuli": dish("Snack", MORNING, HAUSA, "Groundnuts, Ground ginger, Ground dried pepper, Salt, Groundnut oil", "Crunchy fried groundnut cake."),
  "ojojo": dish("Yam", MORNING, YORUBA, "Water yam, Onions, Fresh pepper, Salt, Vegetable oil", "Fried water yam fritters."),
  "puff puff": dish("Snack", MORNING, ALL, "Wheat flour, Yeast, Sugar, Nutmeg, Salt, Vegetable oil", "Soft, sweet fried dough balls."),
  "funkaso": dish("Wheat", MORNING, HAUSA, "Wheat flour, Millet flour, Yeast, Sugar, Salt, Vegetable oil", "Fried northern wheat pancakes."),
  "gurasa": dish("Wheat", ALL_DAY, HAUSA, "Wheat flour, Yeast, Sugar, Salt, Groundnut oil", "Northern flatbread, often eaten with suya spice."),
  "sinasir": dish("Rice", MORNING, HAUSA, "Short grain rice, Yeast, Yoghurt, Onions, Sugar, Salt, Vegetable oil", "Soft northern rice pancake, cooked on one side."),
  "warankasi": dish("Snack", MORNING, YORUBA, "Cow milk, Lemon juice, Salt, Vegetable oil", "Soft cow milk cheese, eaten fresh or fried."),
  "tamarind pap": dish("Maize", MORNING, HAUSA, "Millet flour, Tamarind, Ginger, Cloves, Sugar", "Smooth millet pap soured with tamarind."),
  "agidi": dish("Maize", ALL_DAY, ALL, "White corn, Water", "Firm, smooth corn pap set in leaves."),
  "fura": dish("Maize", MORNING, HAUSA, "Millet flour, Ginger, Cloves, Ground dried pepper, Salt", "Spiced millet dough balls."),
  "dundun oniyeri": dish("Yam", MORNING, YORUBA, "Yam, Yam flour, Ground dried pepper, Onions, Salt, Vegetable oil", "Fried yam with a seasoned coating."),
  // Main dishes
  "achicha ede": dish("Cocoyam", MAIN, IGBO, "Dried cocoyam, Pigeon peas (Fio fio), Palm oil, Onions, Fresh pepper, Oil bean seed (Ugba), Scent leaves, Ground crayfish, Salt", "Steamed dried cocoyam with pigeon peas and palm oil."),
  "akidi": dish("Legumes", MAIN, IGBO, "Black beans (Akidi), Fresh corn, Palm oil, Onions, Fresh pepper, Ground crayfish, Seasoning cubes, Salt", "Small black beans cooked with corn and palm oil."),
  "asun": dish("Meat & Fish", MAIN, YORUBA, "Goat meat, Scotch bonnet peppers, Bell peppers, Onions, Garlic, Ginger, Thyme, Curry powder, Seasoning cubes, Vegetable oil, Salt", "Smoky roasted goat meat tossed in hot pepper.", { defaultProtein: "Goat Meat" }),
  "concoction rice": dish("Rice", MAIN, YORUBA, "Rice, Palm oil, Fresh pepper, Onions, Smoked fish, Ground crayfish, Locust beans (Iru), Seasoning cubes, Salt", "One-pot palm oil rice with smoked fish."),
  "dambu nama": dish("Meat & Fish", MAIN, HAUSA, "Beef, Ground dried pepper, Garlic, Ginger, Onions, Seasoning cubes, Vegetable oil, Salt", "Dry, fluffy shredded beef.", { defaultProtein: "Beef" }),
  "dambun shinkafa": dish("Rice", MAIN, HAUSA, "Rice grits, Moringa leaves, Groundnuts, Onions, Fresh pepper, Carrots, Groundnut oil, Seasoning cubes, Salt", "Steamed rice grits with moringa and groundnuts."),
  "ebiripo": dish("Cocoyam", MAIN, YORUBA, "Cocoyam, Salt", "Grated cocoyam steamed in leaves, eaten with soup or stew."),
  "egbo": dish("Maize", MAIN, YORUBA, "White corn, Salt", "Soft boiled white corn, eaten with beans or stew."),
  "frejon": dish("Legumes", MAIN, YORUBA, "Black beans, Coconut milk, Sugar, Cloves, Salt", "Smooth beans in coconut milk, often eaten with fish stew."),
  "gizdodo": dish("Plantain", MAIN, ALL, "Chicken gizzards, Ripe plantains, Bell peppers, Tomatoes, Scotch bonnet peppers, Onions, Garlic, Thyme, Curry powder, Seasoning cubes, Vegetable oil, Salt", "Fried plantain and gizzards in pepper sauce."),
  "ji akwukwo nri": dish("Yam", MAIN, IGBO, "Yam, Ugu leaves, Scent leaves, Palm oil, Dry fish, Ground crayfish, Locust beans (Ogiri), Onions, Fresh pepper, Seasoning cubes, Salt", "Yam pottage with plenty of green vegetables."),
  "kilishi": dish("Meat & Fish", MAIN, HAUSA, "Beef, Groundnut paste, Ginger, Cloves, Garlic, Ground dried pepper, Onions, Sugar, Seasoning cubes, Salt", "Thin dried beef in a spicy groundnut coating.", { defaultProtein: "Beef" }),
  "suya": dish("Meat & Fish", ["DINNER"], HAUSA, "Beef, Ground groundnut cake (Kuli-kuli), Ginger, Garlic, Ground dried pepper, Onions, Tomatoes, Groundnut oil, Seasoning cubes, Salt", "Grilled beef in spicy groundnut powder.", { defaultProtein: "Beef" }),
  "pate acha": dish("Maize", MAIN, HAUSA, "Acha (Fonio), Spinach, Garden eggs, Tomatoes, Fresh pepper, Onions, Groundnuts, Locust beans (Dawadawa), Palm oil, Beef, Seasoning cubes, Salt", "Northern fonio porridge with vegetables and groundnuts."),
  "shawarma": dish("Wheat", MAIN, ALL, "Flatbread (Wheat flour), Chicken, Sausages, Cabbage, Carrots, Cucumber, Mayonnaise (Eggs), Ketchup, Curry powder, Thyme, Seasoning cubes, Vegetable oil, Salt", "Flatbread rolled around spiced chicken and creamy vegetables.", { defaultProtein: "Chicken" }),
  "ukpo ogede": dish("Plantain", ALL_DAY, IGBO, "Overripe plantains, Plantain flour, Onions, Fresh pepper, Ground crayfish, Palm oil, Seasoning cubes, Salt", "Steamed ripe plantain pudding."),
  // Soups and sauces
  "editan": dish("Soup & Stew", MAIN, EFIK, "Editan leaves, Waterleaf, Palm oil, Beef, Stockfish, Dry fish, Periwinkles, Ground crayfish, Fresh pepper, Onions, Seasoning cubes, Salt", "Rich soup of washed editan leaves and waterleaf.", { defaultProtein: "Beef", defaultSwallow: FUFU }),
  "miyar zogale": dish("Soup & Stew", MAIN, HAUSA, "Moringa leaves, Groundnut paste, Beef, Tomatoes, Fresh pepper, Onions, Locust beans (Dawadawa), Groundnut oil, Seasoning cubes, Salt", "Northern moringa leaf soup thickened with groundnuts.", { defaultProtein: "Beef", defaultSwallow: TUWO }),
  "ofe achara": dish("Soup & Stew", MAIN, IGBO, "Achara (Elephant grass shoots), Egusi, Achi thickener, Palm oil, Beef, Stockfish, Dry fish, Ground crayfish, Ugu leaves, Ogiri, Onions, Fresh pepper, Seasoning cubes, Salt", "Igbo soup of tender achara shoots.", { defaultProtein: "Beef", defaultSwallow: POUNDED }),
  "ofe achi": dish("Soup & Stew", MAIN, IGBO, "Achi thickener, Palm oil, Beef, Stockfish, Dry fish, Ground crayfish, Uziza leaves, Ogiri, Onions, Fresh pepper, Seasoning cubes, Salt", "Igbo soup thickened with ground achi seeds.", { defaultProtein: "Beef", defaultSwallow: FUFU }),
  "ofe akparata": dish("Soup & Stew", MAIN, IGBO, "Akparata thickener, Palm oil, Beef, Stockfish, Dry fish, Ground crayfish, Oha leaves, Ogiri, Onions, Fresh pepper, Seasoning cubes, Salt", "Igbo soup thickened with ground akparata seeds.", { defaultProtein: "Beef", defaultSwallow: FUFU }),
  "ofe owerri": dish("Soup & Stew", MAIN, IGBO, "Cocoyam, Okazi leaves, Ugu leaves, Palm oil, Beef, Cow skin (Ponmo), Snails, Stockfish, Dry fish, Ground crayfish, Ogiri, Onions, Fresh pepper, Seasoning cubes, Salt", "Rich Owerri vegetable soup thickened with cocoyam.", { defaultProtein: "Beef", defaultSwallow: FUFU }),
  "snail pepper": dish("Pepper Soup", MAIN, ALL, "Snails, Pepper soup spice, Fresh pepper, Onions, Scent leaves, Ground crayfish, Seasoning cubes, Salt", "Hot, spiced broth with snails."),
  "ugba sauce": dish("Soup & Stew", MAIN, IGBO, "Oil bean seed (Ugba), Palm oil, Fresh pepper, Onions, Dry fish, Ground crayfish, Edible potash, Seasoning cubes, Salt", "Shredded oil bean seed in peppery palm oil sauce."),
};

const LIKE = (menu: string) => `Already on your menu as “${menu}”. You can turn this one down.`;
const FOOD = "This is an ingredient, not a finished dish. You can turn it down.";
const SWALLOW = "This is a swallow, not a full meal. Add it from the Admin dashboard, under Swallows, or turn it down.";
const NOT_ONE = "This is not one dish. You can turn it down.";
/** Results that should probably not go on the menu, and why. The administrator still decides. */
export const DISH_NOTES: Record<string, string> = {
  "afrofoodtv com": "This is a website, not a dish. You can turn it down.", "african rosewood plant": FOOD, "african breadfruit": LIKE("Ukwa (Breadfruit Porridge)"), "abakaliki rice": FOOD,
  "cooking banana": FOOD, "cowskin as food": FOOD, "garri": FOOD, "iru": FOOD, "ogiri": FOOD, "uzazi": FOOD,
  "dog meat consumption in nigeria": "This is an article, not a dish. You can turn it down.", "edo traditional food": NOT_ONE, "small chops": NOT_ONE, "pottage": NOT_ONE, "peppersoup": NOT_ONE, "draw": NOT_ONE,
  "edo black": LIKE("Pounded Yam + Black Soup (Omoebe)"), "egusi sauce": LIKE("Pounded Yam + Egusi Soup"), "ekpang nkwukwo": LIKE("Ekpang Nkukwo"), "ewa aganyin": LIKE("Beans + Fried Plantain (Ewa Aganyin style)"),
  "fura da nono millet and milk": LIKE("Millet Porridge (Fura da Nono style)"), "kekefia": LIKE("Kekefiyai (Plantain & Fish Porridge)"), "koose": LIKE("Akara (Crispy Bean Fritters)"), "moin moin": LIKE("Moi Moi (Steamed Bean Pudding)"),
  "ukazi": LIKE("Pounded Yam + Ofe Okazi"), "peanut": LIKE("Pounded Yam + Omisagwe (Groundnut Soup)"), "echicha": "This looks the same as Achicha Ede, also in this list. Keep only one.",
  "tuwon shinkafa": SWALLOW, "tuwon masara": SWALLOW, "tuwon dawa": SWALLOW, "kokonte": SWALLOW, "potato fufu": SWALLOW,
  "thieboudienne": "This is mainly a Senegalese dish. Turn it down unless your households cook it.", "palaver sauce": "Recipes differ a lot from place to place, so nothing is filled in.",
};

const own = <T,>(from: Record<string, T>, name: string): T | null => (Object.hasOwn(from, dishKey(name)) ? from[dishKey(name)] : null);
export const detailsFor = (name: string): DishDetails | null => own(DISH_DETAILS, name);
export const noteFor = (name: string): string | null => own(DISH_NOTES, name);
