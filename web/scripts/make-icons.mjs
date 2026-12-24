// Makes the PNG app icons from app/icon.svg. Run it again after changing the logo: node scripts/make-icons.mjs
// (sharp comes with Next.js.)
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile("app/icon.svg", "utf8");
const png = (source, size) => sharp(Buffer.from(source), { density: (72 * size) / 64 }).resize(size, size).png({ compressionLevel: 9 });

// iPhones round the corners themselves and paint see-through corners black, so this one is a full square.
const square = svg.replace(/ rx="\d+"/, "");
if (square === svg) throw new Error("app/icon.svg no longer has a rounded background: check the apple icon by eye.");
await png(square, 180).flatten({ background: "#1f4a33" }).toFile("app/apple-icon.png");
await png(svg, 192).toFile("public/icon-192.png");
await png(svg, 512).toFile("public/icon-512.png");
