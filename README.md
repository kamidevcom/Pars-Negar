# پارس نگار

سایت پارس نگار و پنل مدیریت آن. Next.js 16 (App Router، Cache Components)، React 19، Tailwind 4، دیتابیس Neon (PostgreSQL)، اعلان درخواست‌ها با ربات تلگرام یا بله.

## اجرای محلی

```bash
npm ci
cp .env.example .env.local   # مقادیر را پر کنید
npm run dev
```

بدون `DATABASE_URL` در حالت توسعه، کاتالوگ از `src/data` خوانده می‌شود؛ ثبت فرم‌ها و پنل مدیریت به دیتابیس نیاز دارند.

## ساختار

| مسیر | محتوا |
| --- | --- |
| `src/app` | صفحه‌ها و API‌ها (`/api/submissions` فرم‌های عمومی، `/api/admin/*` پنل) |
| `src/components` | کامپوننت‌ها به تفکیک بخش (`ui` مشترک، `admin`، `forms`، `beauty-salon`، …) |
| `src/lib/data.ts` | تنها نقطهٔ خواندن داده برای صفحه‌ها |
| `src/lib/server` | دسترسی به دیتابیس، احراز هویت مدیر، تلگرام (فقط سمت سرور) |
| `src/data` | محتوای ثابت؛ کاتالوگ خدمات اینجا فقط نسخهٔ پشتیبان است و منبع اصلی دیتابیس است |
| `db/migrations` | تغییرات دیتابیس |

## دیتابیس

مایگریشن‌ها دستی و به ترتیب نام اجرا می‌شوند (هر دو فایل `0005` لازم‌اند). همهٔ فایل‌ها تا `0013` روی دیتابیس `pars_negar` در پروژهٔ Neon `pars-negar-site` اجرا شده‌اند. `0013` فقط یک بار قابل اجراست. مایگریشن جدید را با شمارهٔ بعدی (`0014_…`) بسازید و بعد از اجرا اینجا ثبت کنید.

## انتشار روی سرور

پیش‌نیاز: Node.js 20 یا بالاتر.

```bash
npm ci
npm run build   # در زمان build به DATABASE_URL دسترسی لازم است
npm start       # پیش‌فرض پورت 3000؛ با pm2 یا systemd همیشه روشن نگه دارید
```

پشت nginx با HTTPS قرار بگیرد. این سه خط برای محدودیت تعداد درخواست ضروری است؛ بدون آن همهٔ کاربران یک IP حساب می‌شوند و بعد از ۵ درخواست در ۱۰ دقیقه فرم برای همه بسته می‌شود:

```nginx
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
```

هدر `Strict-Transport-Security` را هم در nginx اضافه کنید.

## چک‌لیست قبل از انتشار

- [ ] همهٔ متغیرهای `.env.example` روی سرور تنظیم شده‌اند (بدون `SUBMISSION_HASH_SECRET` هیچ فرمی ثبت نمی‌شود).
- [ ] از خود سرور، دسترسی به دیتابیس، Vercel Blob و تلگرام (یا رلهٔ آن) بررسی شده است:
      `node -e "require('@neondatabase/serverless').neon(process.env.DATABASE_URL).query('select 1').then(() => console.log('db ok'))"`
      و `curl -sI https://blob.vercel-storage.com` و `curl -sI https://api.telegram.org`
- [ ] اگر تلگرام از سرور در دسترس نیست، `TELEGRAM_API_BASE_URL` به رله یا `https://tapi.bale.ai` (با توکن و چت ربات بله) تنظیم شده است.
- [ ] تنظیمات nginx بالا اعمال شده است.
- [ ] یک درخواست واقعی از صفحهٔ سالن زیبایی ثبت و در `/admin` و پیام‌رسان دیده شده است؛ سپس از پنل حذف شده است.
- [ ] `https://pars-negar-co.ir/sitemap.xml` در Google Search Console ثبت شده است.
- [ ] نسخهٔ پشتیبان: در Neon شاخهٔ `backup-before-launch-2026-11-01` وجود دارد؛ بازهٔ بازیابی خودکار فقط ۶ ساعت است.
