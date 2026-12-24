import "server-only";
import { dishKey, isDish, wikiLink, wikidataLink, type Found } from "../found-dishes";

/**
 * Looks up Nigerian dishes in the public lists of Wikipedia and Wikidata. Only facts are kept: the name, other names
 * and a link to the source. Article text and pictures are never stored.
 */
const AGENT = "meal-planner-dish-finder/1.0";
const WIKIPEDIA = "https://en.wikipedia.org/w/api.php";
const WIKIDATA = "https://www.wikidata.org/w/api.php";
const TOP_CATEGORY = "Category:Nigerian cuisine";
const MAX_SUBCATEGORIES = 8;
const MAX_PAGES = 4;
// Things made in Nigeria (P495 = Q1033) that are a dish, a food or a soup, or a kind of one.
const WIKIDATA_SEARCH = `haswbstatement:P495=Q1033 haswbstatement:${["P31", "P279"].flatMap((p) => ["Q746549", "Q2095", "Q41415"].map((q) => `${p}=${q}`)).join("|")}`;

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {});
const list = (v: unknown): Json[] => (Array.isArray(v) ? v.map(obj) : []);
const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

async function ask(api: string, params: Record<string, string>, signal: AbortSignal): Promise<Json> {
  const url = `${api}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params })}`;
  const res = await fetch(url, { headers: { "user-agent": AGENT, accept: "application/json" }, signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]) });
  if (!res.ok) throw new Error(`status ${res.status}`);
  const json = obj(await res.json());
  if (json.error) throw new Error(`refused: ${text(obj(json.error).code).slice(0, 40)}`);
  return json;
}

async function category(title: string, signal: AbortSignal): Promise<Json[]> {
  const pages = new Map<string, Json>();
  let more: Json = {};
  for (let i = 0; i < MAX_PAGES; i++) {
    const json = await ask(WIKIPEDIA, {
      generator: "categorymembers", gcmtitle: title, gcmtype: "page|subcat", gcmlimit: "200", prop: "description|pageprops", ppprop: "wikibase_item",
      ...Object.fromEntries(Object.entries(more).map(([k, v]) => [k, String(v)])),
    }, signal);
    // A long reply comes in parts, and a later part can add details to a page already listed.
    for (const p of list(obj(json.query).pages)) pages.set(text(p.title), { ...pages.get(text(p.title)), ...p });
    more = obj(json.continue);
    if (!Object.keys(more).length) break;
  }
  return [...pages.values()];
}

async function fromWikipedia(signal: AbortSignal): Promise<Found[]> {
  const top = await category(TOP_CATEGORY, signal);
  if (!top.length) throw new Error("empty list");
  const pages = top.filter((p) => p.ns === 0);
  const inside = top.filter((p) => p.ns === 14 && isDish(text(p.title).replace(/^Category:/, ""), "", true)).slice(0, MAX_SUBCATEGORIES);
  for (const sub of inside) {
    // What was already read is worth keeping if a later list fails.
    try { pages.push(...(await category(text(sub.title), signal)).filter((p) => p.ns === 0)); } catch (e) { console.warn("Wikipedia list skipped:", (e as Error).message); break; }
  }
  return pages.flatMap((p) => {
    const title = text(p.title), name = title.replace(/\s*\([^)]*\)\s*$/, "");
    return name && isDish(title, text(p.description))
      ? [{ name, otherNames: [], source: "Wikipedia" as const, sourceUrl: wikiLink(title), wikidataId: text(obj(p.pageprops).wikibase_item) || null }] : [];
  });
}

async function fromWikidata(signal: AbortSignal): Promise<Found[]> {
  const search = await ask(WIKIDATA, { list: "search", srsearch: WIKIDATA_SEARCH, srnamespace: "0", srlimit: "50" }, signal);
  const ids = list(obj(search.query).search).map((r) => text(r.title)).filter((t) => /^Q\d+$/.test(t)).slice(0, 50);
  if (!ids.length) throw new Error("empty list");
  const json = await ask(WIKIDATA, { action: "wbgetentities", ids: ids.join("|"), props: "labels|aliases|descriptions|sitelinks", languages: "en", sitefilter: "enwiki" }, signal);
  const entities = obj(json.entities);
  return ids.flatMap((id) => {
    const e = obj(entities[id]);
    const name = text(obj(obj(e.labels).en).value);
    if (!name || !isDish(name, text(obj(obj(e.descriptions).en).value))) return [];
    const article = text(obj(obj(e.sitelinks).enwiki).title);
    return [{
      name, otherNames: list(obj(e.aliases).en).map((a) => text(a.value)).filter(Boolean),
      source: article ? "Wikipedia" as const : "Wikidata" as const, sourceUrl: article ? wikiLink(article) : wikidataLink(id), wikidataId: id,
    }];
  });
}

/** Asks both sources. One that fails is named in `failed`, and what the other found is still used. */
export async function findDishes(): Promise<{ found: Found[]; failed: string[] }> {
  const signal = AbortSignal.timeout(25_000);
  const sources = ["Wikipedia", "Wikidata"];
  const results = await Promise.allSettled([fromWikipedia(signal), fromWikidata(signal)]);
  const failed: string[] = [], merged: Found[] = [];
  results.forEach((r, i) => {
    if (r.status === "rejected") { failed.push(sources[i]); console.warn(`${sources[i]} lookup failed:`, (r.reason as Error)?.message); return; }
    for (const f of r.value) {
      const same = merged.find((m) => (f.wikidataId && m.wikidataId === f.wikidataId) || dishKey(m.name) === dishKey(f.name));
      if (same) same.otherNames = [...new Set([...same.otherNames, ...f.otherNames, ...(dishKey(same.name) === dishKey(f.name) ? [] : [f.name])])];
      else merged.push({ ...f });
    }
  });
  return { found: merged, failed };
}
