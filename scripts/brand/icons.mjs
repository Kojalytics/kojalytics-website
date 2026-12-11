// Renders every logo file from the Koja Office K (scripts/brand/koja-k.svg, traced from the box):
//   src/app/icon.png (512), src/app/apple-icon.png (180), src/app/favicon.ico (16/32/48)   browser tab, home screen
//   public/icon.png (512)                         the logo Google shows for Kojalytics (ORGANIZATION_JSON_LD)
//   public/checkout/kojalytics-icon.png (512)     Stripe Checkout icon
//   public/checkout/kojalytics-logo.png (1060x240) Stripe Checkout logo: K + "Koja Office", as in the site header
//   public/office/koja-k-email.png (64)           the K in the head of our emails (shown at 32px)
// Usage: node scripts/brand/icons.mjs   (the logo with text needs Google Chrome and network for the font)

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const out = (p) => path.join(root, p);
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const svg = readFileSync(path.join(here, "koja-k.svg"));

// The K (328x340) centred on a white square of `size`, `scale` of its height; `radius` rounds the square (0 = none).
async function tile(size, { scale = 0.62, radius = 0 } = {}) {
  const h = Math.round(size * scale);
  const w = Math.round((h * 328) / 340);
  const mark = await sharp(svg, { density: Math.max(72, (72 * h) / 340) * 4 }).resize(w, h).png().toBuffer();
  const r = Math.round(size * radius);
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#fff"/></svg>`);
  return sharp(bg)
    .composite([{ input: mark, left: Math.round((size - w) / 2), top: Math.round((size - h) / 2) }])
    .png()
    .toBuffer();
}

// Browser tab: a rounded white tile, so the black K reads on light and dark tab bars.
const tab = await tile(512, { radius: 0.2 });
await sharp(tab).toFile(out("src/app/icon.png"));
// Home screen: iOS rounds the corners itself.
await sharp(await tile(180)).toFile(out("src/app/apple-icon.png"));

// ICO with embedded RGBA PNGs (all current browsers and Google read them). Small sizes get a bigger K.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(async (s) => sharp(await tile(256, { scale: s < 32 ? 0.74 : 0.66, radius: 0.2 })).resize(s, s).ensureAlpha().png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt8(0, e + 2);
  header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
writeFileSync(out("src/app/favicon.ico"), Buffer.concat([header, ...images]));

await sharp(await tile(512, { scale: 0.6 })).toFile(out("public/icon.png"));
await sharp(await tile(512, { scale: 0.56 })).toFile(out("public/checkout/kojalytics-icon.png"));
await sharp(await tile(256, { scale: 0.8 })).resize(64, 64).png().toFile(out("public/office/koja-k-email.png"));

// Logo with the word, set like .display in globals.css (Archivo 700, width 125).
const profile = mkdtempSync(path.join(tmpdir(), "kj-logo-"));
try {
  const html = path.join(profile, "logo.html");
  const png = path.join(profile, "logo.png");
  writeFileSync(
    html,
    `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,700&display=block">
<style>html,body{margin:0;width:1060px;height:240px;overflow:hidden;background:#fff}
div{height:240px;display:flex;align-items:center;gap:40px;padding-left:24px}
img{height:170px}
span{font-family:Archivo,sans-serif;font-weight:700;font-stretch:125%;font-variation-settings:"wdth" 125;font-size:118px;letter-spacing:-0.025em;color:#0e0e10;line-height:1}</style>
</head><body><div><img src="data:image/svg+xml;base64,${svg.toString("base64")}"><span>Koja Office</span></div></body></html>`,
  );
  execFileSync(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${profile}`,
    "--window-size=1060,240", "--virtual-time-budget=6000", `--screenshot=${png}`, `file://${html}`,
  ], { stdio: "ignore", timeout: 60_000 });
  await sharp(png).resize(1060, 240).png().toFile(out("public/checkout/kojalytics-logo.png"));
} finally {
  rmSync(profile, { recursive: true, force: true });
}
console.log("icons, Google logo, Stripe logo and email K written");
