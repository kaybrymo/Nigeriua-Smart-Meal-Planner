// Lets Node's own test runner load the app's TypeScript: adds the ".ts" the imports leave out, and "@/".
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = pathToFileURL(fileURLToPath(new URL("../", import.meta.url))).href;
registerHooks({
  resolve(specifier, context, next) {
    const s = specifier.startsWith("@/") ? new URL(specifier.slice(2), root).href : specifier;
    if (/^(\.|file:)/.test(s) && !/\.[a-z]+$/.test(s)) {
      const url = new URL(`${s}.ts`, context.parentURL);
      if (existsSync(url)) return next(url.href, context);
    }
    return next(s, context);
  },
});
