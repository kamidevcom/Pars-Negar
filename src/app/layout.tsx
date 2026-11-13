import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import localFont from "next/font/local";
import { Suspense } from "react";
import "./globals.css";
import "./primary-buttons.css";
import { SiteAnalytics } from "@/components/analytics/site-analytics";
import { HideOnCatalog } from "@/components/layout/hide-on-catalog";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { siteConfig } from "@/data/site-config";
import { getMetadataBase } from "@/lib/metadata";
import { GlobalRequestModal } from "@/components/forms/global-request-modal";
import { SiteContactProvider } from "@/components/layout/site-contact-context";
import { JsonLd } from "@/components/seo/json-ld";
import { NotifyProvider } from "@/components/ui/notify";
import { PageTransition } from "@/components/ui/page-transition";
import { getContactConfiguration } from "@/lib/data";
import { getSiteStructuredData } from "@/lib/structured-data";
import { ServiceOrderCart } from "@/components/services/service-order-cart";

const vazirmatn = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  variable: "--font-vazirmatn",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  alternates: {
    canonical: "/",
  },
  title: {
    default: `طراحی سایت، هویت بصری و چاپ تبلیغاتی | ${siteConfig.name}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    locale: siteConfig.defaultOgLocale,
    siteName: siteConfig.name,
    title: `طراحی سایت، هویت بصری و چاپ تبلیغاتی | ${siteConfig.name}`,
    description: siteConfig.description,
    images: [{
      url: "/images/og/default.jpg?v=20261101b",
      width: 1200,
      height: 630,
      type: "image/jpeg",
      alt: `${siteConfig.name}؛ طراحی سایت، هویت بصری و چاپ`,
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: `طراحی سایت، هویت بصری و چاپ تبلیغاتی | ${siteConfig.name}`,
    description: siteConfig.description,
    images: ["/images/og/default.jpg?v=20261101b"],
  },
  other: {
    enamad: siteConfig.enamad.id,
    "og:image:width": "1200",
    "og:image:height": "630",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#1e3a8a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const contact = await getContactConfiguration();

  return (
    <html
      lang="fa"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${vazirmatn.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <JsonLd data={getSiteStructuredData(contact)} />
        <SiteAnalytics />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:right-3 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
        >
          پرش به محتوای اصلی
        </a>
        <SiteContactProvider contact={contact}>
          <NotifyProvider>
            <Suspense fallback={null}>
              <PageTransition />
            </Suspense>
            <SiteHeader />
            <ServiceOrderCart>
              <main id="main-content" className="flex-1">
                {children}
              </main>
            </ServiceOrderCart>
            <HideOnCatalog>
              <GlobalRequestModal />
            </HideOnCatalog>
            <HideOnCatalog>
              <SiteFooter />
            </HideOnCatalog>
          </NotifyProvider>
        </SiteContactProvider>
      </body>
      <GoogleAnalytics gaId="G-6W88DCNV72" />
    </html>
  );
}
