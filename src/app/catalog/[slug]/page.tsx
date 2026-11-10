import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogLanding } from "@/components/catalog/catalog-landing";
import { Container } from "@/components/ui/container";
import { DetailSkeleton } from "@/components/pages/skeletons";
import { getCatalogBySlug, getCatalogSlugs } from "@/data/catalogs";
import { createPageMetadata } from "@/lib/metadata";

export async function generateStaticParams() {
  return getCatalogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/catalog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const catalog = getCatalogBySlug(slug);
  if (!catalog) {
    return createPageMetadata({ title: "کاتالوگ پیدا نشد", path: "/" });
  }

  return createPageMetadata({
    absoluteTitle: catalog.seoTitle,
    description: catalog.seoDescription,
    path: `/catalog/${catalog.slug}`,
    image: catalog.hero.image,
    imageAlt: catalog.businessName,
  });
}

export default function CatalogPage(props: PageProps<"/catalog/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container>
          <DetailSkeleton />
        </Container>
      }
    >
      <CatalogPageContent params={props.params} />
    </Suspense>
  );
}

async function CatalogPageContent({
  params,
}: Pick<PageProps<"/catalog/[slug]">, "params">) {
  const { slug } = await params;
  const catalog = getCatalogBySlug(slug);
  if (!catalog) {
    notFound();
  }

  return <CatalogLanding catalog={catalog} />;
}
