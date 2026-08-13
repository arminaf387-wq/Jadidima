// این پروژه به‌صورت Static Export (output: "export") ساخته و روی هاست
// cPanel (بدون سرور Node.js) دیپلوی می‌شود. به همین دلیل این Route Handler
// باید کاملاً استاتیک باشد (بدون dynamic = "force-dynamic" و بدون تماس
// زمان‌اجرا با دیتابیس) تا با output: "export" سازگار باشد. این endpoint
// صرفاً برای health-check محیط توسعه/پیش‌نمایش نگه داشته شده و در دیپلوی
// نهایی (فایل استاتیک) هیچ نقشی در منطق واقعی درفت ندارد.
export const dynamic = "force-static";

export async function GET() {
  return Response.json({ ok: true });
}
