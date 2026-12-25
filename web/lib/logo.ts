/**
 * The logo: a bowl of swallow with a band of triangles and diamonds, on a 64 by 64 grid. The pattern is cut out of the
 * bowl, so whatever is behind shows through it. app/icon.svg is the master for the icon files: after changing the shape
 * here and there, run node scripts/make-icons.mjs. tests/logo.test.ts checks that every copy still matches.
 */
export const LOGO = {
  food: "M17 26.5a15 13.5 0 0 1 30 0z",
  bowl: "M10.5 29h43a21.5 21.5 0 0 1-43 0z"
    + "M11.5 32.5h8.2l-4.1 5.6zM19.7 32.5h8.2l-4.1 5.6zM27.9 32.5h8.2l-4.1 5.6zM36.1 32.5h8.2l-4.1 5.6zM44.3 32.5h8.2l-4.1 5.6z"
    + "M23.8 38.8l3.3 3.7-3.3 3.7-3.3-3.7zM32 38.8l3.3 3.7-3.3 3.7-3.3-3.7zM40.2 38.8l3.3 3.7-3.3 3.7-3.3-3.7z",
  foot: "M25 48.5h14v3a2.5 2.5 0 0 1-2.5 2.5h-9a2.5 2.5 0 0 1-2.5-2.5z",
  green: "#1f4a33", greenOnDark: "#2b6446", lime: "#c8ee55", cream: "#f2f1ea",
};
