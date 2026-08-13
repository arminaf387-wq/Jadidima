import { Ban, Swords } from "lucide-react";
import { DRAFT_SEQUENCE, TEAMS } from "@/lib/draft-config";
import type { DraftController } from "./use-draft";

/** نوار توالی درفت: هر چیپ یک نوبت (پیک یا بن) را نشان می‌دهد. */
export function SequenceBar({ draft }: { draft: DraftController }) {
  const { currentStep, phase } = draft;
  return (
    <div className="thin-scroll flex select-none items-center gap-2 overflow-x-auto rounded-2xl px-1 py-1">
      {DRAFT_SEQUENCE.map((step) => {
        const meta = TEAMS[step.team];
        const isCurrent = phase === "drafting" && step.index === currentStep;
        const isDone = step.index < currentStep || phase === "complete";
        const isBan = step.action === "ban";
        return (
          <div
            key={step.index}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-500 transition-transform duration-300 ${
              isCurrent ? "scale-105" : ""
            }`}
            style={{
              borderColor: isCurrent ? meta.accent : "color-mix(in oklch, var(--foreground) 8%, transparent)",
              background: isCurrent
                ? `color-mix(in oklch, ${meta.accent} 18%, transparent)`
                : "color-mix(in oklch, var(--card) 55%, transparent)",
              opacity: isDone ? 0.4 : 1,
              color: isCurrent ? meta.accent : "var(--muted-foreground)",
            }}
          >
            {isBan ? <Ban className="h-3.5 w-3.5" /> : <Swords className="h-3.5 w-3.5" />}
            {isBan ? "بن" : "پیک"}
          </div>
        );
      })}
    </div>
  );
}
