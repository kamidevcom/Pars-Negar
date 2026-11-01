import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "public/images/og");
const markSvg = fs.readFileSync(path.join(root, "public/brand/pars-negar-mark-white.svg"));
const generated = path.join(
  process.env.USERPROFILE || "",
  ".cursor/projects/d-Pars-Negar/assets/pars-negar-og-default.jpg",
);

const markPng = await sharp(markSvg)
  .resize(280, 310, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
const markB64 = markPng.toString("base64");

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function makeOg({ file, title, subtitle, eyebrow, accent }) {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1f45"/>
      <stop offset="45%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#2563eb"/>
    </linearGradient>
    <linearGradient id="glow" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#1e3a8a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.04"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1040" cy="90" r="220" fill="url(#glow)"/>
  <circle cx="160" cy="540" r="180" fill="#93c5fd" fill-opacity="0.08"/>
  <circle cx="980" cy="520" r="120" fill="#fff" fill-opacity="0.04"/>
  <rect x="54" y="54" width="1092" height="522" rx="36" fill="url(#card)" stroke="#ffffff22" stroke-width="2"/>
  <image href="data:image/png;base64,${markB64}" x="110" y="160" width="250" height="280"/>
  <text x="1080" y="180" text-anchor="end" font-family="Segoe UI, Tahoma, Arial, sans-serif" font-size="28" font-weight="700" fill="#93c5fd">${escapeXml(eyebrow)}</text>
  <text x="1080" y="290" text-anchor="end" font-family="Segoe UI, Tahoma, Arial, sans-serif" font-size="72" font-weight="800" fill="#ffffff">${escapeXml(title)}</text>
  <rect x="760" y="320" width="320" height="4" rx="2" fill="${accent}"/>
  <text x="1080" y="390" text-anchor="end" font-family="Segoe UI, Tahoma, Arial, sans-serif" font-size="30" font-weight="600" fill="#dbeafe">${escapeXml(subtitle)}</text>
  <text x="1080" y="450" text-anchor="end" font-family="Segoe UI, Tahoma, Arial, sans-serif" font-size="24" font-weight="600" fill="#bfdbfe">Pars Negar</text>
  <text x="1080" y="530" text-anchor="end" font-family="Segoe UI, Tahoma, Arial, sans-serif" font-size="22" font-weight="600" fill="#93c5fd">pars-negar-co.ir</text>
</svg>`;

  const outPath = path.join(outDir, file);
  await sharp(Buffer.from(svg)).jpeg({ quality: 90, mozjpeg: true }).toFile(outPath);
  const meta = await sharp(outPath).metadata();
  console.log(`${file}: ${meta.width}x${meta.height}, ${fs.statSync(outPath).size} bytes`);
}

await fs.promises.mkdir(outDir, { recursive: true });

await makeOg({
  file: "default.jpg",
  eyebrow: "طراحی · چاپ · فناوری کسب‌وکار",
  title: "پارس نگار",
  subtitle: "از نیاز تا راهکار، از ایده تا اجرا",
  accent: "#f4d9a8",
});

await makeOg({
  file: "beauty-salons.jpg",
  eyebrow: "طرح ویژه سالن‌های زیبایی",
  title: "۱۰ جایگاه رایگان",
  subtitle: "کاتالوگ دیجیتال و هویت بصری",
  accent: "#e2b4a8",
});

if (fs.existsSync(generated)) {
  const preview = path.join(outDir, "default-ai-reference.jpg");
  await sharp(generated)
    .resize(1200, 630, { fit: "cover", position: "centre" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(preview);
  console.log(`saved AI reference preview: ${preview}`);
}
