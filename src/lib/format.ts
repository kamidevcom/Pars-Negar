const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export function formatPersianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatPersianNumber(value: number): string {
  return toPersianDigits(new Intl.NumberFormat("fa-IR").format(value));
}

export function formatServicePrice(
  service: {
    priceType?: "fixed" | "from" | "quote";
    priceAmount?: number;
  },
  options?: { omitFromPrefix?: boolean },
): string {
  if (service.priceType === "quote" || service.priceAmount === undefined) {
    return "استعلام قیمت";
  }
  const amount = `${formatPersianNumber(service.priceAmount)} تومان`;
  if (service.priceType === "from" && !options?.omitFromPrefix) {
    return `شروع از ${amount}`;
  }
  return amount;
}
