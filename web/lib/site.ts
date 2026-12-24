/** Public facts about the site, used by the landing page, link previews and the README. */
// Your own address if set, otherwise the one Vercel gives the deployment, otherwise the local server.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : "http://localhost:3000")).replace(/\/$/, "");
export const GITHUB_URL = "https://github.com/kaybrymo/Nigeriua-Smart-Meal-Planner";
export const SITE_TAGLINE = "Plan a week of Nigerian meals, the shopping list and the kitchen, in one free app.";
