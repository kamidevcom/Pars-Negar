export interface PricedCartService {
  slug: string;
  title: string;
  categorySlug: string;
  priceAmount?: number;
  priceType?: "fixed" | "from" | "quote";
}

export interface CartLineItem {
  slug: string;
  title: string;
  categorySlug: string;
  priceType: "fixed" | "from" | "quote";
  listPrice: number;
  payablePrice: number;
  discounted: boolean;
}

export interface CartQuote {
  lines: CartLineItem[];
  payableTotal: number;
  discountedDesignSlugs: string[];
}

function isPayableService(service: PricedCartService) {
  return Boolean(
    service.priceAmount &&
      service.priceAmount > 0 &&
      service.priceType !== "quote",
  );
}

/** Same pricing rules as the floating service cart (print unlocks 50% on design). */
export function buildCartQuote(services: PricedCartService[]): CartQuote {
  const payable = services.filter(isPayableService);
  const printItemCount = payable.filter((item) => item.categorySlug === "print").length;
  const discountedDesignSlugs = payable
    .filter((item) => item.categorySlug === "design-brand")
    .slice(0, printItemCount)
    .map((item) => item.slug);
  const discounted = new Set(discountedDesignSlugs);

  const lines: CartLineItem[] = payable.map((item) => {
    const listPrice = item.priceAmount ?? 0;
    const isDiscounted = discounted.has(item.slug);
    return {
      slug: item.slug,
      title: item.title,
      categorySlug: item.categorySlug,
      priceType: item.priceType ?? "fixed",
      listPrice,
      payablePrice: isDiscounted ? Math.ceil(listPrice / 2) : listPrice,
      discounted: isDiscounted,
    };
  });

  return {
    lines,
    payableTotal: lines.reduce((sum, line) => sum + line.payablePrice, 0),
    discountedDesignSlugs,
  };
}

export function summarizeCartTitle(lines: CartLineItem[]) {
  if (!lines.length) return "سفارش وب‌سایت";
  if (lines.length === 1) return lines[0].title;
  if (lines.length === 2) return `${lines[0].title} و ${lines[1].title}`;
  return `${lines[0].title} و ${lines.length - 1} مورد دیگر`;
}
