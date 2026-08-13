import type { Participant } from "@/lib/types";
import { Users, Check } from "lucide-react";

/** لیست بازیکنانِ بدون تیم (نیمکت). طول باکس نسبت به قبل کمی کمتر شده است. */
export function UnassignedPlayers({ players }: { players: Participant[] }) {
  const count = players.length;

  return (
    <section className="glass rounded-2xl p-4 sm:p-5">
      <header className="mb-3.5 flex items-center justify-center gap-2">
        <Users className="h-5 w-5 text-primary" aria-hidden />
        <h2 className="font-700 text-base text-foreground sm:text-lg">بازیکنان بدون تیم</h2>
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary/15 px-2 text-xs font-bold text-primary">
          {count}
        </span>
      </header>

      {count === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
            <Check className="h-6 w-6 text-primary" aria-hidden />
          </div>
          <p className="text-sm text-muted-foreground">همه بازیکنان تیم انتخاب کرده‌اند</p>
        </div>
      ) : (
        <ul className="flex flex-wrap justify-center gap-2.5">
          {players.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-full border border-border/60 bg-secondary/50 py-1.5 pl-4 pr-3 text-sm"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                {p.name.charAt(0).toUpperCase()}
              </span>
              <span className="text-foreground">{p.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
