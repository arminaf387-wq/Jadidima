import type { Participant } from "@/lib/types";
import { Eye, EyeOff, Undo2 } from "lucide-react";

/** بخش تماشاچیان. طول باکس نسبت به قبل کمی کمتر شده است. */
export function SpectatorsPanel({
  spectators,
  onBecomeSpectator,
  canBecomeSpectator = true,
  isCurrentUserSpectator = false,
  onLeaveSpectator,
  canLeaveSpectator = true,
}: {
  spectators: Participant[];
  onBecomeSpectator?: () => void;
  canBecomeSpectator?: boolean;
  /** آیا کاربر فعلی خودش الان تماشاچی است. */
  isCurrentUserSpectator?: boolean;
  onLeaveSpectator?: () => void;
  /**
   * آیا خروج از حالت تماشاچی الان مجاز است. طبق قانون: فقط تا وقتی درفت
   * شروع نشده (phase === "waiting"). بعد از شروع درفت، این دکمه اصلاً
   * نمایش داده نمی‌شود (نه فقط غیرفعال) تا کاربر متوجه شود دیگر برگشتی
   * وجود ندارد.
   */
  canLeaveSpectator?: boolean;
}) {
  const count = spectators.length;

  return (
    <section className="glass rounded-2xl p-4 sm:p-5">
      <header className="mb-3.5 flex flex-wrap items-center justify-center gap-3">
        <Eye className="h-5 w-5 text-primary" aria-hidden />
        <h2 className="font-700 text-base text-foreground sm:text-lg">تماشاچیان</h2>
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary/15 px-2 text-xs font-bold text-primary">
          {count}
        </span>

        {/* کاربری که تماشاچی نیست: دکمه‌ی «تبدیل به تماشاچی» (فقط قبل از شروع درفت). */}
        {!isCurrentUserSpectator && canBecomeSpectator && (
          <button
            type="button"
            onClick={onBecomeSpectator}
            className="ml-1 flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden />
            تبدیل به تماشاچی
          </button>
        )}

        {/*
          کاربری که خودش الان تماشاچی است: دکمه‌ی «خروج از حالت تماشاچی»،
          فقط تا وقتی درفت شروع نشده. بعد از شروع درفت (drafting/complete)
          این دکمه اصلاً رندر نمی‌شود — طبق درخواست، دیگر هیچ راه بازگشتی
          از حالت تماشاچی بعد از شروع درفت وجود ندارد.
        */}
        {isCurrentUserSpectator && canLeaveSpectator && (
          <button
            type="button"
            onClick={onLeaveSpectator}
            className="ml-1 flex cursor-pointer items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden />
            خروج از حالت تماشاچی
          </button>
        )}
      </header>

      {count === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border/60 bg-secondary/40">
            <EyeOff className="h-6 w-6 text-muted-foreground" aria-hidden />
          </div>
          <p className="text-sm text-muted-foreground">هیچ تماشاچی وجود ندارد</p>
        </div>
      ) : (
        <ul className="flex flex-wrap justify-center gap-2.5">
          {spectators.map((s) => (
            <li
              key={s.id}
              className="flex items-center gap-2 rounded-full border border-border/60 bg-secondary/50 py-1.5 pl-4 pr-3 text-sm"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-xs font-bold text-muted-foreground">
                {s.name.charAt(0).toUpperCase()}
              </span>
              <span className="text-foreground">{s.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
