// Runs the test-kitchen actions against a real Postgres.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import type { SessionUser } from "../lib/types";

const url = process.env.TEST_DATABASE_URL ?? "";
if (!url) throw new Error("Set TEST_DATABASE_URL to a Postgres on this computer (see README.md).");
if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("The tests only run against a database on this computer.");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "only-for-tests-only-for-tests-only-for-tests" });

const { runAction } = await import("../lib/server/actions");
const { db } = await import("../lib/db");

const ids: string[] = [];
async function person(role: "admin" | "user"): Promise<SessionUser> {
  const u = { id: randomUUID(), email: `${randomUUID()}@test.invalid`, name: "Kitchen test", role };
  ids.push(u.id);
  await (await db()).run("INSERT INTO users (id, email, name, password_hash, role) VALUES ($1, $2, $3, 'x', $4)", [u.id, u.email, u.name, role]);
  return u as SessionUser;
}
const put = async (u: SessionUser, name: string, isAvailable: boolean, quantity: string) =>
  (await db()).run("INSERT INTO pantry_items (id, user_id, name, category, quantity, is_available) VALUES ($1, $2, $3, 'Other', $4, $5)", [randomUUID(), u.id, name, quantity, isAvailable]);
const kitchen = async (u: SessionUser) => (await db()).q<{ id: string; name: string; isAvailable: boolean; testStock: string | null }>("SELECT * FROM pantry_items WHERE user_id = $1 ORDER BY id", [u.id]);

after(async () => {
  await (await db()).run("DELETE FROM users WHERE id = ANY($1)", [ids]);
  await (globalThis as { __pgPool?: { end(): Promise<void> } }).__pgPool?.end();
});

test("someone who is not an administrator is refused", async () => {
  const u = await person("user");
  await put(u, "Palm oil", true, "1 litre");
  const before = await kitchen(u);
  for (const type of ["stockTestKitchen", "undoTestKitchen", "saveCatalogItem", "toggleCatalogActive"]) await assert.rejects(runAction(u, type, {}, null), /Administrator access is required/);
  assert.deepEqual(await kitchen(u), before);
});

test("stocking adds nothing twice, touches one kitchen, and undo puts it back exactly", async () => {
  const [me, other] = [await person("admin"), await person("admin")];
  await put(me, "Red Palm Oil", true, "3 litres");
  await put(me, "Yam", false, "2 tubers");
  await put(me, "Birthday cake", true, "1");
  await put(other, "Palm oil", true, "1 litre");
  const [before, theirs] = [await kitchen(me), await kitchen(other)];

  await Promise.all([runAction(me, "stockTestKitchen", {}, null), runAction(me, "stockTestKitchen", {}, null)]);
  await runAction(me, "stockTestKitchen", {}, null);
  const full = await kitchen(me);
  assert.ok(full.length > 100);
  assert.equal(new Set(full.map((x) => x.name.toLowerCase())).size, full.length);
  assert.ok(full.every((x) => x.isAvailable));
  assert.equal(full.filter((x) => /^(red )?palm oil$/i.test(x.name)).length, 1);

  await runAction(me, "undoTestKitchen", {}, null);
  assert.deepEqual(await kitchen(me), before);
  assert.deepEqual(await kitchen(other), theirs);
});

test("food really bought while testing stays after the undo", async () => {
  const me = await person("admin");
  await runAction(me, "stockTestKitchen", {}, null);
  await runAction(me, "addPantryItems", { items: [{ id: randomUUID(), name: "Snails", category: "", quantity: "" }] }, null);
  await runAction(me, "undoTestKitchen", {}, null);
  assert.deepEqual((await kitchen(me)).map((x) => x.name), ["Snails"]);
});
