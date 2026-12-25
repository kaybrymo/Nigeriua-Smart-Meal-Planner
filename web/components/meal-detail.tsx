"use client";
import { Ban, Check, ChefHat, Clock, Lock, LockOpen, Minus, PackageX, Play, Plus, RefreshCw, ShoppingBasket, Sparkles, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { avoidFrom, drinkConflicts, foundIn, inWords, mealConflicts, namedConflicts, safeHarmony, UNKNOWN } from "@/lib/avoid";
import { alignAccompaniments, GENERAL_METHOD, getPreparationGuide } from "@/lib/engine/harmonizer";
import { analyzePantryMatch } from "@/lib/engine/recommendation";
import { effectiveServings, scaleRecipe } from "@/lib/engine/scaler";
import type { MealSlot } from "@/lib/types";
import { chefDish } from "@/lib/chef";
import { coverName, embed, videosForDish, youtubeSearch } from "@/lib/videos";
import { GeminiKeyDialog } from "./gemini-key";
import { foodPhoto } from "@/lib/food-photos";
import { MealThumb } from "./meal-card";
import { useApp } from "./store";
import { cx, Modal, PERIOD_STYLE, Spinner } from "./ui";

const TABS = ["Recipe", "Pairing", "Ask the chef", "Video"] as const;
export type MealRef = { mealName: string; slot?: MealSlot; ingredients?: string; tab?: (typeof TABS)[number] };

export function useAi() {
  const [text, setText] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [ownKeyFailed, setOwnKeyFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useApp();
  async function ask(body: Record<string, unknown>) {
    setLoading(true);
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!json.ok) { toast(json.error || "The chef is unavailable right now.", "error"); return; }
      setText(json.text); setLive(!!json.live); setOwnKeyFailed(!!json.ownKeyFailed); setNotice(json.notice ?? null);
    } catch { toast("You appear to be offline.", "error"); } finally { setLoading(false); }
  }
  return { text, live, ownKeyFailed, notice, loading, ask, clear: () => setText(null) };
}

/** Shown beside every chef button while a Gemini key is in use. Without one, nothing is sent. */
export function ChefNotice({ children }: { children?: React.ReactNode }) {
  const { ownKey, sharedKey } = useApp().state.ai;
  return ownKey || sharedKey ? <p className="mt-2 text-xs text-ink-mute">Your question is sent to Google Gemini.{children}</p> : null;
}

export function AiAnswer({ text, live, ownKeyFailed = false, notice = null }: { text: string; live: boolean; ownKeyFailed?: boolean; notice?: string | null }) {
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const { ownKey, sharedKey } = state.ai;
  return (
    <div className="rounded-2xl border border-palm-200 bg-palm-50 p-4">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-palm-700"><Sparkles size={13} /> {live ? "Gemini chef" : "Kitchen guide"}</p>
      {notice && <p role="status" className="mb-3 rounded-xl bg-suya-50 px-3 py-2 text-sm text-ink">{notice}</p>}
      <div className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{text.replace(/\*\*/g, "")}</div>
      {live && ownKeyFailed && <p className="mt-3 text-xs text-suya-700">Your own Gemini key did not work this time, so the shared one answered. <button onClick={() => setOpen(true)} className="font-semibold underline">Replace my key</button></p>}
      {!live && !notice && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-palm-200 pt-3 text-xs text-ink-soft">
          <span>
            {ownKey ? "This is built-in guidance: your Gemini key did not answer. It may have reached its daily limit or been revoked."
              : sharedKey ? "This is built-in guidance: the shared AI chef is busy right now. Connect your own free Gemini key to get live answers."
              : "This is built-in guidance. Connect your own free Gemini key to get live answers from the AI chef."}
          </span>
          <button onClick={() => setOpen(true)} className="btn-outline btn-sm">{ownKey ? "Replace my key" : "Connect my Gemini key"}</button>
        </div>
      )}
      <GeminiKeyDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export function MealDetail({ meal, onClose }: { meal: MealRef | null; onClose: () => void }) {
  const { state, catalog, act, busy, toast } = useApp();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Recipe");
  const [servings, setServings] = useState<number | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const ai = useAi();
  const key = meal?.slot?.id ?? meal?.mealName;
  useEffect(() => { setTab(meal?.tab ?? "Recipe"); setServings(null); setPlaying(null); ai.clear(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);

  const slot = meal?.slot ? state.slots.find((s) => s.id === meal.slot!.id) ?? meal.slot : undefined;
  const name = slot?.mealName ?? meal?.mealName ?? "";
  const cat = catalog.meals.find((m) => m.name === name);
  const canAsk = useMemo(() => !!chefDish(name, catalog), [name, catalog]);
  const drink = catalog.drinks.find((d) => d.name === name);
  const ingredients = meal?.ingredients ?? cat?.ingredients ?? drink?.ingredients ?? "";
  const h = state.household;
  const base = effectiveServings(h?.adultCount ?? 2, h?.childrenCount ?? 2);
  const target = servings ?? base;

  const guide = useMemo(() => (name ? getPreparationGuide(name, ingredients, !!cat?.isActive) : null), [name, ingredients, cat]);
  const scaled = useMemo(() => (guide ? scaleRecipe(guide, h?.adultCount ?? 2, h?.childrenCount ?? 2, target) : null), [guide, h, target]);
  const avoid = avoidFrom(state.preferences);
  const harmony = useMemo(() => (name ? safeHarmony(avoid, alignAccompaniments(name), catalog) : null), [name, avoid, catalog]);
  const has = useMemo(() => (!name ? [] : [...new Set([
    ...(cat ? mealConflicts(avoid, cat, catalog) : drink ? drinkConflicts(avoid, drink) : namedConflicts(avoid, name, catalog)), ...foundIn(avoid, ingredients),
  ])].filter((x) => x !== UNKNOWN)), [name, cat, drink, ingredients, avoid, catalog]);
  const videos = useMemo(() => (name ? videosForDish(name) : []), [name]);
  const pantry = useMemo(() => (name && ingredients ? analyzePantryMatch(name, cat?.category ?? "", ingredients, state.pantry) : null), [name, ingredients, cat, state.pantry]);

  if (!meal || !guide || !scaled || !harmony) return null;
  const period = slot ? PERIOD_STYLE[slot.mealPeriod] : null;
  const sides = slot ? [slot.proteinName, slot.soupName, slot.swallowName].filter(Boolean) : [];
  const slotAct = async (type: string, success: string, close = false) => {
    const r = await act(type, { slotId: slot!.id });
    if (!r.ok) return;
    const empty = !!(r.data as { empty?: boolean } | null)?.empty;
    toast(empty ? "Nothing else fits your choices, so this meal is now empty." : success);
    if (close || empty) onClose();
  };

  return (
    <Modal open onClose={onClose} wide title={name} subtitle={[period?.label, slot ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][slot.dayOfWeek] : null, cat?.category].filter(Boolean).join(" · ") || guide.category}>
      <div className="space-y-5">
        {has.length > 0 && <p role="alert" className="rounded-2xl border border-red-200 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">This has {inWords(has)}, which your household does not eat. We never plan or suggest it.</p>}
        {foodPhoto(name) && <MealThumb name={name} className="aspect-[21/9] w-full rounded-3xl" />}
        {(cat?.description || sides.length > 0) && (
          <div>
            {cat?.description && <p className="text-sm leading-relaxed text-ink-soft">{cat.description}</p>}
            {sides.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{sides.map((s) => <span key={s} className="badge bg-sand text-ink-soft">{s}</span>)}</div>}
          </div>
        )}

        {slot && (
          <div className="flex flex-wrap gap-2 rounded-2xl bg-ivory p-3">
            <button onClick={() => slotAct("toggleCompleted", slot.isCompleted ? "Marked as not cooked." : "Marked as cooked and added to history.")} disabled={!!busy} className={cx("btn btn-sm", slot.isCompleted ? "bg-palm-600 text-white" : "btn-outline")}><Check size={14} /> {slot.isCompleted ? "Cooked" : "Mark cooked"}</button>
            <button onClick={() => slotAct("changeMeal", "Swapped for a new suggestion.")} disabled={!!busy || slot.isLocked} className="btn-outline btn-sm">{busy === "changeMeal" ? <Spinner size={13} /> : <RefreshCw size={14} />} Swap</button>
            <button onClick={() => slotAct("toggleLock", slot.isLocked ? "Unlocked." : "Locked. It will survive regeneration.")} disabled={!!busy} className="btn-outline btn-sm">{slot.isLocked ? <><Lock size={14} /> Locked</> : <><LockOpen size={14} /> Lock</>}</button>
            {slot.mealPeriod !== "DRINK" && <>
              <button onClick={() => slotAct("markUnavailable", "Marked unavailable and replaced.")} disabled={!!busy || slot.isLocked} className="btn-outline btn-sm"><PackageX size={14} /> Can&apos;t get it</button>
              <button onClick={() => slotAct("excludeForever", "We won't suggest that again.", true)} disabled={!!busy || slot.isLocked} className="btn-danger btn-sm"><Ban size={14} /> Never suggest</button>
            </>}
          </div>
        )}

        {pantry && state.pantry.length > 0 && pantry.matchedIngredients.length + pantry.missingIngredients.length > 0 && (
          <div className={cx("rounded-2xl border p-4", pantry.canCookNow ? "border-palm-200 bg-palm-50" : "border-suya-100 bg-suya-50")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">{pantry.canCookNow ? "You can cook this now" : "You are missing a few things"} · {pantry.matchPercentage}% in your kitchen</p>
              {pantry.missingIngredients.length > 0 && (
                <button onClick={() => act("addMissingToShopping", { missing: pantry.missingIngredients, dishName: name }, { success: "Missing ingredients added to your shopping list." })} disabled={!!busy} className="btn-outline btn-sm"><ShoppingBasket size={14} /> Add missing to list</button>
              )}
            </div>
            {pantry.missingIngredients.length > 0 && <p className="mt-1.5 text-xs text-ink-soft">Missing: {pantry.missingIngredients.join(", ")}</p>}
          </div>
        )}

        <div role="tablist" className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-sand p-1">
          {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("flex-1 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition", tab === t ? "bg-palm-600 text-white" : "text-ink-mute hover:text-ink")}>{t}</button>)}
        </div>

        {tab === "Recipe" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-ivory p-3"><p className="eyebrow">Prep</p><p className="mt-1 flex items-center gap-1.5 text-sm font-semibold"><Clock size={14} /> {guide.prepTime}</p></div>
              <div className="rounded-xl bg-ivory p-3"><p className="eyebrow">Cook</p><p className="mt-1 flex items-center gap-1.5 text-sm font-semibold"><ChefHat size={14} /> {guide.cookTime}</p></div>
              <div className="col-span-2 rounded-xl bg-ivory p-3">
                <p className="eyebrow">Servings</p>
                <div className="mt-1 flex items-center gap-2">
                  <button onClick={() => setServings(Math.max(1, Math.round((target - 1) * 2) / 2))} className="btn-outline h-7 w-7 rounded-full p-0" aria-label="Fewer servings"><Minus size={13} /></button>
                  <span className="flex items-center gap-1.5 text-sm font-semibold"><Users size={14} /> {target}</span>
                  <button onClick={() => setServings(Math.min(40, Math.round((target + 1) * 2) / 2))} className="btn-outline h-7 w-7 rounded-full p-0" aria-label="More servings"><Plus size={13} /></button>
                  {servings != null && servings !== base && <button onClick={() => setServings(null)} className="text-xs font-semibold text-palm-600 hover:underline">Reset to household</button>}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-line p-4 text-sm">
              <p className="font-semibold">{scaled.guidance.recommendedPotSize}</p>
              <p className="mt-1 text-ink-soft">{scaled.guidance.timeAdjustmentNote} {scaled.guidance.liquidAdjustmentNote}</p>
            </div>
            {guide.category === GENERAL_METHOD && (
              <div className="rounded-2xl border border-suya-100 bg-suya-50 p-4 text-sm">
                <p className="font-semibold">We don&apos;t have a written recipe for {name} yet</p>
                <p className="mt-1 text-ink-soft">Below is a general Nigerian cooking method. For exact steps, {canAsk ? "ask the AI chef or watch a cook make it" : "watch a cook make it"}.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {canAsk && <button onClick={() => { setTab("Ask the chef"); ai.ask({ kind: "RECIPE", meal: name }); }} disabled={ai.loading} className="btn-primary btn-sm"><Sparkles size={13} /> Ask the chef for the recipe</button>}
                  <button onClick={() => setTab("Video")} className="btn-outline btn-sm"><Play size={13} /> Watch a video</button>
                </div>
                {canAsk && <ChefNotice />}
              </div>
            )}
            <div className="grid gap-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <div>
                <h3 className="mb-2 text-sm font-bold">Ingredients</h3>
                <ul className="space-y-1.5 text-sm">{scaled.scaledIngredients.map((i, n) => <li key={n} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-500" /><span>{i.scaledText}</span></li>)}</ul>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-bold">Method</h3>
                <ol className="space-y-3 text-sm">{scaled.scaledSteps.map((s, n) => <li key={n} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-palm-100 text-xs font-bold text-palm-700">{n + 1}</span><span className="leading-relaxed">{s}</span></li>)}</ol>
              </div>
            </div>
            <div className="rounded-2xl bg-lime-100 p-4 text-sm"><p className="font-bold text-palm-800">Chef&apos;s tip</p><p className="mt-1 leading-relaxed">{guide.chefTips}</p></div>
          </div>
        )}

        {tab === "Pairing" && (
          <div className="space-y-4 text-sm">
            {harmony.culinaryExplanation && <p className="leading-relaxed text-ink-soft">{harmony.culinaryExplanation}</p>}
            {[["Goes with", harmony.recommendedSoups, harmony.selectedSoup], ["Drinks", harmony.recommendedDrinks, harmony.selectedDrink], ["Proteins", harmony.recommendedProteins, harmony.selectedProtein]].filter(([, list]) => (list as string[]).length).map(([title, list, best]) => (
              <div key={title as string}>
                <p className="mb-2 font-bold">{title as string}</p>
                <div className="flex flex-wrap gap-2">{(list as string[]).map((x) => <span key={x} className={cx("badge normal-case tracking-normal", x === best ? "bg-palm-600 text-white" : "bg-sand text-ink-soft")}>{x === best && <Check size={11} />}{x}</span>)}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "Ask the chef" && !canAsk && (
          <div className="rounded-2xl bg-ivory p-4 text-sm">
            <p className="text-ink-soft">The chef only answers questions about dishes in our food list, and {name} is not there yet. Try searching for the dish under another name, or watch a cook make it.</p>
            <button onClick={() => setTab("Video")} className="btn-outline btn-sm mt-3"><Play size={13} /> Watch a video</button>
          </div>
        )}
        {tab === "Ask the chef" && canAsk && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[["RECIPE", "Full recipe"], ["SUBSTITUTION", "Substitutions"], ["TIPS", "Chef tips"]].map(([kind, label]) => (
                <button key={kind} onClick={() => ai.ask({ kind, meal: name })} disabled={ai.loading} className="btn-outline btn-sm"><Sparkles size={13} /> {label}</button>
              ))}
            </div>
            <ChefNotice />
            {ai.loading ? <p className="flex items-center gap-2 text-sm text-ink-mute"><Spinner /> The chef is thinking…</p> : ai.text ? <AiAnswer text={ai.text} live={ai.live} ownKeyFailed={ai.ownKeyFailed} notice={ai.notice} /> : <div className="rounded-2xl bg-ivory p-4 text-sm">
              <p className="text-ink-soft">Ask for a full step-by-step recipe, healthy substitutions or tips for {name}.</p>
              <button onClick={() => ai.ask({ kind: "RECIPE", meal: name })} className="btn-primary btn-sm mt-3"><Sparkles size={13} /> How do I cook {name}?</button>
            </div>}
          </div>
        )}

        {tab === "Video" && (
          <div className="space-y-5">
            {videos.map((video) => (
              <div key={video.id} className="space-y-2.5">
                <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
                  {playing === video.id ? (
                    <iframe src={`${embed(video)}&autoplay=1`} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 h-full w-full" />
                  ) : (
                    <button onClick={() => setPlaying(video.id)} className="group absolute inset-0" aria-label={`Play ${video.title}`}>
                      <MealThumb name={coverName(video)} className="h-full w-full opacity-80 transition group-hover:opacity-100" />
                      <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-surface/95 text-palm-700 shadow-pop transition group-hover:scale-105"><Play size={26} fill="currentColor" /></span></span>
                    </button>
                  )}
                </div>
                <div><p className="eyebrow">How to make {video.dish}</p><p className="mt-0.5 text-sm font-semibold">{video.title}</p><p className="text-xs text-ink-mute">{video.channel} on YouTube</p></div>
              </div>
            ))}
            <div className="rounded-2xl bg-ivory p-4 text-sm">
              <p className="text-ink-soft">{videos.length ? "Want another cook's version?" : `We have not picked a video for ${name} yet, so nothing unrelated is shown here.`}</p>
              <a href={youtubeSearch(name.replace(/\+/g, "and"))} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-3"><Play size={13} /> Search YouTube for this dish</a>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
