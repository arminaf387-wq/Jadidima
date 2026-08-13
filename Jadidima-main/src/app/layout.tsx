import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

// نکته‌ی مهم درباره‌ی فونت‌ها:
// این پروژه به‌صورت Static Export (output: "export") ساخته و روی هاست
// cPanel آپلود می‌شود. در تست روی محیطی بدون دسترسی به fonts.googleapis.com،
// next/font/google باعث شکست build با خطای «Failed to fetch Font» می‌شد.
// به همین دلیل فونت‌های Vazirmatn و Sora به‌صورت فایل واقعی .woff2 در
// public/fonts/ قرار گرفته و از طریق @font-face دستی در globals.css لود
// می‌شوند — این روش هیچ وابستگی زمان build/runtime به گوگل‌فونت ندارد و در
// Static Export همیشه قابل‌اطمینان است.

export const metadata: Metadata = {
  title: "Deadbug | سیستم درفت ددلاک",
  description: "سیستم درفت ددلاک — لابی بساز، تیم‌ها را با پیک و بن حرفه‌ای بچین.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
