import { NextResponse } from "next/server";
import { avoidedFoods, avoidFrom, foundIn, inWords, type Avoid } from "@/lib/avoid";
import { db } from "@/lib/db";
import type { Preference } from "@/lib/types";
import { askGemini, decryptSecret, GEMINI_MODEL as MODEL } from "@/lib/server/gemini";
import { requireUser, sameOrigin } from "@/lib/server/session";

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

type Answer = { text: string | null; source: "own" | "shared" | "builtin"; ownKeyFailed: boolean };

/** The user's own key is tried first so the shared allowance is spared; the shared key is the fallback. */
async function answer(userId: string, prompt: string): Promise<Answer> {
  const d = await db();
  const row = await d.one<{ geminiKeyEnc: string | null }>("SELECT gemini_key_enc FROM users WHERE id = $1", [userId]);
  const own = row?.geminiKeyEnc ? decryptSecret(row.geminiKeyEnc) : null;
  let ownKeyFailed = false;
  if (own) {
    const text = await askGemini(prompt, own);
    if (text) return { text, source: "own", ownKeyFailed };
    ownKeyFailed = true;
  }
  const shared = process.env.GEMINI_API_KEY;
  if (shared) {
    const text = await askGemini(prompt, shared);
    if (text) return { text, source: "shared", ownKeyFailed };
  }
  return { text: null, source: "builtin", ownKeyFailed };
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "Request blocked." }, { status: 403 });
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const body = await req.json().catch(() => ({}));
  const kind = typeof body.kind === "string" ? body.kind : "RECIPE";

  if (kind === "STATUS") {
    if (user.role !== "admin") return NextResponse.json({ ok: false, error: "Administrator access is required." }, { status: 403 });
    if (!process.env.GEMINI_API_KEY) return NextResponse.json({ ok: true, configured: false, connected: false, model: MODEL });
    const started = Date.now();
    const text = await askGemini("Say: Nigerian Smart Meal Planner Gemini Connection Successful", process.env.GEMINI_API_KEY);
    return NextResponse.json({ ok: true, configured: true, connected: !!text, latencyMs: Date.now() - started, model: MODEL });
  }

  const prefs = await (await db()).q<Preference>("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [user.id]);
  const avoid = avoidFrom(prefs), never = neverEaten(prefs);
  const rule = never.length ? `\nThis household never eats these foods, and some may be allergies: ${never.join(", ")}. Never suggest or include them, or anything made from them.` : "";

  if (kind === "PANTRY") {
    const items = Array.isArray(body.items) ? body.items.filter((x: unknown): x is string => typeof x === "string").slice(0, 80).map((s: string) => s.slice(0, 80)) : [];
    const heritage = typeof body.heritage === "string" ? body.heritage.slice(0, 120) : "Nigerian";
    if (!items.length) return NextResponse.json({ ok: false, error: "Add some foodstuff to your kitchen first." }, { status: 400 });
    const prompt = `You are an acclaimed Nigerian Master Chef and Culinary Consultant.\nThe user has the following foodstuff and ingredients at home right now:\n${items.join(", ")}\nHousehold Heritage / Preference: ${heritage} Nigerian Cuisine.\nPlease suggest 2 to 3 delicious, authentic Nigerian meal combinations they can prepare right now using strictly (or mostly) what they have.\nFor each meal:\n1. Meal Name & Dish Type (e.g. Breakfast, Quick Lunch, or Sunday Dinner)\n2. Ingredients utilized from their kitchen\n3. Any optional small garnish or addition\n4. Quick, clear preparation steps (3-4 bullet points)\n5. A chef's local tip for authentic aroma and flavor.\nKeep the tone warm, welcoming (like a passionate Nigerian culinary elder or chef), practical, and concise.`;
    const a = await answer(user.id, prompt + rule);
    // An idea that still names one of those foods is not shown; the built-in ideas are used instead.
    const live = !!a.text && !foundIn(avoid, a.text).length;
    return NextResponse.json({ ok: true, text: live ? a.text : withoutAvoided(offlinePantry(items, heritage, avoid), avoid), live, source: a.source, ownKeyFailed: a.ownKeyFailed });
  }

  const meal = typeof body.meal === "string" ? body.meal.trim().slice(0, 160) : "";
  if (!meal) return NextResponse.json({ ok: false, error: "Choose a meal first." }, { status: 400 });
  const prompt =
    kind === "SUBSTITUTION" ? `As a Nigerian culinary expert, provide 2-3 healthy and authentic ingredient substitution suggestions for the Nigerian dish '${meal}'. Keep it concise and practical.` :
    kind === "TIPS" ? `Provide 3 authentic chef tips for perfecting the taste, aroma, and presentation of Nigerian '${meal}'.` :
    `Provide a traditional, step-by-step authentic Nigerian recipe for preparing '${meal}', including prep time, key ingredients, and cooking steps. Keep the tone warm and informative.`;
  const a = await answer(user.id, prompt + rule);
  // A dish may hold one of those foods because the person asked about it by name, so the answer says so plainly.
  const found = foundIn(avoid, meal, a.text);
  const warning = found.length ? `Take care: this mentions ${inWords(found)}, which your household never eats.\n\n` : "";
  return NextResponse.json({ ok: true, text: a.text ? warning + a.text : warning + withoutAvoided(offlineAdvice(meal, kind), avoid), live: !!a.text, source: a.source, ownKeyFailed: a.ownKeyFailed });
}
