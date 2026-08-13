"use client";

import { useState } from "react";
import { Check, Copy, LogOut, Link2 } from "lucide-react";
import { BrandMark } from "@/components/lobby/brand-mark";
import { BASE_PATH } from "@/lib/base-path";

/**
 * هدر اتاق درفت: خروج، کد لابی (کپی)، لینک مستقیم اشتراک‌گذاری (کپی) و برند.
 */
export function DraftHeader({ code, onExit }: { code: string; onExit: () => void }) {
  return (
    <header className="glass sticky top-0 z-30 flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3">
      <div className="flex items-center gap-2">
        <button
          onClick={onExit}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground transition hover:border-destructive/40 hover:text-foreground"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">خروج از لابی</span>
        </button>
        <CopyChip label="کد لابی" value={code} icon="key" />
        <ShareChip code={code} />
      </div>
      <BrandMark className="scale-90 sm:scale-100" />
    </header>
  );
}

function CopyChip({ label, value, icon }: { label: string; value: string; icon: "key" | "link" }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  return (
    <button
      onClick={copy}
      className="flex cursor-pointer items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 transition hover:border-primary/50"
    >
      <span className="hidden text-[11px] text-muted-foreground sm:inline">{label}:</span>
      <span dir="ltr" className="font-display text-sm tracking-widest text-primary">
        {value}
      </span>
      {copied ? (
        <Check className="h-3.5 w-3.5 text-primary" />
      ) : icon === "key" ? (
        <Copy className="h-3.5 w-3.5 text-muted-foreground" />
      ) : (
        <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
      )}
    </button>
  );
}

function ShareChip({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    // نکته‌ی مهم: چون فرانت‌اند به‌صورت Static Export و زیر basePath «/draft»
    // دیپلوی می‌شود، لینک دعوت باید حتماً همین پیشوند را داشته باشد
    // (https://deadbug.ir/draft/...) وگرنه به روتینگ ریشه‌ی دامنه (وردپرس)
    // برخورد می‌کند و ۴۰۴ می‌دهد. همچنین به‌جای مسیر پویا مثل
    // «/draft/lobby/XXXXXX» (که در Static Export از قبل به فایل تبدیل
    // نشده و ۴۰۴ می‌دهد)، از query parameter روی همان صفحه‌ی اصلی استفاده
    // می‌کنیم: «/draft/?code=XXXXXX». صفحه‌ی اصلی (DraftApp) این پارامتر را
    // در زمان لود می‌خواند و کاربر را مستقیم به فرم «ورود با کد» با کد
    // از‌پیش‌پرشده هدایت می‌کند.
    const url = typeof window !== "undefined" ? `${window.location.origin}${BASE_PATH}/?code=${code}` : "";
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  return (
    <button
      onClick={copy}
      className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Link2 className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{copied ? "کپی شد!" : "کپی لینک دعوت"}</span>
    </button>
  );
}
