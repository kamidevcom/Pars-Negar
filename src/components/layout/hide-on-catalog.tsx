"use client";

import { usePathname } from "next/navigation";

export function HideOnCatalog({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isCatalog = pathname.startsWith("/catalog/");
  if (isCatalog) return null;
  return children;
}
