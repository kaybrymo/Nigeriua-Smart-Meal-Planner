// Foods a household never eats, and the one check that keeps them out of plans, swaps, drinks and suggestions.
//
// The foods are kept as preferences: category "FOOD", level "NEVER". A protein, soup, swallow, drink or meal marked
// "Never" counts too. A dish is checked by its name, its ingredients, the soup and swallow it comes with, and the
// description and recipe the app shows for it, because a food is often only named in one of them (crayfish inside a soup).
// When a dish cannot be checked, it is treated as not allowed.
import { GENERAL_METHOD, getPreparationGuide, type FoodHarmonyResult } from "./engine/harmonizer";
import type { Catalog, Drink, Meal, MealSlot, Preference } from "./types";

type Rule = { label: string; test: (plain: string) => boolean };
export type Facts = Pick<Catalog, "soups" | "swallows">;
export type Avoid = { rules: Rule[]; never: Record<string, string[]>; active: boolean; /** Answers already worked out, by soup list and name. */ known: WeakMap<object, Map<string, string[]>> };

/** Lower case, no accents, only words and commas. */
const plain = (s: string) => ` ${s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9,]+/g, " ").replace(/,/g, " , ").trim()} `;

/** `not` is taken out before looking, so "garden egg" is not an egg and "soya milk" is not milk. */
const rule = (label: string, yes: string, not?: string): Rule => {
  const y = new RegExp(`\\b(?:${yes})\\b`), n = not ? new RegExp(`\\b(?:${not})\\b`, "g") : null;
  return { label, test: (t) => y.test(n ? t.replace(n, " ") : t) };
};

type Group = { label: string; hint: string; also: string[]; rule: Rule };
const group = (label: string, hint: string, also: string[], yes: string, not?: string): Group => ({ label, hint, also, rule: rule(label, yes, not) });

/** The choices offered as buttons: common allergens first, then meats. */
export const FOOD_GROUPS: Group[] = [
  group("Groundnut", "Peanuts, suya spice, kuli-kuli, groundnut oil", ["groundnuts", "ground nut", "peanut", "peanuts", "gyada", "epa"],
    "ground ?nuts?|peanuts?|kuli ?kuli|kulikuli|yaji|suya|kilishi|gyada|geda|taushe|epa|ose oji|okwuose|nut butter|mixed nuts|bambara|okpa|akpukpa|omisagwe"),
  group("Fish", "Fresh, smoked and dried fish, stockfish", ["fishes"],
    "\\w*fish(?:es)?|fisherman\\w*|titus|mackerel|tilapia|croaker|panla|okporoko|mangala|sardines?|tuna|salmon|bonga|shawa|kote|herrings?|hake|cod|anchov\\w+|point kill|sea ?food", "cray ?fish|shell ?fish"),
  group("Crayfish and shellfish", "Crayfish, prawns, crab, periwinkle, snail", ["crayfish", "cray fish", "shellfish", "shell fish", "shrimp", "shrimps"],
    "cray ?fish|shell ?fish|shrimps?|prawns?|crabs?|lobsters?|periwinkles?|ngolo|oysters?|clams?|mussels?|snails?|igbin|squid|calamari|oporo|sea ?food"),
  group("Egg", "Boiled, fried or inside the dish", ["eggs"], "eggs?|omelett?es?|mayonnaise", "garden eggs?|egg ?plants?"),
  group("Milk", "Milk, butter, yoghurt, nono, cheese", ["dairy", "lactose"],
    "\\w*milk|butter|yogh?urts?|cheese|wara|nono|ghee|cream|custard|dairy|whey|man shanu|milo|bournvita|ovaltine", "(?:soya?|soya? ?bean|coconut|tiger ?nut|almond|oat) milk(?: wara)?|(?:peanut|ground ?nut|nut|shea) butter|butter beans?"),
  group("Wheat", "Bread, semovita, pancakes, noodles, pasta", ["gluten", "flour"],
    "wheat|bread|toast|semovita|semolina|semo|noodles?|indomie|spaghetti|pasta|macaroni|couscous|pancakes?|cakes?|chin ?chin|puff ?puff|buns?|biscuits?|pies?|pastry|doughnuts?|alkubus|gurasa|rolls?|shawarma|sandwich(?:es)?|crackers?|gluten|flour",
    "(?:yam|corn|maize|cassava|plantain|rice|beans?|millet|okpa|nut|guinea corn|sorghum|oat|cocoyam|potato|acha) flour|(?:bean|rice|yam|fish|corn|maize) cakes?|bread ?fruit"),
  group("Soya", "Soya beans, soya milk, tofu, awara", ["soy", "soybean", "soybeans", "soya bean", "soya beans", "soy beans"], "soy|soya\\w*|soy ?beans?|tofu|awara|beske|golden morn"),
  group("Beef", "Cow meat, shaki, ponmo, liver, assorted meat", ["cow", "cow meat"],
    "beef|cows?|oxtail|shaki|saki|tripe|k?pomo|ponmo|assorted|liver|kidneys?|intestines?|offals?|roundabout|abodi|nkwobi|bokoto|kilishi|suya|steaks?|veal|meats?", "suya (?:spice|pepper)|(?:goat|ram|bush|pork|chicken|turkey|crab|snail|coconut) meats?"),
  group("Pork", "Pig meat, bacon, ham, sausage", ["pig"], "pork|pigs?|bacon|hams?|sausages?|hot ?dogs?|lard|trotters?|gelatine?"),
  group("Goat", "Goat meat, asun, isi ewu", ["goat meat"], "goats?|asun|isi ewu|ogufe|meats?", "(?:cow|ram|bush|pork|chicken|turkey|crab|snail|coconut|assorted) meats?"),
];

/** Other foods people name in several ways. The first list is what they may type; the second is what to look for. */
const OTHER_NAMES: [string[], string][] = [
  [["beans", "bean", "ewa"], "beans?|bean\\w*|moi ?moi|moin ?moin|akara|kosai|ewa|ekuru|gbegiri|adalu|dan wake|kuese|pigeon peas?|fio fio"],
  [["okra", "okro", "ila"], "okra|okro|ila"],
  [["plantain", "plantains", "dodo", "boli"], "plantains?|dodo|boli|kekefiyai"],
  [["yam", "yams"], "yams?|iyan|amala|elubo|asaro|dundun|ikokore|ukodo|ji mmiri oku"],
  [["cassava", "garri", "gari", "eba", "fufu", "akpu"], "cassava|garri|gari|eba|fufu|akpu|abacha|starch|usi|tapioca"],
  [["maize", "corn"], "maize|corn|sweet ?corn|corn ?(?:flour|starch)|ogi|pap|akamu|masara|agidi|eko|gwate|custard|golden morn"],
  [["rice"], "rice|shinkafa|masa|waina|ofada"],
  [["millet"], "millet|fura|kunu|kunun"],
  [["sesame", "sesame seed", "sesame seeds", "beniseed", "beniseeds", "benniseed", "ridi"], "sesame|benn?iseeds?|ridi|eka|nyam kpee"],
  [["egusi", "melon", "melon seed", "melon seeds"], "egusi|melon seeds?"],
  [["iru", "locust bean", "locust beans", "dawadawa", "ogiri"], "iru|locust beans?|dawadawa|ogiri"],
  [["palm oil", "red oil"], "palm oil|red oil|palm (?:fruit|nut)\\w*|banga|akwu"],
  [["pepper", "peppers", "chilli", "chili"], "peppers?|rodo|tatas\\w*|shombo|chill?i(?:es|s)?|scotch bonnets?|ayamase"],
  [["tomato", "tomatoes"], "tomato(?:es)?"],
  [["bitterleaf", "bitter leaf", "onugbu"], "bitter ?lea(?:f|ves)|onugbu"],
  [["coconut", "coconuts"], "coconuts?"],
  [["honey", "sugar"], "honey|sugar"],
  [["pumpkin", "kabewa"], "pumpkins?|kabewa|taushe"],
  [["catfish", "point and kill"], "catfish|point kill"],
  [["smoked catfish", "smoked fish"], "smoked (?:cat)?fish"],
  [["dry fish", "dried fish", "mangala"], "(?:dry|dried) (?:cat)?fish|mangala"],
  [["stockfish", "panla", "okporoko", "stockfish panla okporoko"], "stock ?fish|panla|okporoko"],
  [["titus", "mackerel", "titus mackerel"], "titus|mackerel"],
  [["croaker", "croaker fish"], "croaker"],
  [["prawn", "prawns"], "prawns?|shrimps?|oporo|sea ?food"],
  [["periwinkle", "periwinkles"], "periwinkles?|ngolo"],
  [["snail", "snails", "igbin", "snail igbin"], "snails?|igbin"],
  [["ponmo", "kpomo", "pomo", "cow skin", "ponmo cow skin"], "ponmo|k?pomo|cow skin"],
  [["shaki", "tripe", "shaki tripe"], "shaki|saki|tripe|assorted"],
  [["assorted", "assorted meat", "offal"], "assorted|offals?|intestines?|liver|shaki|tripe"],
  [["ram", "mutton", "lamb", "sheep", "ram mutton"], "rams?|mutton|lamb|sheep"],
  [["chicken", "fowl"], "chickens?|fowls?"],
  [["poultry"], "poultry|chickens?|fowls?|turkeys?|ducks?|guinea fowls?"],
  [["crab", "crabs"], "crabs?|sea ?food"],
  [["boiled fried egg"], "eggs?"],
];

/** Words that cover several of the choices above, with anything else they mean. */
const WIDE_NAMES: [string[], string[], string][] = [
  [["seafood", "sea food"], ["Fish", "Crayfish and shellfish"], "sea ?food"],
  [["nut", "nuts"], ["Groundnut"], "nuts?|cashews?|almonds?|walnuts?"],
  [["red meat"], ["Beef", "Pork", "Goat"], "rams?|mutton|lamb|sheep|bush ?meat"],
  [["meat", "all meat"], ["Beef", "Pork", "Goat"], "\\w*meats?|rams?|mutton|lamb|sheep|chickens?|turkeys?|ducks?|guinea fowls?"],
];

const key = (s: string) => plain(s).replace(/,/g, " ").replace(/\s+/g, " ").trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const groupsNamed = (k: string) => FOOD_GROUPS.filter((g) => key(g.label) === k || g.also.includes(k));

/** The words themselves, in one or many: "snail" finds "Snails". */
function literal(k: string): string {
  const words = k.split(" ");
  const last = words.pop()!;
  const one = last.length > 4 && last.endsWith("ies") ? last.slice(0, -3) : last.length > 4 && /(?:o|sh|ch|x|ss)es$/.test(last) ? last.slice(0, -2) : last.length > 3 && last.endsWith("s") && !last.endsWith("ss") ? last.slice(0, -1) : last;
  const start = words.length ? `${words.map(escape).join(" ")} ` : one.length >= 4 ? "\\w*" : "";
  return `${start}${escape(one)}(?:s|es|y|ies)?`;
}

function rulesFor(food: string, exact = false): Rule[] {
  const k = key(food);
  if (k.length < 2) return [];
  const named = exact ? [] : groupsNamed(k);
  const own = named.find((g) => key(g.label) === k);
  if (own) return [own.rule];
  const wide = exact ? undefined : WIDE_NAMES.find(([names]) => names.includes(k));
  if (wide) return [...FOOD_GROUPS.filter((g) => wide[1].includes(g.label)).map((g) => ({ ...g.rule, label: food })), rule(food, wide[2])];
  const known = OTHER_NAMES.filter(([names]) => names.includes(k)).map(([, yes]) => rule(food, yes));
  // "No crayfish please" still has to keep crayfish out.
  const inside = named.length || known.length ? [] : FOOD_GROUPS.filter((g) => g.rule.test(plain(food)) && [key(g.label), ...g.also].some((n) => n.length > 3 && ` ${k} `.includes(` ${n} `)));
  return [...named, ...inside].map((g) => ({ ...g.rule, label: food })).concat(known, rule(food, literal(k)));
}

// A preference list does not change once loaded, so its rules are worked out once.
const built = new WeakMap<object, Avoid>();
type Pref = Pick<Preference, "category" | "itemName" | "level">;
export function avoidFrom(preferences: Pref[]): Avoid {
  const seen = built.get(preferences);
  if (seen) return seen;
  const never = preferences.filter((p) => p.level === "NEVER");
  const names = (c: string) => never.filter((p) => p.category === c).map((p) => p.itemName);
  const out: Avoid = {
    rules: [...names("FOOD").flatMap((f) => rulesFor(f)), ...names("PROTEIN").flatMap((f) => rulesFor(f, true))],
    never: { MEAL: names("MEAL"), SOUP: names("SOUP"), SWALLOW: names("SWALLOW"), DRINK: names("DRINK") },
    active: never.length > 0,
    known: new WeakMap(),
  };
  built.set(preferences, out);
  return out;
}
export const avoidOf = (foods: string[]): Avoid => avoidFrom(foods.map((itemName) => ({ category: "FOOD", itemName, level: "NEVER" })));
export const avoidedFoods = (preferences: Pref[]): string[] => preferences.filter((p) => p.category === "FOOD" && p.level === "NEVER").map((p) => p.itemName);

const unique = (xs: string[]) => [...new Set(xs)];
/** Which avoided foods a piece of text names. */
export function foundIn(avoid: Avoid, ...texts: (string | null | undefined)[]): string[] {
  if (!avoid.rules.length) return [];
  const t = plain(texts.filter(Boolean).join(" , "));
  return unique(avoid.rules.filter((r) => r.test(t)).map((r) => r.label));
}

export const UNKNOWN = "ingredients we cannot check";
const same = (a: string, b: string) => key(a) === key(b);
const base = (name: string) => name.replace(/\(.*?\)/g, " ");
const names = (text: string, name: string) => ` ${key(text)} `.includes(` ${key(base(name))} `) || same(text, name);

/** The ingredients of the recipe the app shows for a dish. Empty when there is only the general cooking method. */
function recipeText(name: string): string {
  const g = getPreparationGuide(name, " ");
  return g.category === GENERAL_METHOD ? "" : g.ingredients.join(" , ");
}
const soupNamed = (name: string, f: Facts) => f.soups.find((s) => same(s.name, name)) ?? f.soups.find((s) => same(base(s.name), base(name)));
const swallowNamed = (name: string, f: Facts) => f.swallows.find((s) => same(s.name, name)) ?? f.swallows.find((s) => same(base(s.name), base(name)));

/** Checks a soup, side or dish known only by its name. */
export function namedConflicts(avoid: Avoid, name: string | null | undefined, f: Facts): string[] {
  if (!name || !avoid.active) return [];
  let answers = avoid.known.get(f.soups);
  if (!answers) avoid.known.set(f.soups, (answers = new Map()));
  let answer = answers.get(name);
  if (!answer) answers.set(name, (answer = checkName(avoid, name, f)));
  return answer;
}
function checkName(avoid: Avoid, name: string, f: Facts): string[] {
  const never = [...avoid.never.MEAL, ...avoid.never.SOUP, ...avoid.never.SWALLOW, ...avoid.never.DRINK].filter((n) => same(n, name) || same(base(n), base(name)));
  if (!avoid.rules.length) return never;
  const soup = soupNamed(name, f), swallow = swallowNamed(name, f), recipe = recipeText(name);
  const found = foundIn(avoid, name, soup?.ingredients, soup?.description, swallow?.baseIngredient, recipe);
  const known = !!(soup?.ingredients.trim() || swallow || recipe);
  return unique([...never, ...found, ...(found.length || known ? [] : [UNKNOWN])]);
}

type MealFacts = Pick<Meal, "name" | "ingredients" | "defaultSoup" | "defaultSwallow"> & { description?: string };
const mealTexts = new WeakMap<object, { facts: Facts; text: string; known: boolean }>();
function mealText(m: MealFacts, f: Facts) {
  const hit = mealTexts.get(m);
  if (hit && hit.facts.soups === f.soups && hit.facts.swallows === f.swallows) return hit;
  const soup = m.defaultSoup ? soupNamed(m.defaultSoup, f) : undefined;
  const swallow = m.defaultSwallow ? swallowNamed(m.defaultSwallow, f) : undefined;
  const recipe = recipeText(m.name), soupRecipe = m.defaultSoup ? recipeText(m.defaultSoup) : "";
  const text = plain([m.name, m.ingredients, m.description, m.defaultSoup, soup?.ingredients, soup?.description, soupRecipe, m.defaultSwallow, swallow?.baseIngredient, recipe].filter(Boolean).join(" , "));
  const known = !!(m.ingredients.trim() || recipe) && (!m.defaultSoup || !!soup?.ingredients.trim() || !!soupRecipe);
  const out = { facts: f, text, known };
  mealTexts.set(m, out);
  return out;
}

/** Why a household cannot have this dish. Its usual protein is left out, because that can be changed. Empty means it can. */
export function mealConflicts(avoid: Avoid, m: MealFacts, f: Facts): string[] {
  if (!avoid.active) return [];
  const never = [
    ...avoid.never.MEAL.filter((n) => same(n, m.name)),
    ...avoid.never.SOUP.filter((n) => names(m.name, n) || (m.defaultSoup && same(m.defaultSoup, n))),
    ...avoid.never.SWALLOW.filter((n) => names(m.name, n) || (m.defaultSwallow && same(m.defaultSwallow, n))),
  ];
  if (!avoid.rules.length) return never;
  const { text, known } = mealText(m, f);
  const found = avoid.rules.filter((r) => r.test(text)).map((r) => r.label);
  return unique([...never, ...found, ...(found.length || known ? [] : [UNKNOWN])]);
}

export function drinkConflicts(avoid: Avoid, d: Pick<Drink, "name" | "ingredients">): string[] {
  if (!avoid.active) return [];
  const never = avoid.never.DRINK.filter((n) => same(n, d.name) || same(base(n), base(d.name)));
  if (!avoid.rules.length) return never;
  const recipe = recipeText(d.name);
  const found = foundIn(avoid, d.name, d.ingredients, recipe);
  return unique([...never, ...found, ...(found.length || d.ingredients.trim() || recipe ? [] : [UNKNOWN])]);
}

type SlotFacts = Pick<MealSlot, "mealPeriod" | "mealName" | "proteinName" | "soupName" | "swallowName" | "drinkName">;
/** Why a planned meal or drink breaks the household's choices, whatever put it there. Empty means it is fine. */
export function slotConflicts(avoid: Avoid, s: SlotFacts, cat: Pick<Catalog, "meals" | "soups" | "swallows" | "drinks">): string[] {
  if (!avoid.active) return [];
  if (s.mealPeriod === "DRINK") {
    const name = s.drinkName ?? s.mealName;
    return drinkConflicts(avoid, cat.drinks.find((d) => same(d.name, name)) ?? { name, ingredients: "" });
  }
  const meal = cat.meals.find((m) => same(m.name, s.mealName));
  return unique([
    ...(meal ? mealConflicts(avoid, meal, cat) : namedConflicts(avoid, s.mealName, cat)),
    ...foundIn(avoid, s.proteinName),
    ...namedConflicts(avoid, s.soupName, cat), ...namedConflicts(avoid, s.swallowName, cat),
  ]);
}

/** Food pairings with everything the household never eats taken out. */
export function safeHarmony(avoid: Avoid, h: FoodHarmonyResult, cat: Pick<Catalog, "soups" | "swallows" | "drinks">) {
  if (!avoid.active) return h as Omit<FoodHarmonyResult, "selectedDrink" | "selectedProtein"> & { selectedDrink: string | null; selectedProtein: string | null };
  const soups = h.recommendedSoups.filter((x) => !namedConflicts(avoid, x, cat).length);
  const drinks = h.recommendedDrinks.filter((x) => !drinkConflicts(avoid, cat.drinks.find((d) => same(d.name, x)) ?? { name: x, ingredients: "" }).length);
  const proteins = h.recommendedProteins.filter((x) => !foundIn(avoid, x).length);
  const best = (list: string[], x: string | null) => (x && list.includes(x) ? x : list[0] ?? null);
  return {
    ...h, recommendedSoups: soups, recommendedDrinks: drinks, recommendedProteins: proteins,
    selectedSoup: best(soups, h.selectedSoup), selectedDrink: best(drinks, h.selectedDrink), selectedProtein: best(proteins, h.selectedProtein),
    culinaryExplanation: foundIn(avoid, h.culinaryExplanation).length ? "" : h.culinaryExplanation,
  };
}

/** Tidies a list of foods: known names become the button they belong to, and repeats go. */
export function cleanFoods(foods: string[]): string[] {
  const out: string[] = [];
  for (const raw of foods.flatMap((f) => f.split(/[,;\n]/))) {
    const food = raw.trim().replace(/\s+/g, " ").slice(0, 60);
    const k = key(food);
    if (k.length < 2) continue;
    const named = groupsNamed(k);
    const labels = named.length ? named.map((g) => g.label) : [food[0].toUpperCase() + food.slice(1)];
    for (const l of labels) if (!out.some((x) => same(x, l))) out.push(l);
  }
  return out.slice(0, 40);
}

export const ALLERGY_NOTE = "If anyone has an allergy, always check the ingredients and labels yourself. We go by the names of foods, so we can miss something in seasoning cubes, cooking oil, stock or shop-bought food.";

/** "fish", "fish and milk" or "fish, milk and egg", for messages. */
export function inWords(foods: string[]): string {
  const f = foods.map((x) => (x === UNKNOWN ? x : x.toLowerCase()));
  return f.length < 2 ? f[0] ?? "" : `${f.slice(0, -1).join(", ")} and ${f[f.length - 1]}`;
}
