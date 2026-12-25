// The logo is drawn in a few places that cannot share code. They must all be the same bowl.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import manifest from "../app/manifest";
import { LOGO } from "../lib/logo";

test("every copy of the logo is the same drawing", () => {
  for (const f of ["app/icon.svg", "public/icon.svg", "../app/src/main/res/drawable/ic_launcher_foreground.xml"]) {
    const text = readFileSync(f, "utf8");
    for (const part of [LOGO.food, LOGO.bowl, LOGO.foot]) assert.ok(text.includes(`"${part}"`), f);
  }
});

test("every icon the installed app asks for exists, one of them made for Android to cut", () => {
  const icons = manifest().icons ?? [];
  for (const i of icons) assert.ok(existsSync(`public${i.src}`), i.src);
  assert.ok(icons.some((i) => i.purpose === "maskable"));
});
