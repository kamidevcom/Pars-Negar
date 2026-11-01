import type { BrandPaletteId } from "./salon-content";

const marks: Record<BrandPaletteId, React.ReactNode> = {
  rose: (
    <>
      <path d="M14.5 17.5c0 8.5 4.2 13.5 9.5 13.5s9.5-5 9.5-13.5c-3.2 2.2-6.4 2.2-9.5 0-3.1 2.2-6.3 2.2-9.5 0Z" fill="var(--brand-accent)" fillOpacity="0.35" />
      <path d="M18.5 17.8C19 12.5 21.5 9 24 9s5 3.5 5.5 8.8" />
      <path d="M21.5 15.5c.8-2 1.6-3 2.5-3s1.7 1 2.5 3" />
      <path d="M24 31v9" />
      <path d="M24 37.5c-3.6 0-6.6-1.9-7.6-4.8 3.6 0 6.6 1.9 7.6 4.8Z" fill="var(--brand-accent)" stroke="none" />
      <path d="M24 35.5c3 0 5.6-1.6 6.5-4.1-3 0-5.6 1.6-6.5 4.1Z" fill="var(--brand-accent)" stroke="none" />
    </>
  ),
  navy: (
    <>
      <path d="M13 19.5 18.5 12h11l5.5 7.5L24 37Z" />
      <path d="M13 19.5h22M18.5 12l5.5 7.5 5.5-7.5M19 19.5 24 37l5-17.5" />
      <path d="M37 8.5v5M34.5 11h5" stroke="var(--brand-accent)" />
    </>
  ),
  nude: (
    <>
      <path d="M24 11c4 4.8 4 13.5 0 21.5-4-8-4-16.7 0-21.5Z" fill="var(--brand-accent)" fillOpacity="0.35" />
      <path d="M24 33c-6.2-1.6-11-7.4-11.2-15.5 6.2 1.8 10.4 7 11.2 15.5Z" />
      <path d="M24 33c6.2-1.6 11-7.4 11.2-15.5-6.2 1.8-10.4 7-11.2 15.5Z" />
      <path d="M14 37c6.5 2.6 13.5 2.6 20 0" stroke="var(--brand-accent)" />
    </>
  ),
  plum: (
    <>
      <path d="M24 24C20.5 15 11.5 10.5 9 14.2S10.5 25.5 24 24Z" fill="var(--brand-accent)" fillOpacity="0.35" />
      <path d="M24 24C27.5 15 36.5 10.5 39 14.2S37.5 25.5 24 24Z" fill="var(--brand-accent)" fillOpacity="0.35" />
      <path d="M24 25.5c-5.5 0-11 3.6-9.4 8.2 2.6 2.8 7.4-.6 9.4-8.2Z" />
      <path d="M24 25.5c5.5 0 11 3.6 9.4 8.2-2.6 2.8-7.4-.6-9.4-8.2Z" />
      <path d="M24 17v18M24 17l-3-4.5M24 17l3-4.5" />
    </>
  ),
};

export function SalonLogo({ id, className }: { id: BrandPaletteId; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {marks[id]}
    </svg>
  );
}
