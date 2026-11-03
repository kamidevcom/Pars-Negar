export type ServiceCategorySlug =
  | "design-brand"
  | "print"
  | "web-digital"
  | "business-systems";

export interface FAQItem {
  id: string;
  category: FAQCategorySlug;
  question: string;
  answer: string;
  serviceSlug?: string;
  packageSlug?: string;
}

export type FAQCategorySlug =
  | "general"
  | "services-pricing"
  | "process-timeline"
  | "support-followup";

export interface ServiceCategory {
  id: string;
  slug: ServiceCategorySlug;
  title: string;
  shortTitle: string;
  summary: string;
  description: string[];
  targetCustomers: string[];
  highlights: string[];
  icon: ServiceCategoryIcon;
}

export type ServiceCategoryIcon =
  | "palette"
  | "printer"
  | "globe"
  | "workflow";

export interface Service {
  id: string;
  slug: string;
  categorySlug: ServiceCategorySlug;
  title: string;
  /** Optional SEO title (document title); H1 stays `title`. */
  seoTitle?: string;
  /** Optional meta description; falls back to `summary`. */
  seoDescription?: string;
  summary: string;
  intro: string[];
  problems: string[];
  useCases: string[];
  deliverables: string[];
  timeline?: string;
  priceType?: "fixed" | "from" | "quote";
  priceAmount?: number;
  pricingNote: string;
  relatedServiceSlugs: string[];
  featured?: boolean;
  updatedAt?: string;
}

export interface ProcessStep {
  id: number;
  title: string;
  summary: string;
  details: string[];
  customerRole: string;
}

export interface PackageInclude {
  title: string;
  description: string;
  serviceSlug?: string;
}

export interface Package {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  idealFor: string[];
  problems: string[];
  includes: PackageInclude[];
  optionalAddOns: string[];
  scopeNotes: string[];
  pricingNote: string;
  relatedPackageSlugs: string[];
  featured?: boolean;
  updatedAt?: string;
}

export interface Industry {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string[];
  challenges: string[];
  supportPoints: string[];
  recommendedServiceSlugs: string[];
  recommendedPackageSlugs: string[];
  icon: IndustryIcon;
}

export type IndustryIcon =
  | "building"
  | "scissors"
  | "wrench"
  | "store"
  | "rocket";

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  categorySlug: ServiceCategorySlug;
  projectType: string;
  year: string;
  summary: string;
  problem: string[];
  objectives: string[];
  solution: string[];
  servicesDelivered: string[];
  outcome: string[];
  isDemonstration: boolean;
  visual: PortfolioVisual;
  imageUrl?: string;
}

export interface PortfolioVisual {
  pattern: 1 | 2 | 3 | 4 | 5 | 6;
  tone: "navy" | "blue" | "slate" | "teal";
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  readingMinutes: number;
  author: string;
  body: ArticleSection[];
  relatedServiceSlugs: string[];
  featured?: boolean;
  imageUrl?: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface ContactChannel {
  label: string;
  value: string;
  href?: string;
  isPlaceholder: boolean;
  note?: string;
}

export interface SocialLink {
  label: string;
  href: string;
  configured: boolean;
}

export interface ContactConfiguration {
  channels: ContactChannel[];
  hours: string;
  addressNote: string;
  socials: SocialLink[];
  mapConfigured: boolean;
  mapNote: string;
  mapEmbedUrl?: string;
  mapLinkUrl?: string;
}

export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export type PreferredContactMethod =
  | "phone"
  | "message"
  | "email";

export type MessageChannel =
  | "sms"
  | "telegram"
  | "whatsapp"
  | "eitaa"
  | "bale";

export interface ProjectInquiry {
  name: string;
  contactValue: string;
  businessName?: string;
  businessType?: string;
  serviceCategorySlug?: ServiceCategorySlug;
  serviceSlug?: string;
  selectedServiceSlugs?: string[];
  selectedServices?: { slug: string; title: string; priceAmount?: number; priceType?: "fixed" | "from" | "quote"; isFree?: boolean }[];
  selectedPackageSlugs?: string[];
  selectedPackages?: { slug: string; title: string }[];
  packageSlug?: string;
  diagnosis?: string[];
  needDescription: string;
  budgetRange?: string;
  timeline?: string;
  preferredContact: PreferredContactMethod;
  messageChannel?: MessageChannel;
  consent: boolean;
}

export interface ConsultationRequest {
  name: string;
  contactValue: string;
  businessType?: string;
  problemDescription: string;
  preferredContact: PreferredContactMethod;
  messageChannel?: MessageChannel;
  consent: boolean;
}

export interface SubmissionResult {
  ok: boolean;
  referenceId: string;
  submittedAt: string;
  message: string;
}

export type SearchResultType =
  | "service"
  | "package"
  | "industry"
  | "portfolio"
  | "article"
  | "faq";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  description: string;
  href: string;
  context?: string;
}
