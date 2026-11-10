export interface CatalogTheme {
  main: string;
  deep: string;
  soft: string;
  ink: string;
}

export interface CatalogService {
  title: string;
  description?: string;
  price?: string;
  duration?: string;
  image?: string;
}

export interface CatalogGalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface CatalogContact {
  phoneLabel?: string;
  phoneHref?: string;
  instagram?: string;
  instagramHref?: string;
  address?: string;
  hours?: string;
  mapHref?: string;
}

export interface CatalogPage {
  slug: string;
  businessName: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  theme: CatalogTheme;
  hero: {
    title: string;
    lead: string;
    image: string;
    ctaLabel: string;
    ctaHref: string;
  };
  about: {
    title: string;
    text: string;
  };
  services: CatalogService[];
  gallery: CatalogGalleryItem[];
  contact: CatalogContact;
  updatedAt?: string;
}
