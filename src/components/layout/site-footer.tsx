import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CopyrightYear } from "@/components/layout/copyright-year";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { categories } from "@/data/categories";
import {
  footerLegalNav,
  mainNav,
  siteConfig,
} from "@/data/site-config";
import { getContactConfiguration } from "@/lib/data";
import { cn } from "@/lib/utils";

const channelIcons = {
  "شماره اصلی": Phone,
  "شماره دیگر": Phone,
  ایمیل: Mail,
  "نشانی دفتر": MapPin,
} as const;

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-block rounded-sm py-1 text-sm text-white/75 transition-colors hover:text-white"
      >
        {label}
      </Link>
    </li>
  );
}

export async function SiteFooter() {
  const contactConfig = await getContactConfiguration();
  const configuredSocials = contactConfig.socials.filter((social) => social.configured);

  return (
    <footer className="mt-auto border-t border-blue-900 bg-gradient-to-br from-[#0d2553] via-primary to-[#123a79] text-white">
      <Container className="py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" aria-label={`${siteConfig.name}، صفحه اصلی`}>
              <BrandLogo inverse />
            </Link>
            <p className="mt-4 text-sm leading-7 text-white/75">
              {siteConfig.description}
            </p>
            <ButtonLink
              href="/consultation"
              variant="inverse"
              className="mt-5"
            >
              برای نیازم راهکار می‌خواهم
            </ButtonLink>
          </div>

          <nav aria-label="دسترسی سریع">
            <h2 className="text-sm font-bold text-white">دسترسی سریع</h2>
            <ul className="mt-4">
              {mainNav.map((item) => (
                <FooterLink key={item.href} href={item.href} label={item.label} />
              ))}
              {footerLegalNav.map((item) => (
                <FooterLink key={item.href} href={item.href} label={item.label} />
              ))}
            </ul>
          </nav>

          <nav aria-label="دسته‌های خدمات">
            <h2 className="text-sm font-bold text-white">دسته‌های خدمات</h2>
            <ul className="mt-4">
              {categories.map((category) => (
                <FooterLink
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  label={category.title}
                />
              ))}
              <FooterLink href="/packages" label="بسته‌های خدمت" />
              <FooterLink href="/industries" label="حوزه‌های فعالیت" />
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-bold text-white">راه‌های تماس</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {contactConfig.channels.map((channel) => {
                const Icon =
                  channelIcons[channel.label as keyof typeof channelIcons];
                return (
                  <li key={channel.label} className="flex items-start gap-3">
                    {Icon ? (
                      <Icon
                        className="mt-1 size-4 shrink-0 text-white/60"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div>
                      <p className="text-xs text-white/60">{channel.label}</p>
                      <p className="text-sm text-white/90">
                        {channel.href ? (
                          <a href={channel.href} dir="ltr" className="inline-block hover:underline">
                            {channel.value}
                          </a>
                        ) : channel.value}
                        {channel.isPlaceholder ? (
                          <Badge
                            tone="neutral"
                            className="ms-2 bg-white/15 text-white/80"
                          >
                            نمونه
                          </Badge>
                        ) : null}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            {configuredSocials.length > 0 ? (
              <ul className="mt-4 flex items-center gap-3">
                {configuredSocials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      className="text-sm text-white/75 transition-colors hover:text-white"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-4 text-xs leading-6 text-white/75">
              {contactConfig.addressNote}
            </p>
          </div>
        </div>

        <div
          className={cn(
            "mt-10 flex flex-col gap-3 border-t border-white/15 pt-6",
            "text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <p>
            © <CopyrightYear /> {siteConfig.name} — همه حقوق محفوظ است.
          </p>
          <p>
            {contactConfig.hours}
          </p>
        </div>
      </Container>
    </footer>
  );
}
