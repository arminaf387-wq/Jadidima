import { Ban, Swords } from "lucide-react";
import { ROLE_LABELS } from "@/lib/heroes";
import type { Hero } from "@/lib/types";

/**
 * کارت هیرو در گرید انتخاب.
 *
 * نکته‌ی کارایی و نرمی (رفع لگِ هاور):
 * تمام افکت‌های هاور (بلندشدن کارت، زوم تصویر، گلو، نمایش برچسب) با کلاس‌های
 * سفارشی در globals.css پیاده شده‌اند که فقط زیرِ `@media (hover: hover) and
 * (pointer: fine)` فعال می‌شوند (یعنی فقط روی دستگاه‌های با ماوس واقعی) و
 * فقط transform/opacity را انیمیت می‌کنند — نه box-shadow یا blur متحرک. این
 * یعنی روی موبایل هیچ «گیر کردن حالت هاور» بعد از تپ وجود ندارد و روی دسکتاپ
 * حرکت کاملاً روی GPU کامپوزیت می‌شود (بدون لگ، با مدت‌زمان کمی بیشتر و
 * easing نرم‌تر تا بلندشدنِ کارت ناگهانی/پرشی حس نشود).
 */
export function HeroCard({
  hero,
  used,
  selectable,
  action,
  accent,
  aspectRatio,
  onSelect,
}: {
  hero: Hero;
  used: boolean;
  selectable: boolean;
  action: "pick" | "ban" | null;
  accent: string;
  aspectRatio: string;
  onSelect: (id: number) => void;
}) {
  const inactive = used || !selectable;

  function handleClick() {
    if (inactive) return;
    onSelect(hero.id);
  }

  return (
    <button
      type="button"
      aria-disabled={inactive}
      onClick={handleClick}
      className={`hero-card group relative flex flex-col select-none overflow-hidden rounded-lg border text-right ${
        used ? "cursor-default hero-used" : "hero-interactive cursor-pointer"
      }`}
      style={{
        borderColor: "color-mix(in oklch, var(--foreground) 10%, transparent)",
        background: "color-mix(in oklch, var(--card) 55%, black 20%)",
      }}
    >
      {/* گلوی فیروزه‌ای ثابت زیر کارت — فقط opacity آن روی هاور تغییر می‌کند */}
      {!used && (
        <span
          aria-hidden
          className="hero-card-glow pointer-events-none absolute -inset-2 rounded-xl"
          style={{
            background: "radial-gradient(circle, rgba(56,224,224,0.55) 0%, rgba(56,224,224,0) 72%)",
          }}
        />
      )}

      <div className="relative w-full overflow-hidden" style={{ aspectRatio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hero.card}
          alt={hero.name}
          loading="lazy"
          className={`hero-card-image h-full w-full object-cover object-top ${used ? "grayscale" : ""}`}
        />
        {/* گرادیانت پایین برای خوانایی نام */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[var(--card)] via-[var(--card)]/50 to-transparent" />

        {/* حالت استفاده‌شده (پیک یا بن قبلی) */}
        {used && (
          <div className="absolute inset-0 grid place-items-center bg-background/45">
            <span className="rounded-md bg-background/70 px-2 py-1 text-[10px] text-muted-foreground">
              انتخاب شد
            </span>
          </div>
        )}

        {/* روکش هاور برای انتخاب (فقط وقتی واقعاً نوبت این عمل است) */}
        {!inactive && action && (
          <>
            <div
              className="hero-card-overlay absolute inset-0"
              style={{ background: `color-mix(in oklch, ${action === "ban" ? "var(--destructive)" : accent} 14%, transparent)` }}
            />
            <span className="hero-card-overlay absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg bg-background/90 px-3 py-1.5 text-xs font-600 text-foreground shadow-lg">
              {action === "ban" ? <Ban className="h-3.5 w-3.5 shrink-0" /> : <Swords className="h-3.5 w-3.5 shrink-0" />}
              <span className="whitespace-nowrap">{action === "ban" ? "بن کن" : "پیک کن"}</span>
            </span>
          </>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-2">
        <span className="font-display text-sm font-600 leading-tight text-foreground">{hero.name}</span>
        <div className="flex flex-wrap gap-1">
          {hero.roles.slice(0, 2).map((r) => (
            <span
              key={r}
              className="rounded px-1.5 py-0.5 text-[9px] leading-none text-muted-foreground"
              style={{ background: "color-mix(in oklch, black 45%, var(--foreground) 6%)" }}
            >
              {ROLE_LABELS[r]}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}
