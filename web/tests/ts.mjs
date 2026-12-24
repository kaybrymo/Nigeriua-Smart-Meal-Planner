// Lets Node's own test runner load the app's TypeScript: adds the ".ts" the imports leave out, and "@/".
// Outside Next.js there is no request, so "next/headers" is a stand-in whose cookies and headers the test sets on globalThis.testCookies and testHeaders.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = pathToFileURL(fileURLToPath(new URL("../", import.meta.url))).href;
const js = (code) => ({ url: `data:text/javascript,${encodeURIComponent(code)}`, shortCircuit: true });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return js("export {}");
    if (specifier === "next/headers") return js("export const cookies = async () => ({ get: (n) => globalThis.testCookies?.[n] ? { value: globalThis.testCookies[n] } : undefined, set: (n, v) => { globalThis.testCookies = { ...globalThis.testCookies, [n]: v }; }, delete: (n) => { delete globalThis.testCookies?.[n]; } }); export const headers = async () => new Headers(globalThis.testHeaders)");
    if (specifier === "next/navigation") return js("export const redirect = (to) => { throw new Error('REDIRECT ' + to); }");
    if (specifier === "next/server") return next("next/server.js", context);
    const s = specifier.startsWith("@/") ? new URL(specifier.slice(2), root).href : specifier;
    if (/^(\.|file:)/.test(s) && !/\.[a-z]+$/.test(s)) {
      const url = new URL(`${s}.ts`, context.parentURL);
      if (existsSync(url)) return next(url.href, context);
    }
    return next(s, context);
  },
});
