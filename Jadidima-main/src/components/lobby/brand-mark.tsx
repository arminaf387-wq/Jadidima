import { Hexagon, Swords } from "lucide-react";

/** لوگوی برند سایت Deadbug. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative grid h-10 w-10 place-items-center">
        <Hexagon className="absolute inset-0 h-10 w-10 text-primary/70" strokeWidth={1.5} />
        <Swords className="h-4 w-4 text-primary" strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <div className="font-display text-lg tracking-wide text-foreground">
          <span className="text-primary">Deadbug</span>
        </div>
        <div className="text-[10px] tracking-[0.35em] text-muted-foreground">DRAFT SYSTEM</div>
      </div>
    </div>
  );
}
