import { toPersianDigits } from "@/lib/format";

async function getCurrentYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

export async function CopyrightYear() {
  const year = await getCurrentYear();
  return <span>{toPersianDigits(year)}</span>;
}
