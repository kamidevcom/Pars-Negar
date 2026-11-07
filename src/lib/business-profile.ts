import type { BusinessClaimStatus, BusinessProfile } from "@/lib/types";

export const UNKNOWN_LABEL = "نامشخص";

export const businessClaimStatusLabels: Record<BusinessClaimStatus, string> = {
  verified: "تأییدشده",
  "business-stated": "اعلام کسب‌وکار",
  inferred: "استنباطی",
  unknown: "نامشخص",
  conflicting: "تعارض منابع",
  stale: "نیازمند بازبینی",
  demo: "آزمایشی",
};

export function displayText(value: string | null | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : UNKNOWN_LABEL;
}

export function displayList(items: string[] | null | undefined): string[] {
  if (!items || items.length === 0) return [UNKNOWN_LABEL];
  return items.map((item) => displayText(item));
}

export function hasRealContent(value: string | null | undefined): boolean {
  const trimmed = value?.trim();
  return Boolean(trimmed) && trimmed !== UNKNOWN_LABEL;
}

/** Honest completeness score from filled editorial fields (0–100). */
export function getProfileCompleteness(business: BusinessProfile): number {
  const checks = [
    hasRealContent(business.summary),
    business.introduction.length > 0,
    business.services.length > 0,
    business.projects.length > 0,
    business.people.length > 0,
    business.locations.some((item) => hasRealContent(item.value)),
    business.digital.some((item) => hasRealContent(item.value)),
    business.sources.length > 0,
    hasRealContent(business.foundedYear),
    hasRealContent(business.address) || hasRealContent(business.city),
    Boolean(business.coverImage || business.imageUrl),
    business.projects.some((project) => Boolean(project.imageUrl)),
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}

export function getBusinessLocationLabel(business: BusinessProfile): string {
  const parts = [business.city, business.country]
    .map((part) => part?.trim())
    .filter(Boolean) as string[];
  return parts.length > 0 ? parts.join("، ") : UNKNOWN_LABEL;
}
