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
  /** Absolute browser/document title when it must not use the site title template. */
  metaTitle?: string;
  metaDescription?: string;
  /** Intro paragraphs shown before the first H2. */
  lead?: string[];
  primaryCta?: {
    label: string;
    href: string;
  };
}

export interface ArticleTable {
  headers: string[];
  rows: string[][];
  caption?: string;
  /** Zero-based row indexes rendered with stronger emphasis. */
  boldRows?: number[];
}

export interface ArticleFaqItem {
  question: string;
  answer: string;
}

export interface ArticleSubsection {
  heading: string;
  paragraphs: string[];
  list?: string[];
  listStyle?: "default" | "highlights" | "checks";
  figure?: ArticleFigure;
}

export interface ArticleFigure {
  src: string;
  alt: string;
  caption?: string;
  badge?: string;
  side?: "left" | "right";
}

export interface ArticleServiceLink {
  href: string;
  /** Sentence before the linked phrase. */
  lead: string;
  /** Clickable service phrase. */
  label: string;
  /** Optional text after the link. */
  trail?: string;
}

export interface ArticleChartBar {
  label: string;
  value: number;
  /** Optional Persian/formatted label shown above the bar. */
  displayValue?: string;
}

export interface ArticleChart {
  bars: ArticleChartBar[];
  caption?: string;
  ariaLabel?: string;
}

export interface ArticleSection {
  /** Optional — omit to render body content without an H2. */
  heading?: string;
  paragraphs: string[];
  list?: string[];
  listStyle?: "default" | "highlights" | "checks";
  note?: string;
  table?: ArticleTable;
  chart?: ArticleChart;
  subsections?: ArticleSubsection[];
  faqs?: ArticleFaqItem[];
  /** Single image under the section intro. */
  figure?: ArticleFigure;
  /** Visual grid — e.g. paper/finish samples. */
  gallery?: ArticleFigure[];
  /** Soft in-section link to a related site service. */
  serviceLink?: ArticleServiceLink;
  /** Emphasized card layout — e.g. organizer contact block. */
  variant?: "default" | "callout";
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

export type BusinessClaimStatus =
  | "verified"
  | "business-stated"
  | "inferred"
  | "unknown"
  | "conflicting"
  | "stale"
  | "demo";

export interface BusinessSource {
  id: string;
  title: string;
  url?: string;
  accessedAt: string;
  note?: string;
}

export interface BusinessEditorialSection {
  title: string;
  text: string;
}

export interface BusinessMedia {
  src: string;
  alt: string;
  caption?: string;
}

export interface BusinessProjectEntry {
  name: string;
  summary: string | null;
  location: string | null;
  year: string | null;
  units?: string | null;
  architect?: string | null;
  role?: string | null;
  completionStatus?: string | null;
  imageUrl?: string;
  status: BusinessClaimStatus;
}

export interface BusinessPersonEntry {
  name: string;
  role: string | null;
  note: string | null;
  linkedinUrl?: string | null;
  status: BusinessClaimStatus;
}

export interface BusinessLocationEntry {
  label: string;
  value: string | null;
  status: BusinessClaimStatus;
}

export interface BusinessDigitalEntry {
  label: string;
  value: string | null;
  href?: string;
  status: BusinessClaimStatus;
}

export interface BusinessNewsEntry {
  title: string;
  date: string | null;
  summary: string | null;
  status: BusinessClaimStatus;
}

export interface BusinessProfile {
  id: string;
  slug: string;
  name: string;
  nameEn?: string;
  summary: string;
  seoDescription?: string;
  industry: string;
  city: string | null;
  country: string | null;
  foundedYear: string | null;
  activityStatus: string | null;
  address?: string | null;
  phone?: string | null;
  introduction: string[];
  introductionHighlights?: string[];
  accuracyNote?: string | null;
  editorialNote?: string | null;
  editorialReport?: BusinessEditorialSection[];
  profileVerification?: "bin-editorial" | "company-confirmed";
  services: string[];
  projects: BusinessProjectEntry[];
  people: BusinessPersonEntry[];
  locations: BusinessLocationEntry[];
  digital: BusinessDigitalEntry[];
  news: BusinessNewsEntry[];
  sources: BusinessSource[];
  coverImage?: string;
  logoUrl?: string;
  gallery?: BusinessMedia[];
  reviewedAt: string;
  publishedAt: string;
  updatedAt?: string;
  isDemo?: boolean;
  imageUrl?: string;
}

export type SearchResultType =
  | "service"
  | "package"
  | "industry"
  | "portfolio"
  | "article"
  | "business"
  | "faq";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  description: string;
  href: string;
  context?: string;
}
