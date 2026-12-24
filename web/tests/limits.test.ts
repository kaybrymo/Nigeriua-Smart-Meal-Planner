// Bots and stolen logins, against the real sign-up, sign-in and request code and a real Postgres.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, beforeEach, test } from "node:test";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";

const url = process.env.TEST_DATABASE_URL ?? "";
if (!url) throw new Error("Set TEST_DATABASE_URL to a Postgres on this computer (see README.md).");
if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("The tests only run against a database on this computer.");
const AUTH_SECRET = "only-for-tests-only-for-tests-only-for-tests";
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET });

const { loginAction, signupAction } = await import("../app/(auth)/actions");
const { POST } = await import("../app/api/action/route");
const { GET } = await import("../app/api/state/route");
const { currentUser } = await import("../lib/auth");
const { db } = await import("../lib/db");

type Cookies = Record<string, string>;
const g = globalThis as { testCookies?: Cookies; testHeaders?: Record<string, string>; __pgPool?: { end(): Promise<void> } };
const PASSWORD = "Right#12345", emails: string[] = [], ids: string[] = [];
const from = (ip: string) => { g.testHeaders = { "x-real-ip": ip }; };
/** An address in a block of its own, so earlier runs do not count. */
const freshIp = () => `2001:db8:${randomUUID().slice(0, 4)}:${randomUUID().slice(0, 4)}::`;
const newEmail = () => { const e = `${randomUUID()}@test.invalid`; emails.push(e); return e; };
const form = (v: Record<string, string>) => { const f = new FormData(); for (const [k, x] of Object.entries(v)) f.set(k, x); return f; };
const result = (p: Promise<{ error?: string }>) => p.then((r) => r.error ?? "", (e: Error) => (e.message.startsWith("REDIRECT") ? "in" : Promise.reject(e)));
const login = (email: string, password: string) => result(loginAction({}, form({ email, password })));
const signup = () => result(signupAction({}, form({ name: "New person", email: newEmail(), password: PASSWORD, confirm: PASSWORD, terms: "on" })));
async function account() {
  const email = newEmail(), id = randomUUID();
  ids.push(id);
  await (await db()).run("INSERT INTO users (id, email, name, password_hash) VALUES ($1, $2, 'Limit test', $3)", [id, email, await bcrypt.hash(PASSWORD, 4)]);
  return { email, id };
}
const request = (body: string) => new Request("http://app.test/api/action", { method: "POST", headers: { origin: "http://app.test", host: "app.test" }, body });
const send = (type: string, payload: object = {}) => POST(request(JSON.stringify({ type, payload })));
const statuses = (all: Response[]) => Object.fromEntries([200, 429].map((s) => [s, all.filter((r) => r.status === s).length]));
const token = (claims: object) => new SignJWT({ ...claims }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("5m").sign(new TextEncoder().encode(AUTH_SECRET));

beforeEach(() => { g.testCookies = {}; from(freshIp()); });
after(async () => {
  const d = await db();
  await d.run("DELETE FROM login_attempts WHERE email = ANY($1)", [emails]);
  await d.run("DELETE FROM users WHERE email = ANY($1)", [emails]);
  await d.run("DELETE FROM rate_limits WHERE split_part(bucket, ':', 2) = ANY($1) OR bucket LIKE 'signup-%'", [ids]);
  await g.__pgPool?.end();
});

test("a bot making 15 accounts at once gets 10; the next address in its block is refused too, another network is not", async () => {
  const ip = freshIp();
  from(`${ip}1`);
  const all = await Promise.all(Array.from({ length: 15 }, signup));
  assert.equal(all.filter((m) => m === "in").length, 10);
  assert.equal(all.filter((m) => /Too many new accounts/.test(m)).length, 5);
  from(`${ip}2`);
  assert.match(await signup(), /Too many new accounts/);
  from(freshIp());
  assert.equal(await signup(), "in");
});

test("130 changes sent at once: 120 are taken and the rest told when to come back; nobody else is held up", async () => {
  const [bot, other] = [await account(), await account()];
  g.testCookies = { nsmp_session: await token({ sub: bot.id, v: 0 }) };
  const all = await Promise.all(Array.from({ length: 130 }, () => send("markAllNotificationsRead")));
  assert.deepEqual(statuses(all), { 200: 120, 429: 10 });
  const refused = all.find((r) => r.status === 429)!;
  const wait = Number(refused.headers.get("retry-after"));
  assert.ok(wait >= 1 && wait <= 60, String(wait));
  assert.equal((await GET(new Request("http://app.test/api/state"))).status, 200, "reading is counted apart");
  g.testCookies = { nsmp_session: await token({ sub: other.id, v: 0 }) };
  assert.equal((await send("markAllNotificationsRead")).status, 200);
  await (await db()).run("UPDATE rate_limits SET ends_at = now() - interval '1 second' WHERE bucket = $1", [`change-minute:${bot.id}`]);
  g.testCookies = { nsmp_session: await token({ sub: bot.id, v: 0 }) };
  assert.equal((await send("markAllNotificationsRead")).status, 200, "allowed again once the minute is over");
});

test("reading over and over is limited, and an oversized or empty request is refused", async () => {
  const { id } = await account();
  g.testCookies = { nsmp_session: await token({ sub: id, v: 0 }) };
  assert.deepEqual(statuses(await Promise.all(Array.from({ length: 125 }, () => GET(new Request("http://app.test/api/state"))))), { 200: 120, 429: 5 });
  assert.equal((await send("addPantryItems", { items: "x".repeat(1_000_001) })).status, 413);
  assert.equal((await POST(request("null"))).status, 400);
});

test("changing the password ends every other login, old-style ones too, and keeps this one", async () => {
  const { email, id } = await account();
  assert.equal(await login(email, PASSWORD), "in");
  const stolen = g.testCookies!;
  const oldStyle = { nsmp_session: await token({ sub: id }) };
  g.testCookies = oldStyle;
  assert.equal((await currentUser())?.id, id, "logins from before this change go on working");

  g.testCookies = { ...stolen };
  assert.equal((await send("changePassword", { current: "wrong", next: "Newer#12345" })).status, 400);
  assert.equal((await currentUser())?.id, id);
  assert.equal((await send("changePassword", { current: PASSWORD, next: "Newer#12345" })).status, 200);
  assert.equal((await currentUser())?.id, id, "this device stays signed in");
  for (const old of [stolen, oldStyle]) {
    g.testCookies = { ...old };
    assert.equal(await currentUser(), null);
    assert.equal((await send("markAllNotificationsRead")).status, 401);
  }
  g.testCookies = {};
  assert.match(await login(email, PASSWORD), /Incorrect/);
  assert.equal(await login(email, "Newer#12345"), "in");
});

test("a stranger's wrong passwords do not lock the owner out", async () => {
  const { email } = await account();
  await Promise.all(Array.from({ length: 20 }, () => login(email, "wrong")));
  assert.match(await login(email, PASSWORD), /Too many/, "the stranger's network is blocked");
  from(freshIp());
  assert.equal(await login(email, PASSWORD), "in");
});

test("guessing from many networks is stopped, while the owner's own device still gets in", async () => {
  const { email } = await account(), other = await account();
  assert.equal(await login(email, PASSWORD), "in");
  const mine = { nsmp_device: g.testCookies!.nsmp_device };
  g.testCookies = {};
  let checked = 0;
  for (let i = 0; i < 8; i++) { from(freshIp()); for (let j = 0; j < 5; j++) if (/Incorrect/.test(await login(email, "wrong"))) checked++; }
  assert.equal(checked, 30);
  from(freshIp());
  assert.match(await login(email, PASSWORD), /Too many/);

  g.testCookies = { nsmp_device: await token({ device: "made-up", of: other.id, v: 0 }) };
  assert.match(await login(email, PASSWORD), /Too many/, "a device known to another account does not count");
  g.testCookies = { nsmp_session: mine.nsmp_device };
  assert.equal(await currentUser(), null, "the device cookie is not a login");
  g.testCookies = { ...mine };
  assert.equal(await login(email, PASSWORD), "in");
  for (let i = 0; i < 5; i++) assert.match(await login(email, "wrong"), /Incorrect/);
  assert.match(await login(email, PASSWORD), /Too many/, "a known device gets five tries as well");
});
