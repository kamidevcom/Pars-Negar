"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BUSINESS_CARD_MATERIALS } from "@/components/services/business-card-materials-data";
import { useBusinessCardMaterialPrice } from "@/components/services/business-card-material-price";
import styles from "./business-card-materials.module.css";

const LENS_SIZE = 156;
const ZOOM = 2.55;

type LensState = {
  visible: boolean;
  x: number;
  y: number;
  bgWidth: number;
  bgHeight: number;
};

const HIDDEN_LENS: LensState = {
  visible: false,
  x: 0,
  y: 0,
  bgWidth: 0,
  bgHeight: 0,
};

export function BusinessCardMaterials() {
  const { selected, selectedId, setSelectedId } = useBusinessCardMaterialPrice();
  const frameRef = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<LensState>(HIDDEN_LENS);
  const [canZoom, setCanZoom] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setCanZoom(media.matches && !motion.matches);
    sync();
    media.addEventListener("change", sync);
    motion.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    setLens(HIDDEN_LENS);
  }, [selected.id]);

  function updateLens(clientX: number, clientY: number) {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    const y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
    setLens({
      visible: true,
      x,
      y,
      bgWidth: rect.width * ZOOM,
      bgHeight: rect.height * ZOOM,
    });
  }

  return (
    <section className={styles.showcase} aria-label="جنس‌های کارت ویزیت">
      <p className={styles.eyebrow}>
        <span className={styles.eyebrowDot} aria-hidden="true" />
        جنس کارت
      </p>

      <div className={styles.panel}>
        <div className={styles.previewColumn}>
          <div className={styles.stage}>
            <div
              className={`${styles.cardShell}${lens.visible ? ` ${styles.cardShellZooming}` : ""}`}
              aria-live="polite"
            >
              <div
                ref={frameRef}
                className={`${styles.imageFrame}${canZoom ? ` ${styles.imageFrameZoomable}` : ""}`}
                onMouseEnter={(event) => {
                  if (!canZoom) return;
                  updateLens(event.clientX, event.clientY);
                }}
                onMouseMove={(event) => {
                  if (!canZoom) return;
                  updateLens(event.clientX, event.clientY);
                }}
                onMouseLeave={() => setLens(HIDDEN_LENS)}
              >
                <Image
                  key={selected.id}
                  src={selected.imageSrc}
                  alt={selected.imageAlt}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1200px) 640px, 800px"
                  className={styles.previewImage}
                  quality={95}
                  priority
                />

                {canZoom && lens.visible ? (
                  <span
                    className={styles.lens}
                    style={{
                      width: LENS_SIZE,
                      height: LENS_SIZE,
                      left: lens.x - LENS_SIZE / 2,
                      top: lens.y - LENS_SIZE / 2,
                      backgroundImage: `url(${selected.imageSrc})`,
                      backgroundSize: `${lens.bgWidth}px ${lens.bgHeight}px`,
                      backgroundPosition: `${-lens.x * ZOOM + LENS_SIZE / 2}px ${-lens.y * ZOOM + LENS_SIZE / 2}px`,
                    }}
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            </div>
            {canZoom ? (
              <p className={styles.zoomHint}>برای دیدن بافت، نشانگر را روی تصویر حرکت دهید</p>
            ) : null}
          </div>

          <div className={styles.caption}>
            <p className={styles.activeTitle}>{selected.title}</p>
            <p className={styles.activeDescription}>{selected.description}</p>
          </div>
        </div>

        <div
          className={styles.thumbs}
          role="listbox"
          aria-label="انتخاب جنس کارت ویزیت"
          aria-activedescendant={`material-thumb-${selectedId}`}
        >
          {BUSINESS_CARD_MATERIALS.map((material) => {
            const isActive = material.id === selectedId;
            return (
              <button
                key={material.id}
                id={`material-thumb-${material.id}`}
                type="button"
                role="option"
                aria-label={material.title}
                aria-selected={isActive}
                className={`${styles.thumb}${isActive ? ` ${styles.thumbActive}` : ""}`}
                onClick={() => setSelectedId(material.id)}
              >
                <span className={styles.thumbBadge}>{material.badge}</span>
                <span className={styles.thumbMedia}>
                  <Image
                    src={material.imageSrc}
                    alt=""
                    fill
                    sizes="96px"
                    className={styles.thumbImage}
                    quality={90}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
