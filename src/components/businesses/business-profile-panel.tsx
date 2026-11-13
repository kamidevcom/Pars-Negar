import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  FolderKanban,
  Globe2,
  Info,
  Link2,
  MapPin,
  Phone,
  Radar,
  Users,
} from "lucide-react";
import { BinAppBar } from "@/components/businesses/bin-app-bar";
import { BusinessPeopleList } from "@/components/businesses/business-people-list";
import { BusinessProjectsGallery } from "@/components/businesses/business-projects-gallery";
import { Container } from "@/components/ui/container";
import {
  displayList,
  displayText,
  getBusinessLocationLabel,
  UNKNOWN_LABEL,
} from "@/lib/business-profile";
import { formatPersianDate, toPersianDigits } from "@/lib/format";
import type { BusinessProfile } from "@/lib/types";
import styles from "./bin.module.css";

const NAV_ITEMS = [
  { id: "overview", label: "نمای کلی", icon: Radar },
  { id: "profile", label: "شناسنامه", icon: Building2 },
  { id: "projects", label: "پروژه‌ها", icon: FolderKanban },
  { id: "people", label: "همکاران", icon: Users },
  { id: "digital", label: "دیجیتال", icon: Globe2 },
  { id: "sources", label: "منابع", icon: Link2 },
  { id: "report", label: "گزارش", icon: CalendarDays },
  { id: "insights", label: "شناخت", icon: Activity },
] as const;

export function BusinessProfilePanel({
  business,
}: {
  business: BusinessProfile;
}) {
  const location = getBusinessLocationLabel(business);
  const cover = business.coverImage ?? business.imageUrl;
  const services = displayList(business.services);
  const website =
    business.digital.find((item) => item.label === "وب‌سایت پروژه‌ها") ??
    business.digital.find((item) => item.label === "وب‌سایت") ??
    business.digital.find((item) => item.label.includes("وب‌سایت"));
  const phone = business.digital.find((item) => item.label === "تلفن دفتر");
  const companyConfirmed = business.profileVerification === "company-confirmed";
  const introductionHighlights = business.introductionHighlights ?? [];
  const introductionHighlightPattern = introductionHighlights.length
    ? new RegExp(`(${introductionHighlights.join("|")})`, "g")
    : null;

  const researchThemes = [
    {
      title: business.people.length > 0 ? "شبکه همکاری‌ها" : "افراد و همکاران",
      text:
        business.people.length > 0
          ? `${toPersianDigits(business.people.length)} نقش یا همکار با منبع مشخص در این شناسنامه ثبت شده است.`
          : "اطلاعات افراد و همکاران در منابع بررسی‌شده کافی نبود.",
      tags: [
        {
          label: business.people.length > 0 ? "مستند" : "نامشخص",
          className: business.people.length > 0 ? styles.tagGreen : styles.tagGray,
        },
        { label: "همکاری", className: styles.tagGray },
      ],
    },
    {
      title: business.projects.length > 0 ? "پورتفوی پروژه‌ها" : "سوابق اجرایی",
      text:
        business.projects.length > 0
          ? `${toPersianDigits(business.projects.length)} پروژه با سطح اعتبار مشخص در شناسنامه آمده است.`
          : "پروژهٔ قابل استناد در نسخهٔ فعلی ثبت نشده است.",
      tags: [
        {
          label: business.projects.length > 0 ? "پروژه" : "نامشخص",
          className: business.projects.length > 0 ? styles.tagAmber : styles.tagGray,
        },
        { label: business.industry, className: styles.tagGray },
      ],
    },
    {
      title: "کانال‌های رسمی ارتباطی",
      text:
        business.digital.some((item) => Boolean(item.href || item.value?.trim()))
          ? "مسیرهای عمومی تماس و حضور دیجیتال در این شناسنامه ثبت شده‌اند."
          : "اطلاعات تماس و حضور دیجیتال کافی در منابع نبود.",
      tags: [
        { label: "تماس", className: styles.tagGray },
        {
          label: business.digital.length > 0 ? "بازبینی" : "نامشخص",
          className: business.digital.length > 0 ? styles.tagRose : styles.tagGray,
        },
      ],
    },
  ];

  const observedSignals = [
    business.projects.length > 0
      ? `ثبت ${toPersianDigits(business.projects.length)} پروژه در شناسنامه عمومی`
      : "پروژه مستند: نامشخص",
    business.digital.some((item) => item.href)
      ? "وجود حداقل یک کانال دیجیتال با لینک عمومی"
      : "کانال دیجیتال لینک‌دار: نامشخص",
    business.accuracyNote
      ? "نکته دقت اطلاعات در شناسنامه ثبت شده است"
      : `آخرین بررسی تحریریه: ${formatPersianDate(business.reviewedAt)}`,
  ];

  const quickFacts = [
    { label: "صنعت", value: business.industry, icon: Building2 },
    { label: "موقعیت", value: location, icon: MapPin },
    { label: "تأسیس", value: displayText(business.foundedYear), icon: CalendarDays },
    { label: "وضعیت", value: displayText(business.activityStatus), icon: Activity },
    {
      label: website?.label ?? "وب‌سایت",
      value: displayText(website?.value),
      icon: Globe2,
      href: website?.href,
    },
    {
      label: "تلفن",
      value: displayText(phone?.value ?? business.phone),
      icon: Phone,
      href: phone?.href,
    },
    {
      label: "بررسی",
      value: formatPersianDate(business.reviewedAt),
      icon: Radar,
    },
  ];

  return (
    <div className={styles.shell} data-bin-profile>
      <BinAppBar title={business.nameEn ?? business.name} />

      <Container size="fluid" className={styles.dashboard}>
        <div className={styles.main}>
          <nav className={styles.sectionNav} aria-label="بخش‌های شناسنامه">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  data-active={item.id === "overview" ? "true" : undefined}
                >
                  <Icon className="size-3.5 opacity-70" aria-hidden="true" />
                  {item.label}
                </a>
              );
            })}
          </nav>

          <section id="overview" className={`${styles.card} scroll-mt-36`}>
            <div className={styles.overview}>
              <div className={styles.overviewBody}>
                <div className={styles.overviewMetaTop}>
                  <span
                    className={`${styles.provenanceBadge} ${
                      companyConfirmed ? styles.provenanceBadgeVerified : ""
                    }`}
                  >
                    {companyConfirmed ? (
                      <BadgeCheck className="size-4" aria-hidden="true" />
                    ) : (
                      <Info className="size-4" aria-hidden="true" />
                    )}
                    {companyConfirmed ? "تأییدشده توسط شرکت" : "گردآوری‌شده توسط بین"}
                  </span>
                </div>
                <div className={styles.overviewIdentity}>
                  <div className={styles.titleRow}>
                    <div className={styles.businessLogo} aria-hidden={!business.logoUrl}>
                      {business.logoUrl ? (
                        <Image
                          src={business.logoUrl}
                          alt={`لوگوی ${business.name}`}
                          fill
                          sizes="72px"
                          className="object-contain p-1.5"
                          priority
                        />
                      ) : (
                        <span className={styles.businessLogoFallback}>
                          {(business.nameEn ?? business.name).slice(0, 1)}
                        </span>
                      )}
                    </div>
                    <div className={styles.titleText}>
                      <h1 className={styles.title}>{business.name}</h1>
                      {business.nameEn ? (
                        <p className={styles.subtitle}>{business.nameEn}</p>
                      ) : null}
                    </div>
                  </div>
                  {business.summary && business.summary !== business.introduction[0] ? (
                    <p className={styles.summary}>{business.summary}</p>
                  ) : null}
                  <div className={styles.overviewWebsiteRow}>
                    {website?.href ? (
                      <a
                        className={styles.overviewWebsiteLink}
                        href={website.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Globe2 className="size-4" aria-hidden="true" />
                        وب‌سایت رسمی
                        <bdi dir="ltr">{displayText(website.value)}</bdi>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className={styles.overviewMedia}>
                {cover ? (
                  <Image
                    src={cover}
                    alt={`کاور ${business.name}`}
                    fill
                    priority
                    sizes="(max-width: 820px) 100vw, 40vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
            </div>
            <div className={styles.overviewIntroduction}>
              <div className={styles.contextText}>
                {business.introduction.length > 0 ? (
                  business.introduction.map((paragraph) => (
                    <p key={paragraph} className="mb-3 last:mb-0">
                      {(introductionHighlightPattern
                        ? paragraph.split(introductionHighlightPattern)
                        : [paragraph]
                      ).map((part, index) =>
                        introductionHighlights.includes(part) ? (
                          <mark
                            key={`${index}-${part}`}
                            className={styles.introductionHighlight}
                          >
                            {part}
                          </mark>
                        ) : (
                          part
                        ),
                      )}
                    </p>
                  ))
                ) : (
                  <p>{UNKNOWN_LABEL}</p>
                )}
              </div>
            </div>
          </section>

          <section id="profile" className={`${styles.card} ${styles.cardPad} scroll-mt-36`}>
            <div className={styles.contextGrid}>
              <div className={styles.contextBlock}>
                <h3 className={styles.contextTitle}>برگه مشخصات</h3>
                <ul className={styles.factList}>
                  <li>
                    <span className={styles.factLabelWithIcon}>
                      <Activity className="size-3.5" aria-hidden="true" />
                      وضعیت
                    </span>
                    <span>{displayText(business.activityStatus)}</span>
                  </li>
                  <li>
                    <span className={styles.factLabelWithIcon}>
                      <MapPin className="size-3.5" aria-hidden="true" />
                      دفتر
                    </span>
                    <span>{location}</span>
                  </li>
                  <li>
                    <span className={styles.factLabelWithIcon}>
                      <Building2 className="size-3.5" aria-hidden="true" />
                      نشانی
                    </span>
                    <span>{displayText(business.address)}</span>
                  </li>
                  <li>
                    <span className={styles.factLabelWithIcon}>
                      <Phone className="size-3.5" aria-hidden="true" />
                      تلفن
                    </span>
                    <span>{displayText(phone?.value ?? business.phone)}</span>
                  </li>
                  <li>
                    <span className={styles.factLabelWithIcon}>
                      <Globe2 className="size-3.5" aria-hidden="true" />
                      وب‌سایت
                    </span>
                    <span>{displayText(website?.value)}</span>
                  </li>
                  <li>
                    <span className={styles.factLabelWithIcon}>
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      آخرین بررسی
                    </span>
                    <span>{formatPersianDate(business.reviewedAt)}</span>
                  </li>
                </ul>
              </div>
              <div className={styles.contextBlock}>
                <h3 className={styles.contextTitle}>خدمات</h3>
                <ul className={styles.serviceList}>
                  {services.map((service) => (
                    <li key={service}>{service}</li>
                  ))}
                </ul>
              </div>
            </div>
            {business.accuracyNote ? (
              <p className={`${styles.disclaimer} mt-4`}>{business.accuracyNote}</p>
            ) : null}
          </section>

          <section id="projects" className={`${styles.card} ${styles.cardPad} scroll-mt-36`}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>پروژه‌های شاخص</h2>
            </div>
            <BusinessProjectsGallery projects={business.projects} />
          </section>

          <section id="people" className={`${styles.card} ${styles.cardPad} scroll-mt-36`}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>اعضای تیم و همکاران</h2>
            </div>
            {business.people.length > 0 ? (
              <BusinessPeopleList people={business.people} />
            ) : (
              <p className={styles.empty}>{UNKNOWN_LABEL}</p>
            )}
          </section>

          <section id="digital" className={`${styles.card} ${styles.cardPad} scroll-mt-36`}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>حضور دیجیتال و تماس</h2>
            </div>
            {business.digital.length > 0 ? (
              <ul className={styles.factList}>
                {business.digital.map((item) => (
                  <li key={item.label}>
                    <span>{item.label}</span>
                    <span>
                      {item.href ? (
                        <a
                          href={item.href}
                          {...(item.href.startsWith("tel:")
                            ? { "data-ga-location": "business_profile" }
                            : { target: "_blank", rel: "noopener noreferrer" })}
                        >
                          {displayText(item.value)}
                        </a>
                      ) : (
                        displayText(item.value)
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>{UNKNOWN_LABEL}</p>
            )}
          </section>

          <section id="report" className={`${styles.card} ${styles.reportCard} scroll-mt-36`}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>گزارش تحریریه</h2>
              <p className={styles.sectionHint}>
                {business.editorialReport?.length
                  ? `برداشت تیم بین از منابع عمومی · ${formatPersianDate(business.reviewedAt)}`
                  : "جمع‌بندی اطلاعات ثبت‌شده در این شناسنامه"}
              </p>
            </div>

            {business.editorialReport?.length ? (
              <div className={styles.editorialReport}>
                {business.editorialReport.map((section) => {
                  const isFinalAssessment = /ارزیابی نهایی/i.test(section.title);
                  return (
                    <article
                      key={section.title}
                      className={
                        isFinalAssessment
                          ? `${styles.reportBlock} ${styles.finalAssessment}`
                          : styles.reportBlock
                      }
                    >
                      {isFinalAssessment ? (
                        <div className={styles.finalAssessmentHead}>
                          <span className={styles.finalAssessmentMark}>BIN</span>
                          <div>
                            <p className={styles.finalAssessmentEyebrow}>جمع‌بندی تحریریه</p>
                            <h3 className={styles.finalAssessmentTitle}>{section.title}</h3>
                          </div>
                        </div>
                      ) : (
                        <h3 className={styles.reportHeading}>{section.title}</h3>
                      )}
                      <p
                        className={
                          isFinalAssessment
                            ? styles.finalAssessmentText
                            : styles.reportText
                        }
                      >
                        {section.text}
                      </p>
                    </article>
                  );
                })}
                <p className={styles.reportMethodNote}>
                  این جمع‌بندی، ارزیابی تحریریهٔ بین بر پایهٔ منابع عمومی است. ادعاهای شرکت، شواهد مستقل و موارد نامشخص در بخش منابع قابل تفکیک‌اند.
                </p>
              </div>
            ) : (
              <>
                <div className={styles.reportBlock}>
                  <h3 className={styles.reportHeading}>خلاصه</h3>
                  <p className={styles.reportText}>{business.summary}</p>
                </div>

                <div className={styles.reportBlock}>
                  <h3 className={styles.reportHeading}>مشخصات</h3>
                  <ul className={styles.reportList}>
                    <li>صنعت: {business.industry}</li>
                    <li>موقعیت: {location}</li>
                    <li>تأسیس: {displayText(business.foundedYear)}</li>
                    <li>خدمات کلیدی: {services.slice(0, 3).join("، ")}</li>
                  </ul>
                </div>

                <div className={styles.reportBlock}>
                  <h3 className={styles.reportHeading}>نقاط قابل استناد</h3>
                  <ul className={styles.reportList}>
                    <li>
                      {business.projects.length > 0
                        ? `${toPersianDigits(business.projects.length)} پروژه با جزئیات سطح‌بندی‌شده`
                        : "پروژه مستند: نامشخص"}
                    </li>
                    <li>
                      {business.people.length > 0
                        ? "همکاری با دفاتر معماری/اجرایی در نمونه‌های مستند"
                        : "همکاران: نامشخص"}
                    </li>
                    <li>
                      {business.sources.length > 0
                        ? `${toPersianDigits(business.sources.length)} منبع عمومی ثبت‌شده`
                        : "منبع: نامشخص"}
                    </li>
                  </ul>
                </div>

                <div className={styles.reportBlock}>
                  <h3 className={styles.reportHeading}>نشانه‌های مشاهده‌شده</h3>
                  <ul className={styles.reportList}>
                    {observedSignals.map((signal) => (
                      <li key={signal}>{signal}</li>
                    ))}
                  </ul>
                </div>

                <div className={styles.reportBlock}>
                  <h3 className={styles.reportHeading}>گام بعدی</h3>
                  <p className={styles.reportText}>
                    برای بررسی اختصاصی کسب‌وکار خود یا تکمیل این شناسنامه، گفت‌وگوی کوتاه کافی است.
                  </p>
                </div>
              </>
            )}
          </section>

          <section id="insights" className="scroll-mt-36" aria-label="محورهای شناخت">
            <div className={`${styles.card} ${styles.cardPad}`}>
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>محورهای شناخت</h2>
                <p className={styles.sectionHint}>بر اساس داده‌های مستند این شناسنامه</p>
              </div>
              <div className={styles.themeGrid}>
                {researchThemes.map((theme) => (
                  <article key={theme.title} className={styles.themeCard}>
                    <div className={styles.themeTags}>
                      {theme.tags.map((tag) => (
                        <span key={tag.label} className={`${styles.tag} ${tag.className}`}>
                          {tag.label}
                        </span>
                      ))}
                    </div>
                    <h3 className={styles.themeTitle}>{theme.title}</h3>
                    <p className={styles.themeText}>{theme.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <div className={styles.ctaDark}>
            <p className={styles.ctaDarkTitle}>پروفایل عمومی BIN</p>
            <p className={styles.ctaDarkText}>
              این صفحه معرفی تحریریه‌ای است؛ برای بررسی اختصاصی کسب‌وکار خود گفت‌وگو کنید.
            </p>
            <div className={`${styles.actions} mt-4`}>
              <Link href="/consultation" className={styles.ctaDarkButton}>
                درخواست بررسی
                <ArrowLeft className="size-3.5" aria-hidden="true" />
              </Link>
              <Link href="/businesses" className={styles.btnGhostOutline}>
                همه شناسنامه‌ها
              </Link>
            </div>
          </div>

          <section id="sources" className={`${styles.card} ${styles.cardPad} scroll-mt-36`}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>منابع</h2>
              <p className={styles.sectionHint}>
                بررسی: {formatPersianDate(business.reviewedAt)}
              </p>
            </div>
            {business.sources.length > 0 ? (
              <div className={styles.sourceMini}>
                {business.sources.map((source, index) =>
                  source.url ? (
                    <a
                      key={source.id}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      [{toPersianDigits(index + 1)}] {source.title}
                    </a>
                  ) : (
                    <span key={source.id} className={styles.empty}>
                      [{toPersianDigits(index + 1)}] {source.title}
                    </span>
                  ),
                )}
              </div>
            ) : (
              <p className={styles.empty}>{UNKNOWN_LABEL}</p>
            )}
            {business.editorialNote ? (
              <p className={`${styles.disclaimer} mt-4`}>{business.editorialNote}</p>
            ) : null}
          </section>
        </div>

        <aside className={styles.rail}>
          <div className={styles.ctaDark}>
            <p className={styles.ctaDarkTitle}>گزارش تحریریهٔ BIN</p>
            <p className={styles.ctaDarkText}>
              خلاصهٔ شناخت این کسب‌وکار بر پایه منابع عمومی؛ بدون آمار ساختگی.
            </p>
            <a href="#report" className={styles.ctaDarkButton}>
              پرش به گزارش
            </a>
          </div>

          <div className={`${styles.card} ${styles.cardPad}`}>
            <h2 className={styles.sectionTitle}>برگه سریع</h2>
            <ul className={`${styles.quickFacts} mt-3`}>
              {quickFacts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <li key={fact.label}>
                    <span className={styles.quickFactLabel}>
                      <span className={styles.quickFactIcon}>
                        <Icon className="size-3.5" aria-hidden="true" />
                      </span>
                      {fact.label}
                    </span>
                    <span className={styles.quickFactValue}>
                      {"href" in fact && fact.href ? (
                        <a
                          href={fact.href}
                          {...(fact.href.startsWith("tel:")
                            ? { "data-ga-location": "business_profile" }
                            : { target: "_blank", rel: "noopener noreferrer" })}
                        >
                          {fact.value}
                        </a>
                      ) : (
                        fact.value
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={`${styles.card} ${styles.cardPad}`}>
            <h2 className={styles.sectionTitle}>{business.name} در BIN</h2>
            <p className={`${styles.empty} mt-2`}>
              مرجع عمومی پارس‌نگار برای شناخت کسب‌وکارها
            </p>
            <div className={`${styles.actions} mt-4`}>
              <Link href="/consultation" className={styles.btnPrimary}>
                درخواست مشاوره
              </Link>
              <Link href="/businesses" className={styles.btnGhost}>
                همه شناسنامه‌ها
              </Link>
            </div>
          </div>
        </aside>
      </Container>
    </div>
  );
}
