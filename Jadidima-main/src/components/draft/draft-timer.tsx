import { STEP_SECONDS } from "@/lib/draft-config";

/** تایمر دایره‌ای مرحله‌ی درفت. رنگش وقتی زمان کم می‌شود قرمز می‌شود. */
export function DraftTimer({
  timeLeft,
  active,
  accent,
}: {
  timeLeft: number;
  active: boolean;
  accent?: string;
}) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const progress = active ? timeLeft / STEP_SECONDS : 1;
  const offset = circumference * (1 - progress);
  const low = active && timeLeft <= 8;
  const stroke = low ? "var(--destructive)" : accent || "var(--primary)";

  return (
    <div className="relative grid h-20 w-20 select-none place-items-center sm:h-24 sm:w-24">
      <svg className="h-20 w-20 -rotate-90 sm:h-24 sm:w-24" viewBox="0 0 80 80">
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke="color-mix(in oklch, var(--foreground) 10%, transparent)"
          strokeWidth="4"
        />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`font-display text-2xl tabular-nums sm:text-3xl ${low ? "text-destructive" : "text-foreground"}`}>
          {active ? timeLeft : STEP_SECONDS}
        </span>
        <span className="text-[10px] text-muted-foreground">ثانیه</span>
      </div>
    </div>
  );
}
