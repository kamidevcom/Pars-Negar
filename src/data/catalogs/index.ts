import { sunSkinCareCatalog } from "./sun-skin-care";
import type { CatalogPage } from "./types";

export type { CatalogPage, CatalogService, CatalogGalleryItem, CatalogContact, CatalogTheme } from "./types";

export const catalogs: CatalogPage[] = [sunSkinCareCatalog];

export function getCatalogs(): CatalogPage[] {
  return catalogs;
}

export function getCatalogBySlug(slug: string): CatalogPage | undefined {
  return catalogs.find((item) => item.slug === slug);
}

export function getCatalogSlugs(): string[] {
  return catalogs.map((item) => item.slug);
}
