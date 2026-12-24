// Runs the real sign-in and sign-up against a real Postgres.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import bcrypt from "bcryptjs";

const url = process.env.TEST_DATABASE_URL ?? "";
if (!url) throw new Error("Set TEST_DATABASE_URL to a Postgres on this computer (see README.md).");
if (!["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("The tests only run against a database on this computer.");
Object.assign(process.env, { DATABASE_URL: url, AUTH_SECRET: "only-for-tests-only-for-tests-only-for-tests" });

const { loginAction, signupAction } = await import("../app/(auth)/actions");
const { db } = await import("../lib/db");

// A network of its own, so sign-ups from earlier runs do not count.
(globalThis as { testHeaders?: Record<string, string> }).testHeaders = { "x-real-ip": randomUUID() };
const PASSWORD = "Right#12345";
const emails: string[] = [];
const newEmail = () => { const e = `${randomUUID()}@test.invalid`; emails.push(e); return e; };
async function account() {
  const email = newEmail();
  await (await db()).run("INSERT INTO users (id, email, name, password_hash) VALUES ($1, $2, 'Login test', $3)", [randomUUID(), email, await bcrypt.hash(PASSWORD, 4)]);
  return email;
}
const form = (v: Record<string, string>) => { const f = new FormData(); for (const [k, x] of Object.entries(v)) f.set(k, x); return f; };
/** The message shown, or "in" when sign-in worked. */
const login = (email: string, password: string) => loginAction({}, form({ email, password })).then((r) => r.error ?? "", (e: Error) => (e.message.startsWith("REDIRECT") ? "in" : Promise.reject(e)));
const count = (all: string[], re: RegExp) => all.filter((m) => re.test(m)).length;

after(async () => {
  const d = await db();
  await d.run("DELETE FROM login_attempts WHERE email = ANY($1)", [emails]);
  await d.run("DELETE FROM users WHERE email = ANY($1)", [emails]);
  await (globalThis as { __pgPool?: { end(): Promise<void> } }).__pgPool?.end();
});

test("forty wrong passwords sent together: five are checked, the rest are blocked", async () => {
  const email = await account();
  const all = await Promise.all(Array.from({ length: 40 }, (_, i) => login(email, `wrong-${i}`)));
  assert.equal(count(all, /Incorrect/), 5);
  assert.equal(count(all, /Too many/), 35);
  assert.match(await login(email, PASSWORD), /Too many/);
});

test("the limit is the same for an email with no account, so it gives nothing away", async () => {
  const email = newEmail();
  const all = await Promise.all(Array.from({ length: 12 }, () => login(email, "wrong")));
  assert.equal(count(all, /Incorrect/), 5);
});

test("one person being blocked does not block another", async () => {
  const [a, b] = [await account(), await account()];
  await Promise.all(Array.from({ length: 10 }, () => login(a, "wrong")));
  assert.equal(await login(b, PASSWORD), "in");
});

test("the right password works after four mistakes, and clears them", async () => {
  const email = await account();
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 4; i++) assert.match(await login(email, "wrong"), /Incorrect/);
    assert.equal(await login(email, PASSWORD), "in");
  }
});

test("a new person can sign up and then sign in", async () => {
  const email = newEmail();
  await assert.rejects(signupAction({}, form({ name: "New person", email, password: PASSWORD, confirm: PASSWORD, terms: "on" })), /REDIRECT \/onboarding/);
  assert.equal(await login(email, PASSWORD), "in");
});
