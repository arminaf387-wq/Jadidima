import { Crown, Shield, User } from "lucide-react";
import { TEAMS } from "@/lib/draft-config";
import { getHeroById } from "@/lib/heroes";
import type { Participant, TeamId } from "@/lib/types";
import type { DraftController } from "./use-draft";

/**
 * پنل کناری تیم: ۶ اسلات. هر اسلات = بازیکن + هیرویی که پیک کرده.
 * اسلات‌ها کمی «طویل‌تر» (ارتفاع بیشتر نسبت به عرض) و کمی شیشه‌ای‌تر شده‌اند
 * و انیمیشن هاور/جابه‌جایی آن‌ها نرم‌تر است (کلاس roster-row در globals.css).
 */
export function TeamRoster({
  team,
  draft,
  currentUserId,
}: {
  team: TeamId;
  draft: DraftController;
  currentUserId: string;
}) {
  const meta = TEAMS[team];
  const Icon = team === "hidden-king" ? Crown : Shield;
  const picks = draft.picksByTeam(team);
  const members = draft.participants.filter((p) => p.team === team && p.role !== "spectator");
  const isActive = draft.activeTeam === team;

  return (
    <aside
      className="glass flex flex-col gap-3 rounded-2xl p-3 transition-shadow duration-300"
      style={{
        borderColor: isActive ? meta.accent : "color-mix(in oklch, var(--foreground) 8%, transparent)",
        boxShadow: isActive ? `0 0 24px -10px ${meta.accent}` : undefined,
      }}
    >
      <header
        className="flex items-center justify-between rounded-xl px-3 py-2"
        style={{ background: `color-mix(in oklch, ${meta.accent} 12%, transparent)` }}
      >
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4" style={{ color: meta.accent }} />
          <span className="font-display tracking-normal text-sm" style={{ color: meta.accent }}>
            {meta.name}
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground">{picks.length}/6</span>
      </header>

      <div className="flex flex-col gap-2.5">
        {Array.from({ length: 6 }).map((_, i) => {
          const slot = i + 1;
          const member = members.find((m) => m.slot === slot);
          const pick = picks[i];
          const hero = pick ? getHeroById(pick.heroId) : undefined;
          return (
            <RosterRow
              key={slot}
              slot={slot}
              accent={meta.accent}
              member={member}
              heroName={hero?.name}
              heroIcon={hero?.icon}
              isMe={member?.id === currentUserId}
            />
          );
        })}
      </div>
    </aside>
  );
}

function RosterRow({
  slot,
  accent,
  member,
  heroName,
  heroIcon,
  isMe,
}: {
  slot: number;
  accent: string;
  member?: Participant;
  heroName?: string;
  heroIcon?: string;
  isMe?: boolean;
}) {
  const filled = Boolean(heroIcon);
  return (
    <div
      className="roster-row flex select-none items-center gap-3 rounded-xl border p-2.5 backdrop-blur-[6px]"
      style={{
        cursor: "default",
        borderColor: filled
          ? `color-mix(in oklch, ${accent} 40%, transparent)`
          : "color-mix(in oklch, var(--foreground) 7%, transparent)",
        background: filled
          ? `color-mix(in oklch, ${accent} 10%, transparent)`
          : "color-mix(in oklch, var(--background) 34%, transparent)",
      }}
    >
      <div
        className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg"
        style={{ background: "color-mix(in oklch, var(--background) 60%, transparent)" }}
      >
        {heroIcon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroIcon} alt={heroName || ""} className="animate-hero-pop h-full w-full object-cover" />
        ) : (
          <span className="font-display text-sm text-muted-foreground/50">{slot}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        {member ? (
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-500 text-foreground">{member.name}</span>
            {member.role === "captain" && <Crown className="h-3 w-3 shrink-0" style={{ color: accent }} />}
            {isMe && (
              <span
                className="shrink-0 rounded px-1 text-[9px]"
                style={{ background: `color-mix(in oklch, ${accent} 20%, transparent)`, color: accent }}
              >
                شما
              </span>
            )}
          </div>
        ) : (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
            <User className="h-3 w-3" />
            اسلات {slot}
          </span>
        )}
        {heroName && <span className="block truncate text-[11px] text-muted-foreground">{heroName}</span>}
      </div>
    </div>
  );
}
