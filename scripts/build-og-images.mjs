import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

// Local-only: keep out of package.json so Liara deploys skip this native dep.
let createCanvas, loadImage, GlobalFonts;
try {
  ({ createCanvas, loadImage, GlobalFonts } = await import("@napi-rs/canvas"));
} catch {
  console.error("Install locally first: npm i -D @napi-rs/canvas");
  process.exit(1);
}

const root = process.cwd();
const outDir = path.join(root, "public/images/og");
const W = 1200;
const H = 630;

const fontCandidates = [
  "C:/Windows/Fonts/vazirmatn.ttf",
  "C:/Windows/Fonts/Vazirmatn-Regular.ttf",
  "C:/Windows/Fonts/Vazirmatn-Bold.ttf",
  "C:/Windows/Fonts/IRANSansX.ttf",
  "C:/Windows/Fonts/IRANSans.ttf",
  "C:/Windows/Fonts/tahomabd.ttf",
  "C:/Windows/Fonts/tahoma.ttf",
  "C:/Windows/Fonts/segoeuib.ttf",
  "C:/Windows/Fonts/segoeui.ttf",
];

let persianFamily = "sans-serif";
for (const file of fontCandidates) {
  if (!fs.existsSync(file)) continue;
  const name = path.basename(file, path.extname(file));
  try {
    GlobalFonts.registerFromPath(file, name);
    persianFamily = name;
    console.log(`font: ${name}`);
    break;
  } catch {
    /* try next */
  }
}

const markSvg = fs.readFileSync(path.join(root, "public/brand/pars-negar-mark-white.svg"));
const markPng = await sharp(markSvg, { density: 420 })
  .resize(300, 330, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
const mark = await loadImage(markPng);

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0b1f45");
  g.addColorStop(0.48, "#1e3a8a");
  g.addColorStop(1, "#1d4ed8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const glowR = ctx.createRadialGradient(930, 110, 20, 930, 110, 320);
  glowR.addColorStop(0, "rgba(96,165,250,0.32)");
  glowR.addColorStop(1, "rgba(30,58,138,0)");
  ctx.fillStyle = glowR;
  ctx.fillRect(0, 0, W, H);

  const glowL = ctx.createRadialGradient(180, 520, 10, 180, 520, 280);
  glowL.addColorStop(0, "rgba(147,197,253,0.14)");
  glowL.addColorStop(1, "rgba(11,31,69,0)");
  ctx.fillStyle = glowL;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "rgba(255,255,255,0.07)";
  for (let y = 40; y < H; y += 22) {
    for (let x = 640; x < W - 40; x += 22) {
      ctx.beginPath();
      ctx.arc(x, y, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 2;
  for (const [cx, cy, r] of [
    [170, 120, 170],
    [170, 120, 120],
    [1080, 520, 190],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawRtlText(ctx, text, x, y, { size, weight = "700", color, maxWidth }) {
  ctx.save();
  ctx.font = `${weight} ${size}px "${persianFamily}", "Segoe UI", Tahoma, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.direction = "rtl";
  if (maxWidth) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
  ctx.restore();
}

async function makeOg({ file, eyebrow, title, subtitle, accent }) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  drawBackground(ctx);
  ctx.drawImage(mark, 96, 150, 300, 330);

  const tx = 1088;
  drawRtlText(ctx, eyebrow, tx, 198, { size: 26, weight: "700", color: "#93c5fd", maxWidth: 620 });
  drawRtlText(ctx, title, tx, 300, { size: 78, weight: "800", color: "#ffffff", maxWidth: 620 });

  ctx.fillStyle = accent;
  ctx.fillRect(788, 332, 300, 4);

  drawRtlText(ctx, subtitle, tx, 398, { size: 28, weight: "600", color: "#dbeafe", maxWidth: 620 });

  ctx.save();
  ctx.font = `600 24px "Segoe UI", Tahoma, sans-serif`;
  ctx.fillStyle = "#bfdbfe";
  ctx.textAlign = "right";
  ctx.fillText("Pars Negar", tx, 468);
  ctx.font = `600 22px "Segoe UI", Tahoma, sans-serif`;
  ctx.fillStyle = "#93c5fd";
  ctx.fillText("pars-negar-co.ir", tx, 528);
  ctx.restore();

  const outPath = path.join(outDir, file);
  const png = canvas.toBuffer("image/png");
  await sharp(png).jpeg({ quality: 92, mozjpeg: true }).toFile(outPath);
  const meta = await sharp(outPath).metadata();
  console.log(`${file}: ${meta.width}x${meta.height}, ${fs.statSync(outPath).size} bytes`);
}

await fs.promises.mkdir(outDir, { recursive: true });

await makeOg({
  file: "default.jpg",
  eyebrow: "طراحی · چاپ · فناوری کسب‌وکار",
  title: "پارس نگار",
  subtitle: "از نیاز تا راهکار، از ایده تا اجرا",
  accent: "#93c5fd",
});

await makeOg({
  file: "beauty-salons.jpg",
  eyebrow: "طرح ویژه سالن‌های زیبایی",
  title: "پارس نگار",
  subtitle: "کاتالوگ دیجیتال و هویت بصری رایگان برای ۱۰ سالن",
  accent: "#e2b4a8",
});
