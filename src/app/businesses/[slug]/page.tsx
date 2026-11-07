import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BusinessProfilePanel } from "@/components/businesses/business-profile-panel";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { binSection } from "@/data/site-config";
import { getBusinessBySlug, getBusinesses } from "@/lib/data";
import { createPageMetadata } from "@/lib/metadata";
import { getBusinessProfileStructuredData } from "@/lib/structured-data";

export async function generateStaticParams() {
  const profiles = await getBusinesses();
  return profiles.map((business) => ({ slug: business.slug }));
}

export async function generateMetadata(
  props: PageProps<"/businesses/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const business = await getBusinessBySlug(slug);
  if (!business) {
    notFound();
  }
  const pageTitle = business.nameEn
    ? `${business.name} (${business.nameEn}) | شناسنامه ${binSection.nameFa}`
    : `${business.name} | شناسنامه ${binSection.nameFa}`;

  return {
    ...createPageMetadata({
      title: `${business.name} | ${binSection.name}`,
      absoluteTitle: pageTitle,
      description: business.seoDescription ?? business.summary,
      path: `/businesses/${business.slug}`,
      image: business.coverImage ?? business.imageUrl,
      imageAlt: `شناسنامه ${business.name} در ${binSection.nameFa}`,
    }),
    icons: {
      icon: [{ url: "/brand/bin-mark.jpg", type: "image/jpeg" }],
      apple: [{ url: "/brand/bin-mark.jpg", type: "image/jpeg" }],
    },
  };
}

export default function BusinessProfilePage(
  props: PageProps<"/businesses/[slug]">,
) {
  return (
    <Suspense
      fallback={
        <Container size="fluid">
          <DetailSkeleton />
        </Container>
      }
    >
      <BusinessProfileDetail params={props.params} />
    </Suspense>
  );
}

async function BusinessProfileDetail({
  params,
}: Pick<PageProps<"/businesses/[slug]">, "params">) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) {
    notFound();
  }

  return (
    <>
      <JsonLd data={getBusinessProfileStructuredData(business)} />
      <BusinessProfilePanel business={business} />
    </>
  );
}
