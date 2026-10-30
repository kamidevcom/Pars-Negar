export const customerTypeOptions = [
  { value: "individual", label: "شخص حقیقی" },
  { value: "retail", label: "فروشگاه و خرده‌فروشی" },
  { value: "manufacturing", label: "تولید و صنعت" },
  { value: "services", label: "خدمات و مشاوره" },
  { value: "food_hospitality", label: "غذا، رستوران و گردشگری" },
  { value: "education", label: "آموزش" },
  { value: "healthcare", label: "پزشکی و سلامت" },
  { value: "technology", label: "فناوری و ارتباطات" },
  { value: "construction", label: "ساختمان و املاک" },
  { value: "finance_legal", label: "مالی و حقوقی" },
  { value: "culture_media", label: "فرهنگ، هنر و رسانه" },
  { value: "public_nonprofit", label: "سازمان‌ها و نهادها" },
  { value: "other", label: "سایر کسب‌وکارها" },
  { value: "normal", label: "عادی (ثبت قبلی)" },
  { value: "student", label: "دانشجو (ثبت قبلی)" },
  { value: "business", label: "سازمانی (ثبت قبلی)" },
] as const;

export type CustomerType = typeof customerTypeOptions[number]["value"];
export const customerTypeLabels: Record<CustomerType, string> = Object.fromEntries(
  customerTypeOptions.map(({ value, label }) => [value, label]),
) as Record<CustomerType, string>;
