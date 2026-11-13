import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { ContactCoverMotion } from "@/components/contact/contact-cover-motion";
import coverStyles from "@/components/contact/contact-cover-motion.module.css";
import { PageHero } from "@/components/pages/page-hero";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCategories, getContactConfiguration } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = createPageMetadata({
  title: "تماس با ما",
  description:
    "تماس با پارس نگار در مشهد، بلوار معلم. ساعات پاسخ‌گویی، نقشه و فرم پیام برای مشاوره طراحی، چاپ و وب.",
  path: "/contact",
});

const channelIcons = {
  "شماره اصلی": Phone,
  "شماره دیگر": Phone,
  ایمیل: Mail,
  "نشانی دفتر": MapPin,
} as const;

export default async function ContactPage() {
  const [categories, contactConfig] = await Promise.all([getCategories(), getContactConfiguration()]);
  const configuredSocials = contactConfig.socials.filter((social) => social.configured);

  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/contact.webp"
        visualContent={<ContactCoverMotion />}
        className={coverStyles.hero}
        eyebrow="تماس با ما"
        title="در ارتباط باشیم"
        description="برای طرح سؤال، هماهنگی جلسه یا پیگیری، از فرم این صفحه یا اطلاعات تماس زیر استفاده کنید."
        meta={
          <p className="inline-flex items-center gap-2 font-extrabold text-primary">
            <Clock className="size-4 text-accent" aria-hidden="true" />
            {contactConfig.hours}
          </p>
        }
      />

      <section className="py-10 md:py-14">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-foreground">
                اطلاعات تماس
              </h2>
              <ul className="mt-5 flex flex-col gap-5">
                {contactConfig.channels.map((channel) => {
                  const Icon = channelIcons[channel.label as keyof typeof channelIcons] ?? Phone;
                  return (
                    <li key={channel.label} className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                          {channel.label}
                          {channel.isPlaceholder ? (
                            <Badge tone="warning">نمونه</Badge>
                          ) : null}
                        </p>
                        <p className="mt-1 text-sm text-secondary-foreground">
                          {channel.href ? (
                            <a
                              href={channel.href}
                              dir="ltr"
                              className="inline-block hover:underline"
                              {...(channel.href.startsWith("tel:")
                                ? { "data-ga-location": "contact_page" }
                                : {})}
                            >
                              {channel.value}
                            </a>
                          ) : channel.value}
                        </p>
                        {channel.note ? (
                          <p className="mt-1 text-xs leading-6 text-secondary-foreground/80">
                            {channel.note}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-xl border border-dashed border-border-strong bg-muted/40 p-6">
              <p className="text-sm font-bold text-foreground">
                مراجعه حضوری
              </p>
              <p className="mt-2 text-xs leading-6 text-secondary-foreground">
                {contactConfig.mapNote || contactConfig.addressNote}
              </p>
              {contactConfig.mapConfigured && contactConfig.mapLinkUrl ? (
                <a
                  href={contactConfig.mapLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
                >
                  باز کردن در نقشه گوگل
                </a>
              ) : null}
            </div>

            {contactConfig.mapConfigured && contactConfig.mapEmbedUrl ? (
              <div className="overflow-hidden rounded-xl border border-border bg-white shadow-card">
                <iframe
                  title="موقعیت دفتر پارس نگار روی نقشه"
                  src={contactConfig.mapEmbedUrl}
                  className="h-56 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            ) : null}

            <div className="rounded-xl border border-border bg-white p-6 shadow-card">
              <p className="text-sm font-bold text-foreground">شبکه‌های اجتماعی</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {configuredSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    className="inline-flex items-center rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs text-secondary-foreground hover:underline"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="فرم تماس"
              title="پیام خود را بفرستید"
              description="اطلاعات لازم را تکمیل کنید؛ در اولین فرصت کاری پاسخ داده می‌شود."
            />
            <div className="mt-6 rounded-xl border border-border bg-white p-6 shadow-card sm:p-8">
              <ContactForm categories={categories} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
