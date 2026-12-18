// Offline support: what the phone keeps between visits, and the changes it can make on its own.
//
// The household's last saved state is kept on the phone, so the app still shows the plan, the kitchen and the
// shopping list with no network. The changes listed in LOCAL below can also be made offline: they are applied to
// the saved copy at once and queued, then sent to the server in order when the network comes back.
// Anything else (a new week's plan, swapping a meal, the AI chef, payments) needs the server and says so.

import { categorizeIngredient, estimateDefaultNigerianPrice } from "./engine/shopping";
import { findFood, kitchenQuantity, pantryCategory } from "./foodstuff";
import { DAY_NAMES, type AppState, type Catalog, type PantryItem, type ShoppingItem } from "./types";

type P = Record<string, unknown>;
/** waited: the first try to send it failed, so the phone was offline when it was made. */
export type QueuedChange = { type: string; payload: P; waited?: boolean };

type Local = {
  /** Fills in what the server needs to apply the change exactly once: a new row's id, or a toggle's end value. */
  prepare?: (s: AppState, p: P) => P;
  /** The same change, made to the copy on the phone. */
  apply: (s: AppState, p: P) => AppState;
};

const newId = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = b.map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
const text = (p: P, k: string) => (typeof p[k] === "string" ? (p[k] as string).trim() : "");
const now = () => new Date().toISOString();

type Entry = { id: string; name: string; category?: string; quantity?: string; price?: number };
const list = (p: P, k: string): Entry[] => (Array.isArray(p[k]) ? (p[k] as Entry[]) : []);
/** Gives each new item its id once, so the server and the phone agree on it. */
const withIds = (p: P, k: string): P => ({ ...p, [k]: list(p, k).map((x) => ({ ...x, id: x.id ?? newId() })) });

// The same rules as the server's addToList and addToKitchen, so the phone shows what the server will end up with.
function listAdd(s: AppState, items: Entry[], isCustom = true): AppState {
  if (!s.plan || !items.length) return s;
  let shopping = s.shopping;
  for (const it of items) {
    if (shopping.some((x) => x.id === it.id)) continue;
    const same = findFood(it.name, shopping, (x) => x.itemName);
    if (same) { if (same.isPurchased) shopping = shopping.map((x) => (x.id === same.id ? { ...x, isPurchased: false } : x)); continue; }
    const row: ShoppingItem = { id: it.id, planId: s.plan.id, category: it.category || categorizeIngredient(it.name), itemName: it.name, quantity: it.quantity || (isCustom ? "1" : "1 portion"), isPurchased: false, isCustom, price: it.price ?? estimateDefaultNigerianPrice(it.name) };
    shopping = [...shopping, row];
  }
  return { ...s, shopping };
}
function kitchenAdd(s: AppState, items: Entry[]): AppState {
  let pantry = s.pantry;
  for (const it of items) {
    if (pantry.some((x) => x.id === it.id)) continue;
    const same = findFood(it.name, pantry, (x) => x.name);
    if (same) { if (!same.isAvailable) pantry = pantry.map((x) => (x.id === same.id ? { ...x, isAvailable: true } : x)); continue; }
    const row: PantryItem = { id: it.id, name: it.name, category: it.category || pantryCategory(it.name), quantity: it.quantity || "In Stock", isAvailable: true, createdAt: now() };
    pantry = [...pantry, row];
  }
  return { ...s, pantry };
}

export const LOCAL: Record<string, Local> = {
  // Weekly plan
  toggleCompleted: {
    prepare: (s, p) => ({ ...p, value: !s.slots.find((x) => x.id === p.slotId)?.isCompleted }),
    apply: (s, p) => {
      const slot = s.slots.find((x) => x.id === p.slotId);
      if (!slot || slot.isCompleted === p.value) return s;
      const history = p.value
        ? [{ id: `local-${newId()}`, date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), dayName: DAY_NAMES[slot.dayOfWeek] ?? "Today",
          mealPeriod: slot.mealPeriod, mealName: slot.mealName, proteinName: slot.proteinName, soupName: slot.soupName, swallowName: slot.swallowName, drinkName: slot.drinkName, createdAt: now() }, ...s.history]
        : s.history;
      return { ...s, history, slots: s.slots.map((x) => (x.id === slot.id ? { ...x, isCompleted: !!p.value } : x)) };
    },
  },
  toggleLock: {
    apply: (s, p) => ({ ...s, slots: s.slots.map((x) => (x.id === p.slotId ? { ...x, isLocked: !x.isLocked } : x)) }),
  },

  // Shopping list
  toggleShoppingItem: {
    // Ticking an item as bought also puts it in the kitchen (pantryId is the kitchen row's id if one is needed).
    prepare: (s, p) => {
      const value = !s.shopping.find((x) => x.id === p.id)?.isPurchased;
      return value ? { ...p, value, pantryId: newId() } : { ...p, value };
    },
    apply: (s, p) => {
      const item = s.shopping.find((x) => x.id === p.id);
      const next = { ...s, shopping: s.shopping.map((x) => (x.id === p.id ? { ...x, isPurchased: !!p.value } : x)) };
      return item && p.value && p.pantryId ? kitchenAdd(next, [{ id: p.pantryId as string, name: item.itemName, quantity: kitchenQuantity(item.quantity) }]) : next;
    },
  },
  addShoppingItems: { prepare: (_s, p) => withIds(p, "items"), apply: (s, p) => listAdd(s, list(p, "items")) },
  setShoppingQuantity: { apply: (s, p) => ({ ...s, shopping: s.shopping.map((x) => (x.id === p.id ? { ...x, quantity: text(p, "quantity") } : x)) }) },
  fillShoppingFromPlan: {
    prepare: (_s, p) => withIds(p, "items"),
    apply: (s, p) => {
      const remove = new Set(Array.isArray(p.remove) ? (p.remove as string[]) : []);
      return listAdd({ ...s, shopping: s.shopping.filter((x) => x.isPurchased || !remove.has(x.id)) }, list(p, "items"), false);
    },
  },
  addShoppingItem: {
    prepare: (_s, p) => ({ ...p, id: newId() }),
    apply: (s, p) => {
      if (!s.plan) return s;
      const name = text(p, "name");
      const price = p.price == null || p.price === "" ? estimateDefaultNigerianPrice(name) : Number(p.price);
      return { ...s, shopping: [...s.shopping, { id: p.id as string, planId: s.plan.id, category: text(p, "category") || categorizeIngredient(name), itemName: name, quantity: text(p, "quantity") || "1 portion", isPurchased: false, isCustom: true, price }] };
    },
  },
  deleteShoppingItem: { apply: (s, p) => ({ ...s, shopping: s.shopping.filter((x) => x.id !== p.id) }) },
  setShoppingPrice: { apply: (s, p) => ({ ...s, shopping: s.shopping.map((x) => (x.id === p.id ? { ...x, price: Number(p.price) } : x)) }) },

  // Kitchen
  addPantryItem: {
    prepare: (_s, p) => ({ ...p, id: newId() }),
    apply: (s, p) => ({ ...s, pantry: [...s.pantry, { id: p.id as string, name: text(p, "name"), category: text(p, "category"), quantity: text(p, "quantity") || "In Stock", isAvailable: true, createdAt: now() }] }),
  },
  togglePantryItem: {
    prepare: (s, p) => ({ ...p, value: !s.pantry.find((x) => x.id === p.id)?.isAvailable }),
    apply: (s, p) => ({ ...s, pantry: s.pantry.map((x) => (x.id === p.id ? { ...x, isAvailable: !!p.value } : x)) }),
  },
  updatePantryItem: {
    apply: (s, p) => ({ ...s, pantry: s.pantry.map((x) => (x.id === p.id ? { ...x, name: text(p, "name"), category: text(p, "category"), quantity: text(p, "quantity") || "In Stock" } : x)) }),
  },
  deletePantryItem: { apply: (s, p) => ({ ...s, pantry: s.pantry.filter((x) => x.id !== p.id) }) },
  addPantryItems: { prepare: (_s, p) => withIds(p, "items"), apply: (s, p) => kitchenAdd(s, list(p, "items")) },
  setPantryQuantity: { apply: (s, p) => ({ ...s, pantry: s.pantry.map((x) => (x.id === p.id ? { ...x, quantity: text(p, "quantity") } : x)) }) },
  finishPantryItem: {
    // Finished goes back on the shopping list when there is a list this week.
    prepare: (s, p) => (s.plan ? { ...p, listId: newId() } : p),
    apply: (s, p) => {
      const item = s.pantry.find((x) => x.id === p.id);
      const next = { ...s, pantry: s.pantry.map((x) => (x.id === p.id ? { ...x, isAvailable: false } : x)) };
      return item && p.listId ? listAdd(next, [{ id: p.listId as string, name: item.name }]) : next;
    },
  },

  // Notifications
  markNotificationRead: { apply: (s, p) => ({ ...s, notifications: s.notifications.map((n) => (n.id === p.id ? { ...n, isRead: true } : n)) }) },
  markAllNotificationsRead: { apply: (s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, isRead: true })) }) },
  clearNotifications: { apply: (s) => ({ ...s, notifications: s.notifications.filter((n) => !n.isRead) }) },
};

/** Replays queued changes on top of a state from the server that does not include them yet. */
export const replay = (s: AppState, queue: QueuedChange[]): AppState =>
  queue.reduce((acc, c) => (LOCAL[c.type] ? LOCAL[c.type].apply(acc, c.payload) : acc), s);

// ---------- storage on the phone ----------
type Saved = { state: AppState; catalog: Catalog };
const stateKey = (userId: string) => `nsmp_state_${userId}`;
const queueKey = (userId: string) => `nsmp_queue_${userId}`;

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or private mode: the app still works online */ }
}

export const loadSaved = (userId: string) => read<Saved>(stateKey(userId));
export const save = (state: AppState, catalog: Catalog) => write(stateKey(state.user.id), { state, catalog } satisfies Saved);
export const loadQueue = (userId: string) => read<QueuedChange[]>(queueKey(userId)) ?? [];
export const saveQueue = (userId: string, q: QueuedChange[]) => {
  if (q.length) write(queueKey(userId), q);
  else try { localStorage.removeItem(queueKey(userId)); } catch { /* ignore */ }
};

/** On sign-out the phone forgets the household's data, so the next person to use it cannot see it. */
export function forgetEverything(): void {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith("nsmp_")) localStorage.removeItem(k);
    sessionStorage.clear();
  } catch { /* ignore */ }
}
