import { NextResponse } from "next/server";
import { requireUser, sameOrigin } from "@/lib/server/session";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

function offlineAdvice(meal: string, kind: string): string {
  if (kind === "SUBSTITUTION") return `Traditional substitution advice for ${meal}:\n1. If fresh scotch bonnet (Ata Rodo) is unavailable, use cameroon pepper or coarse dried chili flakes.\n2. Instead of beef or goat meat, try pan-seared croaker, smoked catfish, or boiled eggs.\n3. For reduced sodium, flavor with blended crayfish, iru (locust beans), and fragrant onions.`;
  if (kind === "TIPS") return `Chef's secrets for ${meal}:\n1. Always allow your aromatics (fresh onions, locust beans, and crayfish) to sauté gently in warm palm oil or vegetable oil to unlock deep savory flavor.\n2. Balance heat with sweet ripe tomatoes and sweet tatase bell peppers.\n3. Cook swallow and soups gently; allow residual heat to steam the dish for optimal texture.`;
  return `Authentic Nigerian preparation guide for ${meal}:\n1. Prep: Wash all fresh peppers, meats, or grains thoroughly. Soak dry fish in warm salted water.\n2. Season: Marinate proteins with thyme, curry powder, garlic, chopped onions, and seasoning cubes.\n3. Cook: Simmer gently until tender and infused with traditional Nigerian spices.\n4. Serve: Best enjoyed hot, accompanied by your favorite natural chilled drink like Zobo or Kunu.`;
}

function offlinePantry(items: string[], heritage: string): string {
  const has = (w: string) => items.some((i) => i.toLowerCase().includes(w));
  const ideas: string[] = [];
  if (has("rice")) ideas.push("Jollof or Native Rice — fry a pepper and tomato base in oil, add stock, then steam the rice until smoky.");
  if (has("yam")) ideas.push("Boiled Yam with Egg or Garden Egg Sauce — boil yam rounds for 20 minutes and serve with a quick onion-and-pepper sauce.");
  if (has("bean")) ideas.push("Stewed Beans with Fried Plantain — cook beans until soft, then finish with palm oil, onions and crayfish.");
  if (has("garri") || has("egusi")) ideas.push("Eba with Egusi Soup — fry egusi paste in palm oil, add stock and greens, and turn garri in hot water.");
  if (has("plantain")) ideas.push("Dodo and Eggs — fry ripe plantain slices and serve with a peppered egg scramble.");
  if (!ideas.length) ideas.push("Pepper Soup or a simple stew — simmer your protein with onions, pepper and seasoning, and serve with any staple you have.");
  return `Ideas from your kitchen (${heritage} heritage):\n\n${ideas.slice(0, 3).map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\nChef's tip: sauté onions, crayfish and iru gently first. That base carries the aroma of most Nigerian dishes.`;
}

async function gemini(prompt: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      signal: AbortSignal.timeout(45_000),
    });
    if (!res.ok) {
      console.warn("Gemini returned", res.status);
      return null;
    }
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === "string" && text.trim() ? text : null;
  } catch (e) {
    console.warn("Gemini request failed", e);
    return null;
  }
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
    const text = await gemini("Say: Nigerian Smart Meal Planner Gemini Connection Successful");
    return NextResponse.json({ ok: true, configured: true, connected: !!text, latencyMs: Date.now() - started, model: MODEL });
  }

  if (kind === "PANTRY") {
    const items = Array.isArray(body.items) ? body.items.filter((x: unknown): x is string => typeof x === "string").slice(0, 80).map((s: string) => s.slice(0, 80)) : [];
    const heritage = typeof body.heritage === "string" ? body.heritage.slice(0, 120) : "Nigerian";
    if (!items.length) return NextResponse.json({ ok: false, error: "Add some foodstuff to your kitchen first." }, { status: 400 });
    const prompt = `You are an acclaimed Nigerian Master Chef and Culinary Consultant.\nThe user has the following foodstuff and ingredients at home right now:\n${items.join(", ")}\nHousehold Heritage / Preference: ${heritage} Nigerian Cuisine.\nPlease suggest 2 to 3 delicious, authentic Nigerian meal combinations they can prepare right now using strictly (or mostly) what they have.\nFor each meal:\n1. Meal Name & Dish Type (e.g. Breakfast, Quick Lunch, or Sunday Dinner)\n2. Ingredients utilized from their kitchen\n3. Any optional small garnish or addition\n4. Quick, clear preparation steps (3-4 bullet points)\n5. A chef's local tip for authentic aroma and flavor.\nKeep the tone warm, welcoming (like a passionate Nigerian culinary elder or chef), practical, and concise.`;
    const text = await gemini(prompt);
    return NextResponse.json({ ok: true, text: text ?? offlinePantry(items, heritage), live: !!text });
  }

  const meal = typeof body.meal === "string" ? body.meal.trim().slice(0, 160) : "";
  if (!meal) return NextResponse.json({ ok: false, error: "Choose a meal first." }, { status: 400 });
  const prompt =
    kind === "SUBSTITUTION" ? `As a Nigerian culinary expert, provide 2-3 healthy and authentic ingredient substitution suggestions for the Nigerian dish '${meal}'. Keep it concise and practical.` :
    kind === "TIPS" ? `Provide 3 authentic chef tips for perfecting the taste, aroma, and presentation of Nigerian '${meal}'.` :
    `Provide a traditional, step-by-step authentic Nigerian recipe for preparing '${meal}', including prep time, key ingredients, and cooking steps. Keep the tone warm and informative.`;
  const text = await gemini(prompt);
  return NextResponse.json({ ok: true, text: text ?? offlineAdvice(meal, kind), live: !!text });
}
