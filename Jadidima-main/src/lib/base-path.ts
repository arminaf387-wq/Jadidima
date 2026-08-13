// این پروژه به‌صورت Static Export و در زیرپوشه‌ی /draft/ (نه ریشه‌ی دامنه)
// روی هاست آپلود می‌شود (https://deadbug.ir/draft/). چون basePath در
// next.config.ts روی "/draft" تنظیم شده، Next.js به‌صورت خودکار فقط مسیرهای
// تولیدشده‌ی خودش (_next/...، next/link، next/image) را با این پیشوند
// می‌سازد؛ اما اگر در کد به فایل‌های داخل پوشه‌ی public (مثل تصاویر یا
// فونت‌ها) با مسیر مطلق ("/images/...") اشاره کنیم، باید خودمان این پیشوند
// را دستی اضافه کنیم وگرنه آن فایل از ریشه‌ی دامنه خواسته می‌شود و ۴۰۴
// می‌گیرد. این ثابت و تابع کمکی دقیقاً همین کار را انجام می‌دهند.
export const BASE_PATH = "/draft";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}
