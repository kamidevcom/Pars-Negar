import { IndustryCard } from "@/components/industries/industry-card";
import { PageHero } from "@/components/pages/page-hero";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIndustries } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import heroStyles from "../services/services.module.css";

export const metadata = createPageMetadata({
  title: "حوزه‌های فعالیت",
  description:
    "پارس نگار با نیازهای مشاوران املاک، سالن‌های زیبایی، کسب‌وکارهای خدماتی، فروشگاه‌ها و استارتاپ‌ها آشناست؛ پیشنهادها برای هر حوزه بومی‌سازی شده است.",
  path: "/industries",
});

export default async function IndustriesPage() {
  const industries = await getIndustries();

  return (
    <>
      <PageHero
        imageSrc="/images/covers/pages/industries.webp"
        imageQuality={90}
        className={heroStyles.hero}
        eyebrow="حوزه‌های فعالیت"
        title={"هر کسب‌وکار،\nچالش‌های خودش را دارد"}
      />

      <section className="py-10 md:py-14">
        <Container>
          <SectionHeading
            title="حوزه خود را انتخاب کنید"
            description="اگر حوزه شما در این فهرست نیست، نگران نباشید؛ خدمات ما به حوزه خاصی محدود نیست و از فرم مشاوره می‌توانید نیاز خود را ثبت کنید."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry) => (
              <IndustryCard key={industry.id} industry={industry} />
            ))}
          </div>
        </Container>
      </section>

      <CTASection
        title="حوزه شما در فهرست نیست؟"
        description="نیاز کسب‌وکار خود را توضیح دهید؛ پیشنهاد متناسب با همان حوزه و شرایط شما آماده می‌شود."
        primaryAction={{ label: "ثبت درخواست پروژه", href: "/request" }}
        secondaryAction={{ label: "درخواست مشاوره", href: "/consultation" }}
      />
    </>
  );
}
