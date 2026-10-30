"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const COVER = "/images/covers/pages/services-final.webp";
const LAPTOP = [
  [0.48, 0.203],
  [0.727, 0.218],
  [0.708, 0.435],
  [0.46, 0.421],
] as const;
const PHONE = [
  [0.758, 0.33],
  [0.825, 0.335],
  [0.813, 0.536],
  [0.746, 0.526],
] as const;

type Point = { x: number; y: number };

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function line(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  roundedRect(ctx, x, y, w, h, Math.min(h / 2, 8));
  ctx.fill();
}

function paintLaptopPage(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const sectionHeight = height / 3;
  const blue = "#246bd0";
  const navy = "#173b72";
  const pale = "#eaf2fc";
  ctx.fillStyle = "#f7faff";
  ctx.fillRect(0, 0, width, height);

  for (let section = 0; section < 3; section += 1) {
    const y = section * sectionHeight;
    ctx.fillStyle = "#f7faff";
    ctx.fillRect(0, y, width, sectionHeight);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, y, width, 42);
    ctx.fillStyle = blue;
    ctx.beginPath();
    ctx.arc(24, y + 21, 8, 0, Math.PI * 2);
    ctx.fill();
    line(ctx, 42, y + 16, 82, 8, "#c7d7ec");
    line(ctx, width - 95, y + 14, 72, 15, blue);

    if (section === 0) {
      line(ctx, 30, y + 72, 142, 12, navy);
      line(ctx, 30, y + 96, 105, 8, "#8ea4c2");
      line(ctx, 30, y + 112, 124, 8, "#b7c7dc");
      roundedRect(ctx, 30, y + 140, 98, 24, 7);
      ctx.fillStyle = blue;
      ctx.fill();
      roundedRect(ctx, 225, y + 65, width - 255, 123, 12);
      const gradient = ctx.createLinearGradient(225, y + 65, width - 30, y + 188);
      gradient.addColorStop(0, "#dcecff");
      gradient.addColorStop(1, "#7eafea");
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(width - 90, y + 118, 31, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i += 1) {
        roundedRect(ctx, 30 + i * 175, y + 210, 155, 66, 8);
        ctx.fillStyle = "#fff";
        ctx.fill();
        line(ctx, 44 + i * 175, y + 226, 72, 7, blue);
        line(ctx, 44 + i * 175, y + 242, 112, 6, "#c5d3e6");
        line(ctx, 44 + i * 175, y + 256, 92, 6, "#d7e1ee");
      }
    } else if (section === 1) {
      line(ctx, 30, y + 70, 124, 12, navy);
      line(ctx, 30, y + 94, 174, 7, "#a9bad0");
      for (let i = 0; i < 4; i += 1) {
        const x = 30 + i * 145;
        roundedRect(ctx, x, y + 122, 128, 136, 9);
        ctx.fillStyle = "#fff";
        ctx.fill();
        roundedRect(ctx, x + 10, y + 132, 108, 65, 6);
        ctx.fillStyle = ["#cde2fb", "#d8e8f7", "#c0dcfa", "#e0edfa"][i];
        ctx.fill();
        line(ctx, x + 12, y + 210, 78, 7, navy);
        line(ctx, x + 12, y + 228, 100, 6, "#a9bad0");
        line(ctx, x + 12, y + 242, 64, 6, blue);
      }
    } else {
      line(ctx, 30, y + 70, 155, 12, navy);
      roundedRect(ctx, 30, y + 100, width - 60, 154, 10);
      ctx.fillStyle = "#fff";
      ctx.fill();
      for (let i = 0; i < 5; i += 1) {
        const bx = 65 + i * 93;
        const bh = 38 + [32, 66, 48, 91, 70][i];
        roundedRect(ctx, bx, y + 224 - bh, 38, bh, 5);
        ctx.fillStyle = ["#8db9ed", "#3f83db", "#9dc5ef", "#2c69c1", "#6ca5e8"][i];
        ctx.fill();
      }
      for (let i = 0; i < 3; i += 1) {
        roundedRect(ctx, 30 + i * 175, y + 272, 155, 30, 6);
        ctx.fillStyle = pale;
        ctx.fill();
        line(ctx, 42 + i * 175, y + 283, 84, 7, blue);
      }
    }
  }
}

function paintPhonePage(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const sectionHeight = height / 3;
  ctx.fillStyle = "#f7faff";
  ctx.fillRect(0, 0, width, height);
  for (let section = 0; section < 3; section += 1) {
    const y = section * sectionHeight;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, y, width, 34);
    ctx.fillStyle = "#2875d6";
    ctx.beginPath();
    ctx.arc(18, y + 17, 6, 0, Math.PI * 2);
    ctx.fill();
    line(ctx, width - 48, y + 14, 32, 6, "#b8c9df");
    if (section === 0) {
      roundedRect(ctx, 9, y + 48, width - 18, 108, 9);
      ctx.fillStyle = "#e5f0ff";
      ctx.fill();
      line(ctx, 19, y + 66, width * 0.62, 8, "#173b72");
      line(ctx, 19, y + 82, width * 0.48, 6, "#8ca4c3");
      roundedRect(ctx, 19, y + 104, width * 0.42, 20, 6);
      ctx.fillStyle = "#2875d6";
      ctx.fill();
      for (let i = 0; i < 2; i += 1) {
        roundedRect(ctx, 9 + i * (width / 2), y + 170, width / 2 - 14, 86, 7);
        ctx.fillStyle = "#fff";
        ctx.fill();
        line(ctx, 18 + i * (width / 2), y + 187, width * 0.28, 7, "#4689dc");
        line(ctx, 18 + i * (width / 2), y + 205, width * 0.31, 6, "#bdcce0");
        line(ctx, 18 + i * (width / 2), y + 221, width * 0.25, 6, "#d3deec");
      }
    } else if (section === 1) {
      line(ctx, 12, y + 51, width * 0.66, 9, "#173b72");
      for (let i = 0; i < 3; i += 1) {
        roundedRect(ctx, 9, y + 76 + i * 68, width - 18, 56, 7);
        ctx.fillStyle = "#fff";
        ctx.fill();
        roundedRect(ctx, 16, y + 84 + i * 68, 45, 40, 5);
        ctx.fillStyle = ["#dcecff", "#c7def9", "#e6effa"][i];
        ctx.fill();
        line(ctx, 70, y + 91 + i * 68, width * 0.44, 7, "#568bd1");
        line(ctx, 70, y + 107 + i * 68, width * 0.55, 6, "#cad6e5");
      }
    } else {
      for (let i = 0; i < 4; i += 1) {
        roundedRect(ctx, 10, y + 52 + i * 51, width - 20, 40, 6);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(26, y + 72 + i * 51, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#75a8e5";
        ctx.fill();
        line(ctx, 40, y + 66 + i * 51, width * 0.52, 6, "#7991b1");
        line(ctx, 40, y + 78 + i * 51, width * 0.37, 5, "#cbd7e6");
      }
      roundedRect(ctx, 23, y + 270, width - 46, 22, 7);
      ctx.fillStyle = "#2875d6";
      ctx.fill();
    }
  }
}

function mapPoint(point: readonly [number, number], width: number, height: number, imageWidth: number, imageHeight: number): Point {
  const scale = Math.max(width / imageWidth, height / imageHeight);
  const drawnWidth = imageWidth * scale;
  const drawnHeight = imageHeight * scale;
  return { x: (width - drawnWidth) / 2 + point[0] * drawnWidth, y: (height - drawnHeight) / 2 + point[1] * drawnHeight };
}

function projectPoint(quad: Point[], u: number, v: number): Point {
  const [a, b, c, d] = quad;
  const dx1 = b.x - c.x;
  const dx2 = d.x - c.x;
  const dx3 = a.x - b.x + c.x - d.x;
  const dy1 = b.y - c.y;
  const dy2 = d.y - c.y;
  const dy3 = a.y - b.y + c.y - d.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = determinant ? (dx3 * dy2 - dx2 * dy3) / determinant : 0;
  const h = determinant ? (dx1 * dy3 - dx3 * dy1) / determinant : 0;
  const denominator = g * u + h * v + 1;
  const x = (a.x + (b.x - a.x + g * b.x) * u + (d.x - a.x + h * d.x) * v) / denominator;
  const y = (a.y + (b.y - a.y + g * b.y) * u + (d.y - a.y + h * d.y) * v) / denominator;
  return {
    x,
    y,
  };
}

function warpTriangle(
  ctx: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  src: [Point, Point, Point],
  dst: [Point, Point, Point],
  ratio: number,
) {
  const [s0, s1, s2] = src;
  const [d0, d1, d2] = dst;
  const sx1 = s1.x - s0.x;
  const sy1 = s1.y - s0.y;
  const sx2 = s2.x - s0.x;
  const sy2 = s2.y - s0.y;
  const determinant = sx1 * sy2 - sx2 * sy1;
  if (!determinant) return;
  const dx1 = d1.x - d0.x;
  const dy1 = d1.y - d0.y;
  const dx2 = d2.x - d0.x;
  const dy2 = d2.y - d0.y;
  const a = (dx1 * sy2 - dx2 * sy1) / determinant;
  const c = (dx2 * sx1 - dx1 * sx2) / determinant;
  const b = (dy1 * sy2 - dy2 * sy1) / determinant;
  const d = (dy2 * sx1 - dy1 * sx2) / determinant;
  const e = d0.x - a * s0.x - c * s0.y;
  const f = d0.y - b * s0.x - d * s0.y;

  ctx.save();
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.beginPath();
  ctx.moveTo(d0.x, d0.y);
  ctx.lineTo(d1.x, d1.y);
  ctx.lineTo(d2.x, d2.y);
  ctx.closePath();
  ctx.clip();
  ctx.setTransform(ratio * a, ratio * b, ratio * c, ratio * d, ratio * e, ratio * f);
  ctx.drawImage(image, 0, 0);
  ctx.restore();
}

function warpScreen(ctx: CanvasRenderingContext2D, screen: HTMLCanvasElement, quad: Point[], ratio: number) {
  const columns = 8;
  const rows = 7;
  const sourcePoint = (u: number, v: number): Point => ({ x: u * screen.width, y: v * screen.height });
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const u0 = col / columns;
      const u1 = (col + 1) / columns;
      const v0 = row / rows;
      const v1 = (row + 1) / rows;
      const s00 = sourcePoint(u0, v0);
      const s10 = sourcePoint(u1, v0);
      const s11 = sourcePoint(u1, v1);
      const s01 = sourcePoint(u0, v1);
      const d00 = projectPoint(quad, u0, v0);
      const d10 = projectPoint(quad, u1, v0);
      const d11 = projectPoint(quad, u1, v1);
      const d01 = projectPoint(quad, u0, v1);
      warpTriangle(ctx, screen, [s00, s10, s11], [d00, d10, d11], ratio);
      warpTriangle(ctx, screen, [s00, s11, s01], [d00, d11, d01], ratio);
    }
  }
}

export function ServicesHeroArtwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !host || !ctx) return;

    const cover = new window.Image();
    cover.src = COVER;
    const laptop = document.createElement("canvas");
    laptop.width = 640;
    laptop.height = 1280;
    const phone = document.createElement("canvas");
    phone.width = 240;
    phone.height = 960;
    const laptopPage = document.createElement("canvas");
    laptopPage.width = laptop.width;
    laptopPage.height = 960;
    const phonePage = document.createElement("canvas");
    phonePage.width = phone.width;
    phonePage.height = 720;
    const laptopViewport = document.createElement("canvas");
    laptopViewport.width = laptop.width;
    laptopViewport.height = laptopPage.height / 3;
    const phoneViewport = document.createElement("canvas");
    phoneViewport.width = phone.width;
    phoneViewport.height = phonePage.height / 3;
    const laptopCtx = laptop.getContext("2d");
    const phoneCtx = phone.getContext("2d");
    const laptopPageCtx = laptopPage.getContext("2d");
    const phonePageCtx = phonePage.getContext("2d");
    const laptopViewportCtx = laptopViewport.getContext("2d");
    const phoneViewportCtx = phoneViewport.getContext("2d");
    if (!laptopCtx || !phoneCtx || !laptopPageCtx || !phonePageCtx || !laptopViewportCtx || !phoneViewportCtx) return;
    paintLaptopPage(laptopPageCtx, laptop.width, laptopPage.height);
    paintPhonePage(phonePageCtx, phone.width, phonePage.height);
    laptopCtx.drawImage(laptopPage, 0, 0);
    laptopCtx.drawImage(laptopPage, 0, 0, laptop.width, laptopPage.height / 3, 0, laptopPage.height, laptop.width, laptopPage.height / 3);
    phoneCtx.drawImage(phonePage, 0, 0);
    phoneCtx.drawImage(phonePage, 0, 0, phone.width, phonePage.height / 3, 0, phonePage.height, phone.width, phonePage.height / 3);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let startedAt = performance.now();
    let visible = true;
    let hovered = false;
    let ready = false;
    let disposed = false;
    let lastPaint = 0;

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
    };

    const renderScreen = (quad: Point[], page: HTMLCanvasElement, viewport: HTMLCanvasElement, viewportCtx: CanvasRenderingContext2D, duration: number, time: number) => {
      const segmentHeight = viewport.height;
      const scrollDistance = page.height - segmentHeight;
      const offset = reduceMotion.matches ? 0 : ((time % duration) / duration) * scrollDistance;
      viewportCtx.clearRect(0, 0, viewport.width, viewport.height);
      const firstHeight = Math.min(segmentHeight, page.height - offset);
      viewportCtx.drawImage(page, 0, offset, page.width, firstHeight, 0, 0, page.width, firstHeight);
      if (firstHeight < segmentHeight) {
        viewportCtx.drawImage(page, 0, 0, page.width, segmentHeight - firstHeight, 0, firstHeight, page.width, segmentHeight - firstHeight);
      }
      warpScreen(ctx, viewport, quad, ratio);
    };

    const paint = (time: number) => {
      if (disposed || !cover.complete || !cover.naturalWidth || !width || !height) return;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const scale = Math.max(width / cover.naturalWidth, height / cover.naturalHeight);
      const drawWidth = cover.naturalWidth * scale;
      const drawHeight = cover.naturalHeight * scale;
      const offsetX = (width - drawWidth) / 2;
      const offsetY = (height - drawHeight) / 2;
      ctx.drawImage(cover, offsetX, offsetY, drawWidth, drawHeight);
      const laptopQuad = LAPTOP.map((point) => mapPoint(point, width, height, cover.naturalWidth, cover.naturalHeight));
      const phoneQuad = PHONE.map((point) => mapPoint(point, width, height, cover.naturalWidth, cover.naturalHeight));
      renderScreen(laptopQuad, laptop, laptopViewport, laptopViewportCtx, 36_000, time - startedAt);
      renderScreen(phoneQuad, phone, phoneViewport, phoneViewportCtx, 29_000, time - startedAt);
      if (!ready) {
        canvas.style.opacity = "1";
        ready = true;
      }
    };

    const tick = (time: number) => {
      frame = 0;
      if (!visible || hovered || document.hidden) return;
      if (time - lastPaint >= 40 || !ready) {
        paint(time);
        lastPaint = time;
      }
      if (!reduceMotion.matches) frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || disposed || !visible || hovered || document.hidden) return;
      if (reduceMotion.matches) paint(performance.now());
      else frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const visibilityChange = () => (document.hidden ? stop() : start());
    const motionChange = () => {
      stop();
      startedAt = performance.now();
      start();
    };
    const pointerEnter = () => { hovered = true; stop(); };
    const pointerLeave = () => { hovered = false; start(); };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    });
    intersection.observe(host);
    host.addEventListener("pointerenter", pointerEnter);
    host.addEventListener("pointerleave", pointerLeave);
    document.addEventListener("visibilitychange", visibilityChange);
    reduceMotion.addEventListener("change", motionChange);
    resize();
    cover.onload = () => { startedAt = performance.now(); start(); };
    if (cover.complete) start();

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      intersection.disconnect();
      host.removeEventListener("pointerenter", pointerEnter);
      host.removeEventListener("pointerleave", pointerLeave);
      document.removeEventListener("visibilitychange", visibilityChange);
      reduceMotion.removeEventListener("change", motionChange);
    };
  }, []);

  return (
    <div ref={hostRef} style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "inherit" }}>
      <Image src={COVER} alt="" fill priority quality={90} sizes="(max-width: 768px) 100vw, 48vw" style={{ objectFit: "cover" }} />
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, transition: "opacity 250ms ease" }} />
    </div>
  );
}
