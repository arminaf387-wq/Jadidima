# Deadbug Draft — سیستم درفت ددلاک (Deadlock)

فن‌سایت **Deadbug**: سیستم Draft (پیک/بن) وب فارسی برای بازی Deadlock.
فرانت‌اند با Next.js (App Router) + React + Tailwind CSS ساخته شده و به‌صورت
**Static Export** بیلد می‌شود تا روی هاست اشتراکی/cPanel (بدون نیاز به سرور
Node.js) قابل‌آپلود باشد.

## اطلاعات دیپلوی

- دامنه‌ی نهایی: https://deadbug.ir
- بک‌اند PHP (جدا از این ریپو): `https://deadbug.ir/DeadbugDraft/`
- فرانت‌اند استاتیک (خروجی همین پروژه): `https://deadbug.ir/draft/`

چون فرانت‌اند در زیرپوشه‌ی `/draft/` آپلود می‌شود (نه ریشه‌ی دامنه)،
`next.config.ts` این‌طور تنظیم شده:

```ts
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/draft",
  images: {
    unoptimized: true,
  },
};
```

با این تنظیم، تمام مسیرهای تولیدشده در build (فایل‌های `_next/`، تصاویر و
فونت‌های داخل `public/`) با پیشوند `/draft/` ساخته می‌شوند.

> نکته: فایل‌هایی که در کد به مسیر مطلق پوشه‌ی `public` اشاره می‌کنند (مثلاً
> تصویر پس‌زمینه‌ی اتمسفر یا فونت‌ها) به‌صورت خودکار پیشوند basePath را
> نمی‌گیرند (این رفتار فقط برای مسیرهای تولیدی خودِ Next.js مثل `_next/`،
> `next/link`، `next/image` اعمال می‌شود). به همین دلیل از تابع کمکی
> `withBasePath` در `src/lib/base-path.ts` و همچنین مسیر کامل `/draft/...`
> داخل `@font-face` در `globals.css` استفاده شده است.

## فونت‌ها (Vazirmatn + Sora)

در تست روی محیطی بدون دسترسی به `fonts.googleapis.com`، استفاده از
`next/font/google` باعث شکست `next build` با خطای «Failed to fetch Font»
می‌شد. برای رفع کامل این مشکل و اطمینان از پایداری در Static Export،
**فونت‌ها به‌صورت کاملاً محلی (self-hosted) پیاده‌سازی شدند**:

- فایل‌های واقعی و معتبر `.woff2` (بررسی‌شده با مجیک‌بایت `wOF2`) در مسیر
  `public/fonts/` قرار گرفته‌اند:
  - `Vazirmatn-Variable.woff2` (فونت وریبل رسمی از ریپازیتوری
    `rastikerdar/vazirmatn`، تمام وزن‌های ۱۰۰ تا ۹۰۰ در یک فایل)
  - `Sora-Variable.woff2` (فونت وریبل رسمی Sora از CDN فونت‌سورس، وزن‌های
    ۱۰۰ تا ۸۰۰)
- این دو با `@font-face` دستی در `src/app/globals.css` تعریف شده‌اند و
  `next/font/google` به‌طور کامل از `layout.tsx` حذف شده است.
- نتیجه: **هیچ وابستگی زمان build یا runtime به گوگل‌فونت وجود ندارد** و
  build همیشه (حتی بدون اینترنت به fonts.googleapis.com) موفق است.

## بیلد و خروجی استاتیک

```bash
npm install
npm run build   # خروجی نهایی در پوشه‌ی out/ ساخته می‌شود
```

پوشه‌ی `out/` (که همراه سورس در همین ریپو commit شده) را باید عیناً روی
`public_html/draft/` در cPanel آپلود کنید. چون خروجی از قبل به‌طور کامل
بازسازی شده (تمام فایل‌ها با basePath و فونت‌های جدید)، **باید همه‌ی
فایل‌های داخل `public_html/draft/` جایگزین شوند** (نه فقط چند فایل) —
هش/نام برخی چانک‌های `_next/static/chunks/*.js` بین بیلدها تغییر می‌کند و
فایل‌های قدیمی باقی‌مانده باعث ناسازگاری نسخه می‌شوند. ساده‌ترین و
مطمئن‌ترین کار: محتوای فعلی `public_html/draft/` را کامل پاک و کل محتوای
`out/` را جایگزین کنید.

## نکته درباره‌ی محیط توسعه‌ی این پلتفرم

این پروژه در پلتفرم توسعه از قالب Next.js + PostgreSQL/Drizzle شروع شده
است (پوشه‌ی `src/db` و health-check DB برای همان قالب اولیه است و در
سایت نهایی استفاده نمی‌شود، چون تمام منطق درفت سمت کلاینت است و داده‌ها
در آینده از طریق بک‌اند PHP جدا تأمین می‌شوند). چون خروجی نهایی
`output: "export"` است، مسیر `next start` / سرور Node در حالت production
اصلاً پشتیبانی نمی‌شود (خود Next.js این را در مستندات Static Export اعلام
می‌کند: *"next start" does not work with "output: export" configuration*)
— این یعنی سایت هیچ سرور Node زمان اجرا ندارد و صرفاً فایل استاتیک است؛
بنابراین health-check مبتنی بر سرور در پیش‌نمایش‌های این پلتفرم برای این
نوع پروژه به‌طور ذاتی قابل‌اجرا نیست، ولی خروجی `npm run build` و پوشه‌ی
`out/` به‌طور کامل و بدون خطا تولید می‌شود که معیار واقعی صحت این نوع
پروژه است.

## به‌روزرسانی (رفع سه مشکل دیپلوی)

### ۱. پوشه‌ی `api-php/` بازسازی شد
پوشه‌ی `api-php/` که قبلاً از مخزن گم شده بود، کامل بازسازی شد:
- `bootstrap.php` — اتصال دیتابیس (PDO/MySQL)، هدرهای CORS، پیکربندی درفت (باید با `src/lib/draft-config.ts` یکی بماند) و منطق مشترک (سریالایز وضعیت، auto-advance هنگام اتمام تایمر).
- `db-config.php` — تنظیمات اتصال به `aiveir_DeadbugDraft` روی `localhost`.
- `schema.sql` — جدول‌های `lobbies`، `participants`، `draft_selections` (تمام timestamp ها UTC).
- ۸ endpoint: `create-lobby.php`, `join-lobby.php`, `get-lobby-state.php`, `pick-ban.php`, `choose-leader.php`, `start-draft.php`, `reset-draft.php`, `become-spectator.php`.

⚠️ نکته‌ی حیاتی تایمر: تمام timestamp های ذخیره‌شده (`turn_ends_at` و غیره) با UTC هستند (`date_default_timezone_set('UTC')` + `SET time_zone = '+00:00'` روی اتصال MySQL + `UTC_TIMESTAMP()` در schema.sql) تا اختلاف تایم‌زون سرور/کلاینت باعث محاسبه‌ی غلط تایمر نشود.

### ۲. لینک دعوت اصلاح شد
باگ در `src/components/draft/draft-header.tsx` (تابع `ShareChip`) بود: لینک با
`${window.location.origin}/lobby/${code}` ساخته می‌شد که نه basePath داشت و
نه مسیر واقعی معتبری بود (چون `/lobby/[code]` به‌صورت مسیر پویا در این پروژه
اصلاً وجود ندارد و در Static Export هم از قبل به فایل تبدیل نمی‌شد → ۴۰۴).

فرمت جدید:
```
https://deadbug.ir/draft/?code=XXXXXX
```
یعنی `${window.location.origin}${BASE_PATH}/?code=${code}` (با `BASE_PATH` از
`src/lib/base-path.ts`). صفحه‌ی اصلی (`src/components/draft-app.tsx`) این
query parameter را در بارگذاری می‌خواند و کاربر را مستقیم به فرم «ورود با
کد» با کدِ از‌پیش‌پرشده می‌برد.

### ۳. اتصال فرانت‌اند به بک‌اند جدید
`src/lib/api-client.ts` ساخته شد: به‌صورت عمدی `https://deadbug.ir/DeadbugDraft`
Hardcode شده (چون در Static Export امکان خواندن env در زمان اجرای مرورگر
نیست و دامنه‌ی نهایی ثابت است) و فیلدهای بدنه‌ی هر درخواست دقیقاً با آنچه
PHP جدید انتظار دارد یکی است: `clientId`، `lobbyCode`، `displayName`،
`team`، `heroId`. این کلاینت در `use-draft.ts` و `lobby-gateway.tsx` به کار
گرفته شده: اگر بک‌اند در دسترس باشد، لابی/درفت واقعاً روی سرور sync
می‌شود (poll هر ۲ ثانیه)؛ اگر در دسترس نباشد (مثلاً پیش‌نمایش فرانت‌اند به
تنهایی)، بدون خطا به حالت دموی محلی قبلی برمی‌گردد.

## دیپلوی روی هاست (این‌بار هم بک‌اند هم فرانت‌اند عوض شده‌اند)

- محتوای پوشه‌ی `api-php/` را در `public_html/DeadbugDraft/` جایگزین کنید
  (تمام فایل‌های `.php` + `schema.sql`؛ اگر `schema.sql` قبلاً اجرا شده،
  نیازی به اجرای دوباره نیست مگر بخواهید دیتابیس را از صفر بسازید).
- محتوای پوشه‌ی `out/` را به‌طور کامل در `public_html/draft/` جایگزین کنید
  (پاک‌کردن کامل قبلی و کپی کامل جدید، چون نام چانک‌های `_next/static` بین
  بیلدها تغییر می‌کند).
