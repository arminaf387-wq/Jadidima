"use client";

import { useMemo, useState } from "react";
import { Search, Users, X } from "lucide-react";
import { HEROES, ROLE_LABELS, ROLE_ORDER } from "@/lib/heroes";
import { TEAMS } from "@/lib/draft-config";
import type { HeroRole } from "@/lib/types";
import { HeroCard } from "./hero-card";
import type { DraftController } from "./use-draft";

/**
 * بخش مرکزی: انتخاب هیرو با سرچ و فیلتر نقش.
 *
 * توجه مهم درباره‌ی اندازه‌ی کارت‌ها:
 * دسته‌بندی «همه» دست‌نخورده باقی مانده (طبق درخواست صریح) و فقط یک تغییر
 * بسیار جزئی روی آن اعمال شده: نسبت طول‌به‌عرض کمی کشیده‌تر (خیلی خیلی کم)
 * و اندازه‌ی کلی کارت‌ها کمی کوچک‌تر (با افزودن یک ستون در چیدمان گرید،
 * بدون تغییر اندازه‌ی فونت متن هیرو).
 * برای بقیه‌ی دسته‌بندی‌ها (کری/ساپورت/اساسین/تنک/گنکر) کارت‌ها کمی
 * کوتاه‌تر (نسبت طول‌به‌عرض کمتر) و کمی کوچک‌تر شده‌اند تا حس «خیلی بزرگ
 * بودن» قبلی رفع شود.
 */
export function HeroSelection({ draft }: { draft: DraftController }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<HeroRole | "all">("all");

  const { usedHeroIds, phase, activeTeam, activeStep, selectHero, me } = draft;
  // نکته‌ی مهم امنیتی/منطقی: صرفاً «نوبت بودن یک تیم» کافی نیست — کاربر جاری
  // باید واقعاً عضو همان تیمی باشد که الان نوبتش است، وگرنه نباید بتواند
  // برای تیم مقابل (یا وقتی اصلاً عضو هیچ تیمی نیست) پیک/بن انجام دهد.
  const isMyTurn = Boolean(me && activeTeam && me.team === activeTeam);
  const selectable = phase === "drafting" && isMyTurn;
  const action = selectable ? activeStep?.action ?? null : null;
  const accent = activeTeam ? TEAMS[activeTeam].accent : "var(--primary)";
  const isAllRole = role === "all";
  const waitingForOtherTeam = phase === "drafting" && Boolean(activeTeam) && !isMyTurn;

  const filtered = useMemo(() => {
    return HEROES.filter((h) => {
      const matchesQuery = h.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchesRole = role === "all" || h.roles.includes(role);
      return matchesQuery && matchesRole;
    });
  }, [query, role]);

  // دسته‌بندی «همه»: بدون تغییر محسوس (فقط کمی کشیده‌تر + کمی کوچک‌تر).
  // دسته‌بندی‌های دیگر: کمی کوتاه‌تر (کمتر کشیده) و کمی کوچک‌تر.
  const cardAspectRatio = isAllRole ? "3 / 8.3" : "3 / 6.6";
  const gridClass = isAllRole
    ? "grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-9"
    : "grid-cols-4 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 xl:grid-cols-10";

  return (
    <section className="glass flex flex-col gap-4 rounded-2xl p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h2 className="font-700 text-base text-foreground">انتخاب هیرو</h2>
          <span className="rounded-full bg-primary/12 px-2 py-0.5 text-xs text-primary">
            {filtered.length} هیرو
          </span>
          {waitingForOtherTeam && (
            <span className="rounded-full border border-border bg-secondary/40 px-2 py-0.5 text-xs text-muted-foreground">
              نوبت شما نیست — منتظر بمانید
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-input bg-background/60 px-3 focus-within:border-primary/60 sm:w-64">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی هیرو…"
            className="h-10 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="پاک کردن" className="cursor-pointer">
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="thin-scroll flex items-center gap-2 overflow-x-auto pb-1">
        <FilterChip label="همه" active={role === "all"} onClick={() => setRole("all")} />
        {ROLE_ORDER.map((r) => (
          <FilterChip key={r} label={ROLE_LABELS[r]} active={role === r} onClick={() => setRole(r)} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="grid place-items-center py-16 text-sm text-muted-foreground">
          هیرویی با این فیلتر پیدا نشد.
        </div>
      ) : (
        <div className={`thin-scroll grid max-h-[800px] auto-rows-auto gap-2.5 overflow-y-auto pr-1 pt-2 pb-3 ${gridClass}`}>
          {filtered.map((hero) => (
            <HeroCard
              key={hero.id}
              hero={hero}
              used={usedHeroIds.has(hero.id)}
              selectable={selectable}
              action={action}
              accent={accent}
              aspectRatio={cardAspectRatio}
              onSelect={selectHero}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-500 transition-colors ${
        active
          ? "border-primary/60 bg-primary/15 text-primary"
          : "border-border bg-secondary/40 text-muted-foreground hover:border-primary/30 hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}
