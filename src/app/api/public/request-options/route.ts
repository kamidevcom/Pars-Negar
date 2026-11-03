import { NextResponse } from "next/server";
import { businessTypes } from "@/data/business-types";
import { getCategories, getIndustries, getPackages, getServices } from "@/lib/data";

export async function GET() {
  try {
    const [categories, services, packages, industries] = await Promise.all([
      getCategories(), getServices(), getPackages(), getIndustries(),
    ]);
    return NextResponse.json({
      categories,
      services,
      packages: packages.map(({ slug, title, includes }) => ({ slug, title, includes })),
      businessTypes: [...businessTypes],
      industries: industries.map(({ slug, title }) => ({ slug, title })),
    }, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" } });
  } catch {
    return NextResponse.json({ error: "بارگذاری فرم ممکن نشد." }, { status: 503 });
  }
}
