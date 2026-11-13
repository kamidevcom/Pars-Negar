import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Clock3,
  Mail,
  MapPin,
  MonitorSmartphone,
  Package,
  Palette,
  Phone,
  Printer,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { CopyrightYear } from "@/components/layout/copyright-year";
import { BrandLogo, BrandMark } from "@/components/ui/brand-logo";
import { Container } from "@/components/ui/container";
import { categories } from "@/data/categories";
import { aboutNav, footerLegalNav, mainNav, siteConfig } from "@/data/site-config";
import { getContactConfiguration } from "@/lib/data";
import styles from "./site-footer.module.css";

const channelIcons: Record<string, LucideIcon> = {
  "شماره اصلی": Phone,
  "شماره دیگر": Phone,
  ایمیل: Mail,
  "نشانی دفتر": MapPin,
};

const categoryIcons: Record<string, LucideIcon> = {
  "design-brand": Palette,
  print: Printer,
  "web-digital": MonitorSmartphone,
  "business-systems": Workflow,
};

const quickLinks = [
  ...mainNav,
  ...aboutNav.filter((item) => !mainNav.some((nav) => nav.href === item.href)),
];

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r=".6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export async function SiteFooter() {
  const contactConfig = await getContactConfiguration();
  const configuredSocials = contactConfig.socials.filter((social) => social.configured);
  const primaryPhone = contactConfig.channels.find((channel) => channel.href?.startsWith("tel:"));

  return (
    <footer className={styles.footer}>
      <span className={styles.glow} aria-hidden="true" />
      <BrandMark inverse className={styles.watermark} />
      <Container className={styles.inner}>
        <div className={styles.cta}>
          <div>
            <p className={styles.ctaEyebrow}>شروع همکاری</p>
            <h2>نیازتان را بگویید؛ مسیر مناسب را با هم می‌چینیم.</h2>
          </div>
          <div className={styles.ctaActions}>
            <Link href="/request" className={styles.ctaPrimary}>
              ثبت درخواست پروژه
              <span aria-hidden="true"><ArrowLeft size={16} /></span>
            </Link>
            {primaryPhone?.href ? (
              <a href={primaryPhone.href} data-ga-location="site_footer" className={styles.ctaSecondary}>
                <Phone size={16} aria-hidden="true" />
                <bdi>{primaryPhone.value}</bdi>
              </a>
            ) : null}
          </div>
        </div>

        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link href="/" aria-label={`${siteConfig.name}، صفحه اصلی`} className={styles.logo}>
              <BrandLogo inverse />
            </Link>
            <p>{siteConfig.description}</p>
            <div className={styles.brandLinks}>
              {siteConfig.enamad.enabled ? (
                <a
                  href={siteConfig.enamad.href}
                  target="_blank"
                  referrerPolicy="origin"
                  className={styles.enamad}
                  aria-label="نماد اعتماد الکترونیکی"
                >
                  {/* Official eNamad seal — do not alter image URL, code, or markup attributes. */}
                  <img
                    referrerPolicy="origin"
                    src={siteConfig.enamad.logoSrc}
                    alt=""
                    width={48}
                    height={48}
                    style={{ cursor: "pointer" }}
                    {...{ code: siteConfig.enamad.code }}
                  />
                </a>
              ) : null}
              {configuredSocials.length > 0 ? (
                <ul className={styles.socials} aria-label="شبکه‌های اجتماعی">
                  {configuredSocials.map((social) => (
                    <li key={social.label}>
                      <a href={social.href} target="_blank" rel="noopener noreferrer">
                        {social.label === "اینستاگرام" ? <InstagramIcon /> : null}
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <nav aria-label="دسترسی سریع" className={styles.column}>
            <h2>دسترسی سریع</h2>
            <ul className={styles.quickLinks}>
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="دسته‌های خدمات" className={styles.column}>
            <h2>خدمات</h2>
            <ul className={styles.serviceLinks}>
              {categories.map((category) => {
                const Icon = categoryIcons[category.slug] ?? Package;
                return (
                  <li key={category.slug}>
                    <Link href={`/categories/${category.slug}`}>
                      <span aria-hidden="true"><Icon size={15} /></span>
                      {category.title}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href="/packages"><span aria-hidden="true"><Package size={15} /></span>بسته‌های خدمت</Link>
              </li>
              <li>
                <Link href="/industries"><span aria-hidden="true"><Building2 size={15} /></span>حوزه‌های فعالیت</Link>
              </li>
            </ul>
          </nav>

          <div className={styles.column}>
            <h2>راه‌های تماس</h2>
            <ul className={styles.contacts}>
              {contactConfig.channels.map((channel) => {
                const Icon = channelIcons[channel.label] ?? Phone;
                const content = (
                  <>
                    <span className={styles.contactIcon} aria-hidden="true"><Icon size={16} /></span>
                    <span className={styles.contactText}>
                      <small>{channel.label}</small>
                      {channel.href ? <bdi dir="ltr">{channel.value}</bdi> : <span>{channel.value}</span>}
                      {channel.isPlaceholder ? <em>نمونه</em> : null}
                    </span>
                  </>
                );
                return (
                  <li key={channel.label}>
                    {channel.href ? (
                      <a
                        href={channel.href}
                        {...(channel.href.startsWith("tel:")
                          ? { "data-ga-location": "site_footer" }
                          : {})}
                      >
                        {content}
                      </a>
                    ) : (
                      <div>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            {contactConfig.addressNote ? <p className={styles.note}>{contactConfig.addressNote}</p> : null}
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© <CopyrightYear /> {siteConfig.name} — همه حقوق محفوظ است.</p>
          <p className={styles.hours}><Clock3 size={14} aria-hidden="true" />{contactConfig.hours}</p>
          <ul aria-label="قوانین">
            {footerLegalNav.map((item) => (
              <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
