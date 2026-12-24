import { NextResponse } from "next/server";
import { avoidedFoods, avoidFrom, foundIn, inWords, type Avoid } from "@/lib/avoid";
import { db } from "@/lib/db";
import type { Preference } from "@/lib/types";
import { chefDish, DISH_KINDS, type DishKind } from "@/lib/chef";
import { CUISINES } from "@/lib/data/seed";
import { chefLimits, claimQuestion, claimShared } from "@/lib/server/chef-limit";
import { askGemini, decryptSecret, GEMINI_MODEL as MODEL } from "@/lib/server/gemini";
import { tooMany } from "@/lib/server/limits";
import { requireUser, sameOrigin } from "@/lib/server/session";
import { loadCatalog } from "@/lib/server/state";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Takes out lines that name a food the household never eats, and numbers the rest again. */
function withoutAvoided(text: string, avoid: Avoid): string {
  let n = 0;
  return text.split("\n").filter((l) => !foundIn(avoid, l).length).map((l) => l.replace(/^\d+\. /, () => `${++n}. `)).join("\n");
}
/** The foods to leave out: ones the household typed, and proteins set to "Never". */
const neverEaten = (prefs: Preference[]) => [...avoidedFoods(prefs), ...prefs.filter((p) => p.category === "PROTEIN" && p.level === "NEVER").map((p) => p.itemName)];

function offlineAdvice(meal: string, kind: string): string {
  if (kind === "SUBSTITUTION") return `Traditional substitution advice for ${meal}:\n1. If fresh scotch bonnet (Ata Rodo) is unavailable, use cameroon pepper or coarse dried chili flakes.\n2. Instead of beef or goat meat, try pan-seared croaker, smoked catfish, or boiled eggs.\n3. For reduced sodium, flavor with blended crayfish, iru (locust beans), and fragrant onions.`;
  if (kind === "TIPS") return `Chef's secrets for ${meal}:\n1. Always allow your aromatics (fresh onions, locust beans, and crayfish) to sauté gently in warm palm oil or vegetable oil to unlock deep savory flavor.\n2. Balance heat with sweet ripe tomatoes and sweet tatase bell peppers.\n3. Cook swallow and soups gently; allow residual heat to steam the dish for optimal texture.`;
  return `Authentic Nigerian preparation guide for ${meal}:\n1. Prep: Wash all fresh peppers, meats, or grains thoroughly. Soak dry fish in warm salted water.\n2. Season: Marinate proteins with thyme, curry powder, garlic, chopped onions, and seasoning cubes.\n3. Cook: Simmer gently until tender and infused with traditional Nigerian spices.\n4. Serve: Best enjoyed hot, accompanied by your favorite natural chilled drink like Zobo or Kunu.`;
}

function offlinePantry(items: string[], heritage: string, avoid: Avoid): string {
  const has = (w: string) => items.some((i) => i.toLowerCase().includes(w));
  const ideas: string[] = [];
  if (has("rice")) ideas.push("Jollof or Native Rice — fry a pepper and tomato base in oil, add stock, then steam the rice until smoky.");
  if (has("yam")) ideas.push("Boiled Yam with Egg or Garden Egg Sauce — boil yam rounds for 20 minutes and serve with a quick onion-and-pepper sauce.");
  if (has("bean")) ideas.push("Stewed Beans with Fried Plantain — cook beans until soft, then finish with palm oil, onions and crayfish.");
  if (has("garri") || has("egusi")) ideas.push("Eba with Egusi Soup — fry egusi paste in palm oil, add stock and greens, and turn garri in hot water.");
  if (has("plantain")) ideas.push("Dodo and Eggs — fry ripe plantain slices and serve with a peppered egg scramble.");
  const safe = ideas.filter((x) => !foundIn(avoid, x).length);
  if (!safe.length) safe.push("Pepper Soup or a simple stew — simmer your protein with onions, pepper and seasoning, and serve with any staple you have.");
  return `Ideas from your kitchen (${heritage} heritage):\n\n${safe.slice(0, 3).map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\nChef's tip: sauté onions, crayfish and iru gently first. That base carries the aroma of most Nigerian dishes.`;
}

const BRIEF = " Use at most 400 words.";
const refuse = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

type Answer = { text: string | null; source: "own" | "shared" | "builtin"; ownKeyFailed: boolean; notice: string | null };

/**
 * The user's own key is tried first so the shared allowance is spared; the shared key is the fallback.
 * Every question is counted before Google is called. Over a limit, Google is not called and `notice` says why.
 */
async function answer(userId: string, prompt: string): Promise<Answer> {
  const d = await db();
  const row = await d.one<{ geminiKeyEnc: string | null }>("SELECT gemini_key_enc FROM users WHERE id = $1", [userId]);
  const own = row?.geminiKeyEnc ? decryptSecret(row.geminiKeyEnc) : null;
  const shared = process.env.GEMINI_API_KEY;
  const builtin = (notice: string | null, ownKeyFailed = false): Answer => ({ text: null, source: "builtin", ownKeyFailed, notice });
  if (!own && !shared) return builtin(null);

  const { perMinute, perDay } = chefLimits();
  const question = await claimQuestion(userId);
  if (question === "minute") return builtin(`The chef can take ${perMinute} questions a minute. Here is our own advice for now. Please ask again in a minute.`);
  if (question === "day") return builtin(`You have used your ${perDay} chef questions for the last 24 hours. Here is our own advice for now. Please ask again later.`);

  if (own) {
    const text = await askGemini(prompt, own);
    if (text) return { text, source: "own", ownKeyFailed: false, notice: null };
  }
  if (shared) {
    if ((await claimShared()) !== "ok") return builtin("The chef has answered as many questions as it can today. Here is our own advice for now. Please ask again later.", !!own);
    const text = await askGemini(prompt, shared);
    if (text) return { text, source: "shared", ownKeyFailed: !!own, notice: null };
  }
  return builtin(null, !!own);
}

/** The user's own saved kitchen and cuisine, never text sent with the request. */
async function kitchen(userId: string): Promise<{ items: string[]; heritage: string }> {
  const d = await db();
  const [rows, home] = await Promise.all([
    d.q<{ name: string }>("SELECT name FROM pantry_items WHERE user_id = $1 AND is_available ORDER BY category, name LIMIT 80", [userId]),
    d.one<{ primaryCuisine: string; secondaryCuisine: string }>("SELECT primary_cuisine, secondary_cuisine FROM households WHERE user_id = $1", [userId]),
  ]);
  const heritage = home?.primaryCuisine === "Mixed Nigerian" ? home.secondaryCuisine : home?.primaryCuisine;
  const known = (heritage ?? "").split(",").map((x) => x.trim()).filter((x) => CUISINES.includes(x));
  return {
    items: rows.map((r) => r.name.replace(/[^\p{L}\p{M}\p{N} ()/&,'-]+/gu, " ").trim().slice(0, 40)).filter(Boolean),
    heritage: known.join(", ") || "Nigerian",
  };
}

const reply = (a: Answer, builtIn: () => string) =>
  NextResponse.json({ ok: true, text: a.text ?? builtIn(), live: !!a.text, source: a.source, ownKeyFailed: a.ownKeyFailed, notice: a.notice });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return refuse("Request blocked.", 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const busy = await tooMany(user.id, "read");
  if (busy) return busy;
  const body = (await req.json().catch(() => null)) ?? {};
  const kind: unknown = body.kind;

  if (kind === "STATUS") {
    if (user.role !== "admin") return refuse("Administrator access is required.", 403);
    if (!process.env.GEMINI_API_KEY) return NextResponse.json({ ok: true, configured: false, connected: false, model: MODEL });
    if ((await claimQuestion(user.id)) !== "ok" || (await claimShared()) !== "ok") return refuse("The chef has reached its question limit, so the test was not sent. Please try again later.", 429);
    const started = Date.now();
    const text = await askGemini("Say: Nigerian Smart Meal Planner Gemini Connection Successful", process.env.GEMINI_API_KEY);
    return NextResponse.json({ ok: true, configured: true, connected: !!text, latencyMs: Date.now() - started, model: MODEL });
  }

  const prefs = await (await db()).q<Preference>("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [user.id]);
  const avoid = avoidFrom(prefs), never = neverEaten(prefs);
  const rule = never.length ? `\nThis household never eats these foods, and some may be allergies: ${never.join(", ")}. Never suggest or include them, or anything made from them.` : "";

  if (kind === "PANTRY") {
    const { items, heritage } = await kitchen(user.id);
    if (!items.length) return refuse("Add some foodstuff to your kitchen first.", 400);
    const prompt = `You are an acclaimed Nigerian Master Chef and Culinary Consultant.\nThe user has the following foodstuff and ingredients at home right now:\n${items.join(", ")}\nHousehold Heritage / Preference: ${heritage} Nigerian Cuisine.\nPlease suggest 2 to 3 delicious, authentic Nigerian meal combinations they can prepare right now using strictly (or mostly) what they have.\nFor each meal:\n1. Meal Name & Dish Type (e.g. Breakfast, Quick Lunch, or Sunday Dinner)\n2. Ingredients utilized from their kitchen\n3. Any optional small garnish or addition\n4. Quick, clear preparation steps (3-4 bullet points)\n5. A chef's local tip for authentic aroma and flavor.\nKeep the tone warm, welcoming (like a passionate Nigerian culinary elder or chef), practical, and concise.${BRIEF}`;
    const a = await answer(user.id, prompt + rule);
    // An idea that still names one of those foods is not shown; the built-in ideas are used instead.
    if (a.text && foundIn(avoid, a.text).length) a.text = null;
    return reply(a, () => withoutAvoided(offlinePantry(items, heritage, avoid), avoid));
  }

  if (!DISH_KINDS.includes(kind as DishKind)) return refuse("The chef cannot answer that kind of question.", 400);
  const meal = typeof body.meal === "string" && body.meal.length <= 160 ? chefDish(body.meal, await loadCatalog(await db())) : null;
  if (!meal) return refuse("The chef only answers questions about dishes in our food list.", 400);
  const prompt = (
    kind === "SUBSTITUTION" ? `As a Nigerian culinary expert, provide 2-3 healthy and authentic ingredient substitution suggestions for the Nigerian dish '${meal}'. Keep it concise and practical.` :
    kind === "TIPS" ? `Provide 3 authentic chef tips for perfecting the taste, aroma, and presentation of Nigerian '${meal}'.` :
    `Provide a traditional, step-by-step authentic Nigerian recipe for preparing '${meal}', including prep time, key ingredients, and cooking steps. Keep the tone warm and informative.`) + BRIEF;
  const a = await answer(user.id, prompt + rule);
  // A dish may hold one of those foods because the person asked about it by name, so the answer says so plainly.
  const found = foundIn(avoid, meal, a.text);
  const warning = found.length ? `Take care: this mentions ${inWords(found)}, which your household never eats.\n\n` : "";
  if (a.text) a.text = warning + a.text;
  return reply(a, () => warning + withoutAvoided(offlineAdvice(meal, kind as DishKind), avoid));
}
