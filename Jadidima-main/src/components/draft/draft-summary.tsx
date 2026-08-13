"use client";

import { useEffect } from "react";
import { Ban, Crown, Shield, Swords, X } from "lucide-react";
import { TEAMS } from "@/lib/draft-config";
import { getHeroById } from "@/lib/heroes";
import type { DraftController } from "./use-draft";
import type { TeamId } from "@/lib/types";

/**
 * مودال «جزئیات کامل درفت» — فقط بعد از اتمام درفت (phase === "complete")
 * قابل نمایش است. برای هر تیم به‌صورت واضح و بزرگ (اما نه بیش‌ازحد) نشان
 * می‌دهد: کاپیتان تیم، ترتیب پیک‌ها به‌همراه نام و تصویر هیرو، و هیروهای
 * بن‌شده. طراحی برای موبایل هم بهینه شده (تک‌ستونه و اسکرول‌پذیر).
 */
export function DraftSummary({ draft, onClose }: { draft: DraftController; onClose: () => void }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 p-3 backdrop-blur-sm sm:p-6"
      style={{ animation: "hero-pop 0.24s cubic-bezier(0.22,1,0.36,1)" }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-strong thin-scroll flex max-h-[88vh] w-full max-w-3xl flex-col gap-4 overflow-y-auto rounded-2xl p-4 shadow-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <h2 className="font-700 text-base text-foreground sm:text-lg">جزئیات کامل درفت</h2>
            <p className="text-[11px] text-muted-foreground sm:text-xs">کد لابی: {draft.code}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="بستن"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-secondary/40 text-muted-foreground transition hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* هم‌راستا با جابه‌جایی موقعیت تیم‌ها در بقیه‌ی اپ: Archmother اول/راست، Hidden King دوم/چپ. */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <TeamSummary team="arch-mother" draft={draft} />
          <TeamSummary team="hidden-king" draft={draft} />
        </div>
      </div>
    </div>
  );
}

function TeamSummary({ team, draft }: { team: TeamId; draft: DraftController }) {
  const meta = TEAMS[team];
  const Icon = team === "hidden-king" ? Crown : Shield;
  const picks = draft.picksByTeam(team);
  const bans = draft.bansByTeam(team);
  const captain = draft.participants.find((p) => p.team === team && p.role === "captain");

  return (
    <section
      className="flex flex-col gap-3 rounded-xl border p-3 sm:p-4"
      style={{
        borderColor: `color-mix(in oklch, ${meta.accent} 30%, transparent)`,
        background: `color-mix(in oklch, ${meta.accent} 6%, transparent)`,
      }}
    >
      <header className="flex items-center gap-2">
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: meta.accent }} />
        <span className="font-display text-sm tracking-normal sm:text-base" style={{ color: meta.accent }}>
          {meta.name}
        </span>
        {captain && (
          <span className="mr-auto truncate text-[11px] text-muted-foreground sm:text-xs">
            کاپیتان: {captain.name}
          </span>
        )}
      </header>

      <div className="flex flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-500 text-muted-foreground sm:text-xs">
          <Swords className="h-3.5 w-3.5" /> پیک‌ها ({picks.length}/6)
        </span>
        {picks.length === 0 ? (
          <p className="rounded-lg bg-background/30 px-3 py-2 text-[11px] text-muted-foreground/70 sm:text-xs">
            پیکی ثبت نشد.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {picks.map((sel, i) => {
              const hero = getHeroById(sel.heroId);
              return (
                <li
                  key={sel.heroId}
                  className="flex items-center gap-2.5 rounded-lg bg-background/30 p-1.5 sm:p-2"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-background/60 text-[10px] text-muted-foreground sm:h-7 sm:w-7 sm:text-xs">
                    {i + 1}
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-background/60 sm:h-10 sm:w-10">
                    {hero && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={hero.icon} alt={hero.name} className="h-full w-full object-cover" />
                    )}
                  </span>
                  <span className="truncate text-xs font-600 text-foreground sm:text-sm">
                    {hero?.name ?? "نامشخص"}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-500 text-muted-foreground sm:text-xs">
          <Ban className="h-3.5 w-3.5" /> بن‌ها ({bans.length}/2)
        </span>
        {bans.length === 0 ? (
          <p className="rounded-lg bg-background/30 px-3 py-2 text-[11px] text-muted-foreground/70 sm:text-xs">
            بنی ثبت نشد.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {bans.map((sel) => {
              const hero = getHeroById(sel.heroId);
              return (
                <li
                  key={sel.heroId}
                  className="flex items-center gap-2 rounded-lg bg-background/30 p-1.5 pl-3"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-background/60 sm:h-9 sm:w-9">
                    {hero && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={hero.icon} alt={hero.name} className="h-full w-full object-cover grayscale" />
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground sm:text-sm">{hero?.name ?? "نامشخص"}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
