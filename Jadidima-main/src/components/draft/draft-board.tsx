"use client";

import { useState } from "react";
import { Ban, Crown, FileSearch, Play, RotateCcw, Shield } from "lucide-react";
import { BANS_PER_TEAM, TEAMS } from "@/lib/draft-config";
import { getHeroById } from "@/lib/heroes";
import type { DraftSelection, TeamId } from "@/lib/types";
import { DraftTimer } from "./draft-timer";
import { ConfirmDialog } from "./confirm-dialog";
import type { DraftController } from "./use-draft";

/** تابلوی درفت: بن‌های هر تیم + تایمر مرکزی + وضعیت فاز. */
export function DraftBoard({
  draft,
  isHost,
  onShowSummary,
}: {
  draft: DraftController;
  isHost: boolean;
  onShowSummary: () => void;
}) {
  const { phase, timeLeft, activeTeam, bansByTeam, start, reset, isComplete } = draft;
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const statusText =
    phase === "waiting"
      ? "در انتظار شروع درفت توسط میزبان…"
      : isComplete
        ? "درفت کامل شد! تیم‌ها آماده‌اند."
        : activeTeam
          ? `نوبت ${TEAMS[activeTeam].name} — ${draft.activeStep?.action === "ban" ? "بن" : "پیک"}`
          : "";

  return (
    <section className="glass flex flex-col items-center gap-4 rounded-2xl p-4 sm:p-6">
      {/*
        موقعیت دو تیم جابه‌جا شده (Archmother سمت راست/اول، Hidden King سمت
        چپ/دوم) — هم‌راستا با LeaderPicker. رنگ هر تیم از TEAMS[team].accent
        می‌آید و به موقعیت وابسته نیست، پس با این جابه‌جایی تغییر نمی‌کند.
        پراپ mirror فقط جهت بصری آیکون‌های بن (برای تقارن با تایمر مرکزی)
        است و به موقعیت (ستون سوم) می‌چسبد، نه به هویت تیم.
      */}
      <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex flex-col items-start gap-2 sm:items-center">
          <TeamBadge team="arch-mother" active={activeTeam === "arch-mother"} />
          <TeamBans team="arch-mother" bans={bansByTeam("arch-mother")} active={activeTeam === "arch-mother"} />
        </div>

        <DraftTimer timeLeft={timeLeft} active={phase === "drafting"} accent={activeTeam ? TEAMS[activeTeam].accent : undefined} />

        <div className="flex flex-col items-end gap-2 sm:items-center">
          <TeamBadge team="hidden-king" active={activeTeam === "hidden-king"} />
          <TeamBans team="hidden-king" bans={bansByTeam("hidden-king")} active={activeTeam === "hidden-king"} mirror />
        </div>
      </div>

      <div className="flex w-full flex-col items-center gap-3 px-2">
        <p className="text-center text-sm font-500 text-foreground/90">{statusText}</p>

        {isHost && phase === "waiting" && (
          <button
            onClick={start}
            className="glow-btn flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-600 text-primary-foreground"
          >
            <Play className="h-4 w-4" />
            شروع درفت
          </button>
        )}

        {isHost && isComplete && (
          <div className="flex flex-col items-center gap-2.5">
            <button
              onClick={reset}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-secondary/40 px-5 py-2.5 text-sm font-600 text-foreground transition hover:border-primary/40"
            >
              <RotateCcw className="h-4 w-4" />
              درفت جدید
            </button>
            <button
              onClick={onShowSummary}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-5 py-2.5 text-sm font-600 text-primary transition hover:bg-primary/20"
            >
              <FileSearch className="h-4 w-4" />
              مشاهده جزئیات کامل درفت
            </button>
          </div>
        )}

        {/* دکمه‌ی ریست: پایین و وسط، زیر یک برچسب کوچک راهنما */}
        {isHost && phase === "drafting" && (
          <div className="mt-1 flex flex-col items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground/70">نوبت بازیکن</span>
            <button
              onClick={() => setConfirmResetOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border/60 bg-secondary/30 px-3 py-1.5 text-xs font-500 text-muted-foreground transition hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive-foreground"
              title="ریست درفت"
            >
              <RotateCcw className="h-3 w-3" />
              ریست
            </button>
          </div>
        )}
      </div>

      {confirmResetOpen && (
        <ConfirmDialog
          title="آیا می‌خواهید درفت را ریست کنید؟"
          description="با تأیید این عمل، تمام پیک‌ها و بن‌های ثبت‌شده پاک می‌شوند و درفت از ابتدا شروع می‌شود."
          confirmLabel="بله، ریست کن"
          cancelLabel="انصراف"
          onConfirm={() => {
            reset();
            setConfirmResetOpen(false);
          }}
          onCancel={() => setConfirmResetOpen(false)}
        />
      )}
    </section>
  );
}

function TeamBadge({ team, active }: { team: TeamId; active: boolean }) {
  const meta = TEAMS[team];
  const Icon = team === "hidden-king" ? Crown : Shield;
  return (
    <div
      className="flex items-center gap-2 rounded-xl px-3 py-1.5 transition-colors"
      style={{
        background: active ? `color-mix(in oklch, ${meta.accent} 16%, transparent)` : "transparent",
        boxShadow: active ? `0 0 0 1px color-mix(in oklch, ${meta.accent} 40%, transparent)` : undefined,
      }}
    >
      <Icon className="h-4 w-4" style={{ color: meta.accent }} />
      <span className="font-display tracking-normal text-sm" style={{ color: meta.accent }}>
        {meta.name}
      </span>
    </div>
  );
}

function TeamBans({
  team,
  bans,
  active,
  mirror,
}: {
  team: TeamId;
  bans: DraftSelection[];
  active: boolean;
  mirror?: boolean;
}) {
  const meta = TEAMS[team];
  const slots = Array.from({ length: BANS_PER_TEAM });
  return (
    <div className={`flex items-center gap-2 ${mirror ? "flex-row-reverse" : ""}`}>
      {slots.map((_, i) => {
        const sel = bans[i];
        const hero = sel ? getHeroById(sel.heroId) : undefined;
        const isNext = active && i === bans.length;
        return (
          <div
            key={i}
            className="relative grid h-14 w-14 place-items-center overflow-hidden rounded-lg border sm:h-16 sm:w-16"
            style={{
              borderColor: isNext
                ? "var(--destructive)"
                : hero
                  ? `color-mix(in oklch, ${meta.accent} 40%, transparent)`
                  : "color-mix(in oklch, var(--foreground) 8%, transparent)",
              background: "color-mix(in oklch, var(--background) 55%, transparent)",
            }}
          >
            {hero ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hero.icon} alt={hero.name} className="h-full w-full object-cover grayscale" />
            ) : (
              <Ban className="h-5 w-5 text-muted-foreground/40 sm:h-6 sm:w-6" />
            )}
          </div>
        );
      })}
    </div>
  );
}
