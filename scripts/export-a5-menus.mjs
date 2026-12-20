/**
 * A5 landscape menu PNGs at 300 DPI (2480 × 1748 px).
 * Usage: node scripts/export-a5-menus.mjs [baseUrl]
 * Default baseUrl: http://127.0.0.1:3000 (run npm run dev first) or set SITE=https://www.sipandbite.site
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const base =
  process.argv[2] ||
  process.env.SITE ||
  process.env.APP_URL ||
  "http://127.0.0.1:3000";

const outDir =
  process.env.OUT_DIR ||
  path.join(process.env.USERPROFILE || process.env.HOME || root, "Downloads", "Sip-and-Bite-print-assets", "a5-menus");

const chromeCandidates = [
  process.env.CHROME_PATH,
  `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
  `${process.env["ProgramFiles(x86)"]}\\Google\\Chrome\\Application\\chrome.exe`,
].filter(Boolean);

const chrome = chromeCandidates.find((p) => p && fs.existsSync(p));
if (!chrome) {
  console.error("Chrome not found. Set CHROME_PATH.");
  process.exit(1);
}

/** A5 landscape @ 300 DPI */
const WIDTH = 2480;
const HEIGHT = 1748;
/** 96 CSS px × 3.125 ≈ 300 DPI */
const CSS_W = 794;
const CSS_H = 559;
const SCALE = 3.125;
const PAPER = "15988452"; // #F3EDE4

const sheets = [
  { sheet: "combos1", file: "Sip-and-Bite-menu-combos-1.png", route: "/flyer?image=1&sheet=combos1" },
  { sheet: "combos2", file: "Sip-and-Bite-menu-combos-2.png", route: "/flyer?image=1&sheet=combos2" },
  { sheet: "plates", file: "Sip-and-Bite-menu-plates.png", route: "/flyer?image=1&sheet=plates" },
  { sheet: "drinks", file: "Sip-and-Bite-menu-drinks.png", route: "/flyer?image=1&sheet=drinks" },
  { sheet: "momo", file: "Sip-and-Bite-menu-momo.png", route: "/flyer?image=1&sheet=momo" },
];

fs.mkdirSync(outDir, { recursive: true });

const baseTrim = base.replace(/\/$/, "");

for (const { sheet, file, route } of sheets) {
  const url = `${baseTrim}${route}`;
  const dest = path.join(outDir, file);
  console.log(`Exporting ${sheet} → ${dest}`);
  try {
    execFileSync(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        `--window-size=${CSS_W},${CSS_H}`,
        `--force-device-scale-factor=${SCALE}`,
        `--default-background-color=${PAPER}`,
        "--virtual-time-budget=15000",
        "--run-all-compositor-stages-before-draw",
        `--screenshot=${dest}`,
        url,
      ],
      { stdio: "inherit", timeout: 120000 },
    );
    const stat = fs.statSync(dest);
    console.log(`  OK ${(stat.size / 1024).toFixed(0)} KB\n`);
  } catch (err) {
    console.error(`  Failed ${sheet}:`, err.message);
    process.exitCode = 1;
  }
}

console.log(`Done. ${sheets.length} A5 PNGs in:\n${outDir}`);
console.log(`Expected pixel size: ${WIDTH}×${HEIGHT} (A5 landscape @ 300 DPI)`);