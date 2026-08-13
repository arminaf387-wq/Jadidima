"use client";

import { Crown, Shield } from "lucide-react";
import { TEAMS } from "@/lib/draft-config";
import type { TeamId } from "@/lib/types";

/**
 * پنل انتخاب لیدر — بعد از ساخت/ورود به لابی، کاربر ابتدا در «بازیکنان
 * بدون تیم» دیده می‌شود و سپس از همین پنل انتخاب می‌کند لیدر/کاپیتانِ کدام
 * تیم باشد. طبق درخواست، جای باکس «هیدین کینگ» و «آرچ‌مادر» نسبت به بقیه‌ی
 * جاهای اپ جابه‌جا شده (اینجا آرچ‌مادر سمت راست/اول و هیدین کینگ سمت
 * چپ/دوم رندر می‌شود).
 */
export function LeaderPicker({ onChoose }: { onChoose: (team: TeamId) => void }) {
  return (
    <section className="glass-strong animate-hero-pop flex flex-col items-center gap-4 rounded-2xl p-5 text-center sm:p-7">
      <div className="flex flex-col items-center gap-1.5">
        <h2 className="font-700 text-lg text-foreground sm:text-xl">انتخاب لیدر تیم</h2>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
          پیش از ورود به اسلات‌های تیم، مشخص کن می‌خواهی کاپیتان/لیدر کدام تیم باشی.
        </p>
      </div>

      <div className="grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
        {/* باکس آرچ‌مادر (جابه‌جا شده، اول رندر می‌شود) */}
        <LeaderOption team="arch-mother" onChoose={onChoose} />
        {/* باکس هیدین کینگ (جابه‌جا شده، دوم رندر می‌شود) */}
        <LeaderOption team="hidden-king" onChoose={onChoose} />
      </div>
    </section>
  );
}

function LeaderOption({ team, onChoose }: { team: TeamId; onChoose: (team: TeamId) => void }) {
  const meta = TEAMS[team];
  const Icon = team === "hidden-king" ? Crown : Shield;
  return (
    <button
      onClick={() => onChoose(team)}
      className="group flex cursor-pointer flex-col items-center gap-3 rounded-xl border p-5 transition hover:-translate-y-0.5"
      style={{
        borderColor: "color-mix(in oklch, var(--foreground) 10%, transparent)",
        background: `color-mix(in oklch, ${meta.accent} 8%, transparent)`,
      }}
    >
      <span
        className="grid h-14 w-14 place-items-center rounded-full transition group-hover:scale-105"
        style={{
          background: `color-mix(in oklch, ${meta.accent} 18%, transparent)`,
          boxShadow: `0 0 0 1px color-mix(in oklch, ${meta.accent} 35%, transparent)`,
        }}
      >
        <Icon className="h-6 w-6" style={{ color: meta.accent }} />
      </span>
      <span className="flex flex-col items-center gap-0.5">
        <span className="font-display text-base tracking-normal" style={{ color: meta.accent }}>
          {meta.name}
        </span>
        <span className="text-[11px] text-muted-foreground">لیدر این تیم شو</span>
      </span>
    </button>
  );
}
