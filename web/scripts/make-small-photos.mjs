// Makes the small copy of each dish photo that lists and search use. Run it after adding a photo to public/food:
//   node scripts/make-small-photos.mjs
// sharp comes with Next.js, so nothing extra is installed.
import { existsSync } from "node:fs";
import { mkdir, readdir } from "node:fs/promises";
import sharp from "sharp";

const from = new URL("../public/food/", import.meta.url).pathname, to = `${from}small/`;
await mkdir(to, { recursive: true });
for (const f of (await readdir(from)).filter((x) => x.endsWith(".webp") && !existsSync(to + x)))
  await sharp(from + f).resize(168, 168, { fit: "outside" }).webp({ quality: 55, effort: 6 }).toFile(to + f);
