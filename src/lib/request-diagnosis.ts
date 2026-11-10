export interface DiagnosisChoice {
  id: string;
  label: string;
  hint?: string;
  services?: string[];
  covers?: string[];
}

export interface DiagnosisConfig {
  stageQuestion: string;
  goalQuestion: string;
  assetQuestion: string;
  stages: DiagnosisChoice[];
  goals: DiagnosisChoice[];
  assets: DiagnosisChoice[];
}

export interface DiagnosisAnswers {
  stage: string;
  goals: string[];
  assets: string[];
}

export const UNSURE_GOAL = "unsure";
export const NO_ASSETS = "none";

const defaultConfig: DiagnosisConfig = {
  stageQuestion: "کسب‌وکار شما الان در چه مرحله‌ای است؟",
  goalQuestion: "مهم‌ترین چیزی که می‌خواهید درست شود چیست؟",
  assetQuestion: "از این موارد، کدام را همین حالا دارید؟",
  stages: [
    { id: "starting", label: "تازه شروع کرده‌ام", hint: "هنوز برند و اقلام پایه آماده نیست" },
    { id: "active", label: "فعالم؛ می‌خواهم حرفه‌ای‌تر دیده شوم", hint: "مشتری دارم اما ظاهر کارم پراکنده است" },
    { id: "growing", label: "در حال رشدم؛ نظم و پیگیری می‌خواهم", hint: "کار زیاد شده و مدیریتش سخت است" },
  ],
  goals: [
    { id: "brand", label: "ظاهر حرفه‌ای و برند یکدست", services: ["logo-design", "visual-identity"] },
    { id: "print", label: "کارت ویزیت و اقلام چاپی", services: ["business-card-design", "business-card-print"] },
    { id: "online", label: "سایت یا صفحهٔ معرفی آنلاین", services: ["service-business-website"] },
    { id: "promo", label: "تبلیغ و جذب مشتری جدید", services: ["flyer-poster-design", "flyer-brochure-print", "landing-page"] },
    { id: "orders", label: "نظم در سفارش‌ها و پیگیری مشتری", services: ["order-management", "customer-management"] },
    { id: UNSURE_GOAL, label: "مطمئن نیستم؛ مشاوره می‌خواهم", services: [] },
  ],
  assets: [
    { id: "logo", label: "لوگو", covers: ["logo-design"] },
    { id: "identity", label: "هویت بصری کامل", covers: ["logo-design", "visual-identity"] },
    { id: "card", label: "کارت ویزیت", covers: ["business-card-design"] },
    { id: "website", label: "وب‌سایت", covers: ["service-business-website", "landing-page"] },
    { id: "system", label: "سیستم ثبت سفارش یا مشتری", covers: ["order-management", "customer-management"] },
    { id: NO_ASSETS, label: "هیچ‌کدام" },
  ],
};

const salonConfig: DiagnosisConfig = {
  stageQuestion: "شما کدام‌یک هستید؟",
  goalQuestion: "این روزها بیشتر دغدغهٔ کدام را دارید؟",
  assetQuestion: "سالن شما همین حالا چه چیزهایی دارد؟",
  stages: [
    { id: "starting", label: "آرایشگر مستقل یا در حال افتتاح سالن", hint: "می‌خواهم از اول درست و حرفه‌ای شروع کنم" },
    { id: "active", label: "صاحب سالن فعال", hint: "مشتری دارم اما ظاهر برندم هم‌سطح کارم نیست" },
    { id: "growing", label: "سالن شلوغ با چند همکار", hint: "نوبت‌ها و پیگیری مشتری از دستم در رفته" },
  ],
  goals: [
    { id: "brand", label: "پیج و برند یکدست و شیک", hint: "لوگو، رنگ‌ها و قواعد طراحی پست", services: ["logo-design", "visual-identity"] },
    { id: "print", label: "کارت ویزیت، کارت نوبت و منوی خدمات", services: ["business-card-design", "brochure-catalog-design", "business-card-print"] },
    { id: "online", label: "صفحهٔ معرفی و درخواست نوبت آنلاین", services: ["service-business-website"] },
    { id: "promo", label: "تبلیغ خدمات تازه و جشنواره‌ها", services: ["flyer-poster-design", "banner-design", "flyer-brochure-print"] },
    { id: "booking", label: "نظم در نوبت‌ها", services: ["online-appointment-system"] },
    { id: "returning", label: "برگشتن مشتری‌های قبلی", services: ["customer-management"] },
    { id: UNSURE_GOAL, label: "مطمئن نیستم؛ مشاوره می‌خواهم", services: [] },
  ],
  assets: [
    { id: "logo", label: "لوگو", covers: ["logo-design"] },
    { id: "identity", label: "رنگ و فونت مشخص برند", covers: ["visual-identity"] },
    { id: "card", label: "کارت ویزیت", covers: ["business-card-design"] },
    { id: "menu", label: "منوی خدمات چاپی", covers: ["brochure-catalog-design"] },
    { id: "website", label: "سایت یا صفحهٔ معرفی", covers: ["service-business-website", "landing-page"] },
    { id: "booking", label: "سیستم نوبت‌دهی", covers: ["online-appointment-system"] },
    { id: NO_ASSETS, label: "هیچ‌کدام" },
  ],
};
const industryConfigs: Record<string, DiagnosisConfig> = {
  "beauty-salons": salonConfig,
};

export function getDiagnosisConfig(industrySlug?: string): DiagnosisConfig {
  return (industrySlug && industryConfigs[industrySlug]) || defaultConfig;
}

export function emptyDiagnosis(): DiagnosisAnswers {
  return { stage: "", goals: [], assets: [] };
}

export function hasDiagnosisAnswers(answers: DiagnosisAnswers) {
  return Boolean(answers.stage || answers.goals.length || answers.assets.length);
}

export function toggleGoal(goals: string[], id: string) {
  if (goals.includes(id)) return goals.filter((goal) => goal !== id);
  if (id === UNSURE_GOAL) return [UNSURE_GOAL];
  return [...goals.filter((goal) => goal !== UNSURE_GOAL), id];
}

export function toggleAsset(assets: string[], id: string) {
  if (assets.includes(id)) return assets.filter((asset) => asset !== id);
  if (id === NO_ASSETS) return [NO_ASSETS];
  return [...assets.filter((asset) => asset !== NO_ASSETS), id];
}

export function recommendServices(
  config: DiagnosisConfig,
  answers: Pick<DiagnosisAnswers, "goals" | "assets">,
  availableSlugs: readonly string[],
): string[] {
  const covered = new Set(
    config.assets.filter((asset) => answers.assets.includes(asset.id)).flatMap((asset) => asset.covers ?? []),
  );
  const wanted = config.goals
    .filter((goal) => answers.goals.includes(goal.id))
    .flatMap((goal) => goal.services ?? []);
  return [...new Set(wanted)].filter((slug) => !covered.has(slug) && availableSlugs.includes(slug));
}

export function describeDiagnosis(config: DiagnosisConfig, answers: DiagnosisAnswers): string[] {
  const label = (choices: DiagnosisChoice[], ids: string[]) =>
    choices.filter((choice) => ids.includes(choice.id)).map((choice) => choice.label).join("، ");
  const lines: string[] = [];
  const stage = label(config.stages, answers.stage ? [answers.stage] : []);
  if (stage) lines.push(`مرحله: ${stage}`);
  const goals = label(config.goals, answers.goals);
  if (goals) lines.push(`دغدغه‌ها: ${goals}`);
  const assets = label(config.assets, answers.assets);
  if (assets) lines.push(`دارایی‌های فعلی: ${assets}`);
  return lines;
}

function readList(value: string | null | undefined, allowed: DiagnosisChoice[]) {
  const ids = new Set(allowed.map((choice) => choice.id));
  return [...new Set((value ?? "").split(",").filter((id) => ids.has(id)))];
}

export function readDiagnosisParams(
  get: (key: string) => string | null | undefined,
  config: DiagnosisConfig,
): DiagnosisAnswers {
  const stage = get("stage") ?? "";
  return {
    stage: config.stages.some((choice) => choice.id === stage) ? stage : "",
    goals: readList(get("goals"), config.goals),
    assets: readList(get("assets"), config.assets),
  };
}

export function buildRequestHref({
  industry,
  answers,
  services,
  packageSlug,
}: {
  industry?: string;
  answers?: DiagnosisAnswers;
  services?: string[];
  packageSlug?: string;
}) {
  const params = new URLSearchParams();
  if (industry) params.set("industry", industry);
  if (answers?.stage) params.set("stage", answers.stage);
  if (answers?.goals.length) params.set("goals", answers.goals.join(","));
  if (answers?.assets.length) params.set("assets", answers.assets.join(","));
  if (services?.length) params.set("picked", services.join(","));
  if (packageSlug) params.set("package", packageSlug);
  const query = params.toString();
  return query ? `/request?${query}` : "/request";
}
