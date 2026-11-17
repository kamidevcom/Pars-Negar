import { sendGAEvent } from "@next/third-parties/google";

export type LeadFormType = "order_request" | "consultation";

const trackedLeadIds = new Set<string>();

function currentPagePath(): string {
  if (typeof window === "undefined") return "/";
  return `${window.location.pathname}${window.location.search}`;
}

/** Client-side App Router navigations — skip the first paint (gtag config already sends it). */
export function trackPageView(params?: { pagePath?: string }) {
  const pagePath = params?.pagePath ?? currentPagePath();
  sendGAEvent("event", "page_view", {
    page_path: pagePath,
    page_location:
      typeof window !== "undefined" ? window.location.href : undefined,
    page_title: typeof document !== "undefined" ? document.title : undefined,
  });
}

/** Phone CTA clicks — no PII beyond the dialed href scheme. */
export function trackContactClick(params: {
  buttonLocation: string;
  contactMethod?: string;
  pagePath?: string;
}) {
  sendGAEvent("event", "contact_click", {
    page_path: params.pagePath ?? currentPagePath(),
    button_location: params.buttonLocation,
    contact_method: params.contactMethod ?? "phone",
  });
}

/**
 * Lead form success — call only after the server confirms submission.
 * Dedupes by referenceId so re-renders / double handlers cannot double-count.
 */
export function trackGenerateLead(params: {
  formType: LeadFormType;
  referenceId: string;
  pagePath?: string;
}) {
  const id = params.referenceId.trim();
  if (!id || trackedLeadIds.has(id)) return;
  trackedLeadIds.add(id);

  sendGAEvent("event", "generate_lead", {
    page_path: params.pagePath ?? currentPagePath(),
    form_type: params.formType,
  });
}

export function resolveTelButtonLocation(anchor: HTMLAnchorElement): string {
  const explicit = anchor
    .closest("[data-ga-location]")
    ?.getAttribute("data-ga-location")
    ?.trim();
  if (explicit) return explicit;

  if (anchor.closest("header")) return "site_header";
  if (anchor.closest("footer")) return "site_footer";
  if (anchor.closest("[data-mobile-nav]")) return "mobile_nav";
  if (anchor.closest("[data-catalog-root]")) return "catalog";
  if (anchor.closest("[data-bin-profile]")) return "business_profile";
  if (anchor.closest("[data-consultation-choice]")) return "consultation_choice";
  if (anchor.closest(".article-body")) return "article";

  const path = typeof window !== "undefined" ? window.location.pathname : "";
  if (path.startsWith("/contact")) return "contact_page";
  if (path.startsWith("/industries")) return "industry_page";
  if (path.startsWith("/businesses")) return "business_profile";
  if (path.startsWith("/catalog")) return "catalog";
  return "other";
}
