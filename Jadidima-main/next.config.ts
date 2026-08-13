import type { NextConfig } from "next";

// این پروژه به‌صورت Static Export ساخته می‌شود و روی هاست cPanel در زیرپوشه‌ی
// https://deadbug.ir/draft/ (نه ریشه‌ی دامنه) آپلود می‌شود. به همین دلیل
// basePath باید "/draft" باشد تا تمام مسیرهای تولیدشده (_next/, images/ و ...)
// با پیشوند درست ساخته شوند و به ۴۰۴ نخورند.
const nextConfig: NextConfig = {
  output: "export",
  basePath: "/draft",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
