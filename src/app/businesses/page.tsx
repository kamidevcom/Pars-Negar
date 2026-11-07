import Image from "next/image";
import { Suspense } from "react";
import { BinAppBar } from "@/components/businesses/bin-app-bar";
import { BinMark } from "@/components/businesses/bin-mark";
import { BusinessCard } from "@/components/businesses/business-card";
import { CardGridSkeleton, FilterBarSkeleton } from "@/components/pages/skeletons";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { binSection } from "@/data/site-config";
import { getBusinessIndustryNames, getBusinesses } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { readStringParam } from "@/lib/search-params";
import { toPersianDigits } from "@/lib/format";
import styles from "@/components/businesses/bin.module.css";

export const metadata = {
  ...createPageMetadata({
    title: `${binSection.title} | شناسنامه کسب‌وکارها`,
    description: binSection.description,
    path: "/businesses",
  }),
  icons: {
    icon: [{ url: "/brand/bin-mark.jpg", type: "image/jpeg" }],
    apple: [{ url: "/brand/bin-mark.jpg", type: "image/jpeg" }],
  },
};

export default function BusinessesPage(props: PageProps<"/businesses">) {
  return (
    <div className={styles.shell}>
      <BinAppBar />
      <header className={styles.listHero}>
        <Image
          src="/images/covers/business-directory.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom opacity-60"
        />
        <div className={styles.heroShade} aria-hidden="true" />
        <Container size="fluid" className={styles.listHeroInner}>
          <p className={styles.kicker}>
            <BinMark size={36} priority className={styles.kickerLogo} />
            <span className={styles.kickerLabel}>
              <span>{binSection.nameFa}</span>
            </span>
          </p>
          <h1 className={styles.listHeroTitle}>{binSection.tagline}</h1>
          <p className={styles.listHeroText}>{binSection.description}</p>
        </Container>
      </header>

      <section className="py-8 md:py-11">
        <Container size="fluid">
          <Suspense
            fallback={
              <div className="flex flex-col gap-8">
                <FilterBarSkeleton />
                <CardGridSkeleton count={6} />
              </div>
            }
          >
            <BusinessExplorer searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </section>

      <section className="pb-14">
        <Container size="fluid">
          <div className={`${styles.panelSoft} flex flex-col gap-4 md:flex-row md:items-center md:justify-between`}>
            <div>
              <p className={styles.sectionTitle}>شناسنامه کسب‌وکار شما هم می‌تواند اینجا باشد</p>
              <p className={styles.empty} style={{ marginTop: "0.45rem" }}>
                اگر برای کسب‌وکار خود به مسیر طراحی، وب یا سیستم‌سازی فکر می‌کنید، گفت‌وگو را از مشاوره شروع کنید.
              </p>
            </div>
            <a href="/consultation" className={styles.btnPrimary}>
              درخواست مشاوره
            </a>
          </div>
        </Container>
      </section>
    </div>
  );
}

async function BusinessExplorer({
  searchParams,
}: Pick<PageProps<"/businesses">, "searchParams">) {
  const params = await searchParams;
  const activeIndustry = readStringParam(params.industry);

  const [profiles, industries] = await Promise.all([
    getBusinesses(),
    getBusinessIndustryNames(),
  ]);

  const validIndustry =
    activeIndustry && industries.includes(activeIndustry)
      ? activeIndustry
      : undefined;

  const filtered = validIndustry
    ? profiles.filter((business) => business.industry === validIndustry)
    : profiles;

  return (
    <div className="flex flex-col gap-6">
      <div className={styles.directoryHeading}>
        <div>
          <h2 className={styles.directoryTitle}>فهرست کسب‌وکارها</h2>
          <p className={styles.directoryHint}>شناسنامه‌های عمومی ثبت‌شده در BIN</p>
        </div>
        <span className={styles.directoryCount}>
          {toPersianDigits(filtered.length)} شناسنامه
        </span>
      </div>

      {filtered.length > 0 ? (
        <div
          className={
            filtered.length === 1
              ? `${styles.businessGrid} ${styles.businessGridSingle}`
              : styles.businessGrid
          }
        >
          {filtered.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="شناسنامه‌ای در این صنعت نیست"
          description="صنعت دیگری را انتخاب کنید یا همه شناسنامه‌ها را ببینید."
          action={{ label: "همه شناسنامه‌ها", href: "/businesses" }}
        />
      )}
    </div>
  );
}
