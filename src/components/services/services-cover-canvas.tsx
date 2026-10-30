"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./services-cover-canvas.module.css";

const objects = [
  { name: "website", x: .50, y: .43, size: .49, phase: 0, depth: 1 },
  { name: "logo", x: .18, y: .25, size: .30, phase: 1.3, depth: 1.5 },
  { name: "management", x: .81, y: .25, size: .30, phase: 2.5, depth: .8 },
  { name: "business-card", x: .19, y: .73, size: .32, phase: 3.5, depth: 1.8 },
  { name: "automation", x: .51, y: .82, size: .26, phase: 4.4, depth: 1.3 },
  { name: "print", x: .81, y: .73, size: .32, phase: 5.2, depth: 1.6 },
];

export function ServicesCoverCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let frame = 0;
    let visible = true;
    let width = 0;
    let height = 0;
    let lastTime = 0;
    let elapsed = 0;
    let previous = 0;
    let pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const images: HTMLImageElement[] = [];

    function draw(time: number) {
      if (!width || !height || images.length !== objects.length) return;
      context!.clearRect(0, 0, width, height);
      const still = motion.matches;
      pointer = {
        x: still ? 0 : pointer.x + (target.x - pointer.x) * .05,
        y: still ? 0 : pointer.y + (target.y - pointer.y) * .05,
      };
      objects.forEach((object, index) => {
        const image = images[index];
        const wave = still ? 0 : Math.sin(time * .0008 + object.phase);
        const size = Math.min(width * object.size, height * .59);
        const ratio = image.naturalWidth / image.naturalHeight;
        const w = ratio >= 1 ? size : size * ratio;
        const h = ratio >= 1 ? size / ratio : size;
        const x = width * object.x + pointer.x * object.depth * 9;
        const y = height * object.y + wave * 8 * object.depth + pointer.y * object.depth * 6;
        context!.save();
        context!.translate(x, height * .96);
        context!.scale(1, .17);
        const shadow = context!.createRadialGradient(0, 0, 0, 0, 0, size * .34);
        shadow.addColorStop(0, "rgba(37,91,153,.09)");
        shadow.addColorStop(1, "rgba(37,91,153,0)");
        context!.fillStyle = shadow;
        context!.beginPath();
        context!.arc(0, 0, size * .34, 0, Math.PI * 2);
        context!.fill();
        context!.restore();
        context!.save();
        context!.translate(x, y);
        context!.rotate(still ? 0 : wave * .035 + pointer.x * .025);
        context!.scale(1 + pointer.x * object.depth * .012, 1 + wave * .012);
        context!.drawImage(image, -w / 2, -h / 2, w, h);
        context!.restore();
      });
    }

    function tick(now: number) {
      frame = 0;
      if (disposed || !visible || document.hidden || motion.matches) return;
      if (now - previous >= 1000 / 30) {
        elapsed += lastTime ? Math.min(now - lastTime, 64) : 0;
        lastTime = now;
        previous = now;
        draw(elapsed);
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      draw(elapsed);
      if (!disposed && visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const rect = canvas!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(elapsed);
    }
    function move(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      target.x = (event.clientX - rect.left) / rect.width * 2 - 1;
      target.y = (event.clientY - rect.top) / rect.height * 2 - 1;
    }
    function reset() { target.x = 0; target.y = 0; }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(canvas);
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);

    Promise.all(objects.map((object) => new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = `/images/service-icons/${object.name}.webp`;
    }))).then((loaded) => {
      if (disposed) return;
      images.push(...loaded);
      resize();
      setReady(true);
      sync();
    }).catch(() => { /* Keep the static cover if a layer cannot load. */ });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className={styles.cover} aria-hidden="true">
      <Image src="/images/covers/services-header-hq.webp" alt="" fill sizes="(max-width: 768px) 100vw, 48vw" className={`${styles.fallback} ${ready ? styles.hidden : ""}`} />
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
