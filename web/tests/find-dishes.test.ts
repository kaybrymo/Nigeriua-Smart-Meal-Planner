// The online dish search, with Wikipedia and Wikidata replaced by a stand-in, against a real Postgres.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, beforeEach, test } from "node:test";
import type { SessionUser } from "../lib/types";

const url = process.env.TEST_DATABASE_URL ?? "";
if (!url) throw new Error("Set TEST_DATABASE_URL to a Postgres on this computer (see README.md).");
if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("The tests only run against a database on this computer.");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "only-for-tests-only-for-tests-only-for-tests" });

const { runAction } = await import("../lib/server/actions");
const { loadCatalog, loadState, readCatalog } = await import("../lib/server/state");
const { db } = await import("../lib/db");
const { dishKey, isDish, readIngredients } = await import("../lib/found-dishes");
const { generateWeekPlan } = await import("../lib/engine/recommendation");
const { avoidOf, mealConflicts } = await import("../lib/avoid");

const tag = `Zz${randomUUID().slice(0, 6)}`; // so these dishes cannot clash with real ones
const [SOUP, SNACK, OTHER] = [`${tag} Leaf Soup`, `${tag} Bites`, `${tag} Pottage`];
const ids: string[] = [];
async function person(role: "admin" | "user"): Promise<SessionUser> {
  const u = { id: randomUUID(), email: `${randomUUID()}@test.invalid`, name: "Finder test", role };
  ids.push(u.id);
  await (await db()).run("INSERT INTO users (id, email, name, password_hash, role) VALUES ($1, $2, $3, 'x', $4)", [u.id, u.email, u.name, role]);
  return u as SessionUser;
}
const row = async (name: string) => (await db()).one<{ id: string; status: string; sourceUrl: string; otherNames: string; mealId: string | null }>("SELECT * FROM found_dishes WHERE name = $1", [name]);
const clear = async () => {
  const d = await db();
  await d.run("DELETE FROM found_dishes WHERE name LIKE $1", [`${tag}%`]);
  await d.run("DELETE FROM meals WHERE name LIKE $1", [`${tag}%`]);
  await d.run("DELETE FROM rate_limits WHERE bucket = 'find-dishes'");
};

// ---------- the stand-in ----------
let asked: { url: URL; agent: string }[] = [];
let broken: { wikipedia?: "status" | "html" | "error"; wikidata?: "status" } = {};
const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const page = (title: string, description?: string, item?: string, ns = 0) => ({ pageid: 1, ns, title, ...(description ? { description } : {}), ...(item ? { pageprops: { wikibase_item: item } } : {}) });
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
  const u = new URL(String(input)), q = u.searchParams;
  asked.push({ url: u, agent: new Headers(init?.headers).get("user-agent") ?? "" });
  if (u.hostname === "en.wikipedia.org") {
    if (broken.wikipedia === "status") return new Response("Too many requests", { status: 429 });
    if (broken.wikipedia === "html") return new Response("<html>", { status: 200 });
    if (broken.wikipedia === "error") return reply({ error: { code: "ratelimited" } });
    if (q.get("gcmtitle") !== "Category:Nigerian cuisine") return reply({ query: { pages: [page(OTHER, "Nigerian dish"), page(SOUP, "Nigerian soup", "Q900001")] } });
    if (!q.get("gcmcontinue")) return reply({ continue: { gcmcontinue: "next", continue: "gcmcontinue||" }, query: { pages: [page(`${tag} Leaf Soup`, undefined, "Q900001"), page("Egusi", "Seeds used in soup"), page("Nigerian cuisine", "Food of Nigeria")] } });
    return reply({ query: { pages: [page("Some Person", "Nigerian chef"), page(`${tag} Gin`, "Alcoholic drink"), page("Category:Yoruba cuisine", undefined, undefined, 14), page("Category:Nigerian chefs", undefined, undefined, 14)] } });
  }
  if (u.hostname === "www.wikidata.org") {
    if (broken.wikidata) return new Response("", { status: 503 });
    if (q.get("list") === "search") return reply({ query: { search: [{ title: "Q900001" }, { title: "Q900002" }, { title: "Q900003" }] } });
    return reply({ entities: {
      Q900001: { labels: { en: { value: `${tag} Leaf` } }, aliases: { en: [{ value: `${tag} Green` }] }, descriptions: { en: { value: "soup" } }, sitelinks: { enwiki: { title: SOUP } } },
      Q900002: { labels: { en: { value: SNACK } }, descriptions: { en: { value: "Nigerian snack" } } },
      Q900003: { labels: { en: { value: `${tag} Rice` } }, aliases: { en: [{ value: "Jollof Rice" }] }, descriptions: { en: { value: "dish" } } },
    } });
  }
  throw new Error(`The search asked an unexpected site: ${u.hostname}`);
}) as typeof fetch;

beforeEach(async () => { asked = []; broken = {}; await clear(); });
after(async () => {
  globalThis.fetch = realFetch;
  await clear();
  await (await db()).run("DELETE FROM users WHERE id = ANY($1)", [ids]);
  await (globalThis as { __pgPool?: { end(): Promise<void> } }).__pgPool?.end();
});

const details = (id: string, more: object = {}) => ({ id, name: SOUP, cuisines: ["Yoruba"], mealPeriods: ["LUNCH", "DINNER"], category: "Soup & Stew", ingredients: "Leaves, Palm oil, Ground crayfish, Beef, Salt", complete: true, ...more });

test("someone who is not an administrator is refused, and no website is asked", async () => {
  const [admin, user] = [await person("admin"), await person("user")];
  await runAction(admin, "findNewDishes", {}, null);
  const dish = (await row(SOUP))!;
  asked = [];
  await (await db()).run("DELETE FROM rate_limits WHERE bucket = 'find-dishes'");
  for (const [type, p] of [["findNewDishes", { lookup: { found: [], failed: [] } }], ["approveDish", details(dish.id)], ["rejectDish", { id: dish.id }]] as const) await assert.rejects(runAction(user, type, p, null), /Administrator access is required/);
  assert.equal(asked.length, 0);
  assert.equal((await row(SOUP))!.status, "PENDING");
});

test("new dishes are saved as pending with a source link; known dishes, people and drinks are left out", async () => {
  const admin = await person("admin");
  const r = await runAction(admin, "findNewDishes", { lookup: { found: [{ name: `${tag} Planted` }] } }, null) as { added: number; failed: string[] };
  assert.deepEqual([r.added, r.failed], [3, []]);
  const saved = await (await db()).q<{ name: string; status: string }>("SELECT name, status FROM found_dishes WHERE name LIKE $1 ORDER BY name", [`${tag}%`]);
  assert.deepEqual(saved, [SNACK, SOUP, OTHER].sort().map((name) => ({ name, status: "PENDING" })));
  const [soup, snack] = [(await row(SOUP))!, (await row(SNACK))!];
  assert.equal(soup.sourceUrl, `https://en.wikipedia.org/wiki/${tag}_Leaf_Soup`);
  assert.equal(soup.otherNames, `${tag} Green`);
  assert.equal(snack.sourceUrl, "https://www.wikidata.org/wiki/Q900002");
  assert.equal(await row("Egusi"), null);
  assert.ok(asked.length <= 6, "asks only a few times");
  assert.ok(asked.every((a) => a.agent && !a.agent.includes("@")));
});

test("a second search adds nothing twice, and a dish turned down stays down", async () => {
  const admin = await person("admin");
  await runAction(admin, "findNewDishes", {}, null);
  await assert.rejects(runAction(admin, "findNewDishes", {}, null), /wait a minute/);
  await runAction(admin, "rejectDish", { id: (await row(SNACK))!.id }, null);
  await (await db()).run("DELETE FROM rate_limits WHERE bucket = 'find-dishes'");
  assert.equal((await runAction(admin, "findNewDishes", {}, null) as { added: number }).added, 0);
  assert.equal((await row(SNACK))!.status, "REJECTED");
  await runAction(admin, "rejectDish", { id: (await row(SNACK))!.id, undo: true }, null);
  assert.equal((await row(SNACK))!.status, "PENDING");
});

test("when one source fails the other still counts, and when both fail nothing changes", async () => {
  const admin = await person("admin"), d = await db();
  for (const kind of ["status", "html", "error"] as const) {
    await clear();
    broken = { wikipedia: kind };
    const r = await runAction(admin, "findNewDishes", {}, null) as { added: number; failed: string[] };
    assert.deepEqual(r.failed, ["Wikipedia"]);
    assert.ok(r.added >= 1);
  }
  await clear();
  const before = await readCatalog(d);
  broken = { wikipedia: "status", wikidata: "status" };
  await assert.rejects(runAction(admin, "findNewDishes", {}, null), /menu is not affected/);
  assert.deepEqual(await readCatalog(d), before);
});

test("a pending or rejected dish is in no user's state, catalogue or plan", async () => {
  const [admin, user] = [await person("admin"), await person("user")], d = await db();
  await runAction(admin, "findNewDishes", {}, null);
  await runAction(admin, "rejectDish", { id: (await row(SNACK))!.id }, null);
  const catalog = await readCatalog(d);
  assert.ok(!JSON.stringify([catalog, await loadState(d, user)]).includes(tag));
  assert.ok(JSON.stringify((await loadState(d, admin)).admin).includes(SOUP));
  const household = { primaryCuisine: "Yoruba", secondaryCuisine: "" };
  for (let i = 0; i < 50; i++) {
    const plan = generateWeekPlan({ household, preferences: [], exclusions: [], recentHistory: [], pantry: [], ...catalog } as unknown as Parameters<typeof generateWeekPlan>[0]);
    assert.ok(!JSON.stringify(plan).includes(tag));
  }
});

test("approval needs cuisine, meal times and complete ingredients, then the never-eat rules apply", async () => {
  const admin = await person("admin"), d = await db();
  await runAction(admin, "findNewDishes", {}, null);
  const id = (await row(SOUP))!.id;
  for (const [change, says] of [
    [{ cuisines: [] }, /cuisine/], [{ cuisines: ["Mars"] }, /cuisine/], [{ mealPeriods: [] }, /meal time/], [{ mealPeriods: "LUNCH" }, /meal time/],
    [{ ingredients: "" }, /ingredients/], [{ ingredients: "Leaves" }, /every ingredient/], [{ ingredients: "Leaves, etc" }, /not clear enough/],
    [{ complete: false }, /complete/], [{ category: "Swallow" }, /category/], [{ defaultSwallow: "Nothing" }, /swallow/], [{ name: "yam porridge (asaro)" }, /already on the menu/],
  ] as const) await assert.rejects(runAction(admin, "approveDish", details(id, change), null), says, JSON.stringify(change));
  assert.equal((await row(SOUP))!.status, "PENDING");

  await runAction(admin, "approveDish", details(id), null);
  await assert.rejects(runAction(admin, "approveDish", details(id), null), /already been decided/);
  const done = (await row(SOUP))!, catalog = await readCatalog(d);
  const meal = catalog.meals.find((m) => m.id === done.mealId)!;
  assert.equal(done.status, "APPROVED");
  assert.deepEqual([meal.name, meal.associatedCuisines, meal.mealPeriods, meal.isActive], [SOUP, "Yoruba", "LUNCH,DINNER", true]);
  assert.ok(mealConflicts(avoidOf(["Crayfish"]), meal, catalog).length);
  assert.equal(mealConflicts(avoidOf(["Groundnuts"]), meal, catalog).length, 0);
});

test("names, descriptions and ingredient lists are read as expected", () => {
  assert.equal(dishKey("Ẹ̀gúsí soup"), dishKey("Egusi"));
  assert.ok(isDish("Leaf soup", "Soup made from the leaves of a plant") && isDish("Fura", ""));
  assert.ok(!isDish("Uziza", "Species of plant") && !isDish("Jane", "Nigerian chef") && !isDish("Zobo", "Nigerian drink"));
  assert.deepEqual(readIngredients("Yam, palm oil\nYam; Salt.").items, ["Yam", "palm oil", "Salt"]);
});

test("an approved dish is on the menu at once for an administrator, even if this server kept an older menu", async () => {
  const admin = await person("admin"), d = await db();
  await runAction(admin, "findNewDishes", {}, null);
  await loadCatalog(d); // kept from before the approval
  await runAction(admin, "approveDish", details((await row(SOUP))!.id), null);
  assert.ok((await loadCatalog(d, true)).meals.some((m) => m.name === SOUP));
  assert.ok((await loadCatalog(d)).meals.some((m) => m.name === SOUP), "the kept copy is replaced too");
});
