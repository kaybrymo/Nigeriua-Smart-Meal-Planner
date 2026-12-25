// Makes the website and Android app icons from app/icon.svg. Run it again after changing the logo: node scripts/make-icons.mjs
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
await png(square, 512).flatten({ background: "#1f4a33" }).toFile("public/icon-maskable-512.png");

// The Android app's icons for phones older than Android 8. Newer ones draw res/drawable/ic_launcher_foreground.xml.
const round = svg.replace(/ rx="\d+"/, ' rx="32"');
for (const [screen, size] of [["mdpi", 48], ["hdpi", 72], ["xhdpi", 96], ["xxhdpi", 144], ["xxxhdpi", 192]]) {
  for (const [name, source] of [["ic_launcher", svg], ["ic_launcher_round", round]]) {
    await png(source, size).webp({ lossless: true }).toFile(`../app/src/main/res/mipmap-${screen}/${name}.webp`);
  }
}
