"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, KeyRound, Loader2, Plus, Users } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { generateLobbyCode } from "@/lib/draft-config";
import { draftApi } from "@/lib/api-client";

/**
 * دروازه‌ی ورود به لابی (اولین صفحه).
 * دو حالت دارد: «ساخت لابی» و «ورود با کد».
 *
 * تلاش می‌کند از بک‌اند PHP واقعی (api-php/create-lobby.php و
 * join-lobby.php) استفاده کند تا کد لابی روی سرور ثبت شود و بقیه‌ی
 * شرکت‌کنندگان بتوانند با همان کد به آن بپیوندند. اگر بک‌اند در دسترس
 * نبود (مثلاً در پیش‌نمایش این پلتفرم که فقط فرانت‌اند اجرا می‌شود)، بدون
 * پرت‌کردن خطا به کاربر، به‌صورت محلی/دمو ادامه می‌دهد.
 */
export function LobbyGateway({
  onEnter,
  initialCode,
}: {
  onEnter: (code: string, name: string) => void;
  initialCode?: string | null;
}) {
  const [mode, setMode] = useState<"home" | "create" | "join">("home");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // اگر از لینک دعوت (؟code=XXXXXX) وارد شده باشیم، مستقیم فرم «ورود با کد»
  // را با کدِ از‌پیش‌پرشده باز کن.
  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      setMode("join");
    }
  }, [initialCode]);

  function goToLobby(lobbyCode: string) {
    setLoading(true);
    setTimeout(() => onEnter(lobbyCode, name.trim()), 150);
  }

  async function handleCreate() {
    if (!name.trim()) {
      setError("لطفاً یک نام وارد کنید.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { lobbyCode } = await draftApi.createLobby(name.trim());
      goToLobby(lobbyCode);
    } catch {
      // بک‌اند در دسترس نیست → ادامه با حالت دمو/محلی (کد تصادفی سمت کلاینت).
      goToLobby(generateLobbyCode());
    }
  }

  async function handleJoin() {
    if (!name.trim()) {
      setError("لطفاً یک نام وارد کنید.");
      return;
    }
    const clean = code.trim().toUpperCase();
    if (clean.length < 4) {
      setError("کد لابی معتبر نیست.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await draftApi.joinLobby(clean, name.trim());
      goToLobby(clean);
    } catch {
      // بک‌اند در دسترس نیست یا لابی روی سرور پیدا نشد → همچنان با حالت
      // دمو/محلی وارد شو تا تجربه‌ی کاربری قطع نشود.
      goToLobby(clean);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>, action: () => void) {
    if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      action();
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <BrandMark />
        <h1 className="max-w-md text-balance font-700 text-3xl text-foreground sm:text-4xl">
          سیستم درفت <span className="text-primary text-glow">ددلاک</span>
        </h1>
        <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
          یک لابی بساز، لینک رو برای رفقایت بفرست و با سیستم پیک و بن حرفه‌ای، تیم‌ها رو بچین.
        </p>
      </div>

      <div className="glass-strong w-full max-w-md rounded-2xl p-6 shadow-2xl sm:p-8">
        {mode === "home" && (
          <div className="flex flex-col gap-4">
            <button
              onClick={() => {
                setMode("create");
                setError("");
              }}
              className="group flex cursor-pointer items-center gap-4 rounded-xl border border-primary/25 bg-primary/10 p-4 text-right transition hover:border-primary/50 hover:bg-primary/15"
            >
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/15 text-primary transition group-hover:bg-primary/25">
                <Plus className="h-5 w-5" />
              </span>
              <span className="flex-1">
                <span className="block font-600 text-foreground">ساخت لابی جدید</span>
                <span className="block text-xs text-muted-foreground">به‌عنوان میزبان یک درفت تازه بساز</span>
              </span>
            </button>

            <button
              onClick={() => {
                setMode("join");
                setError("");
              }}
              className="group flex cursor-pointer items-center gap-4 rounded-xl border border-border bg-secondary/40 p-4 text-right transition hover:border-primary/40 hover:bg-secondary/60"
            >
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-secondary text-foreground/80 transition group-hover:text-primary">
                <KeyRound className="h-5 w-5" />
              </span>
              <span className="flex-1">
                <span className="block font-600 text-foreground">ورود با کد لابی</span>
                <span className="block text-xs text-muted-foreground">کدی که دوستت فرستاده رو وارد کن</span>
              </span>
            </button>
          </div>
        )}

        {mode !== "home" && (
          <div className="flex flex-col gap-5">
            <button
              onClick={() => {
                setMode("home");
                setError("");
              }}
              className="flex cursor-pointer items-center gap-2 self-start rounded-lg px-1.5 py-1 text-[15px] text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-[18px] w-[18px]" />
              بازگشت
            </button>

            <Field label="نام مستعار">
              <div className="flex items-center gap-2 rounded-xl border border-input bg-background/60 px-3 focus-within:border-primary/60 focus-within:glow-primary">
                <Users className="h-4 w-4 text-muted-foreground" />
                <input
                  autoFocus
                  dir="rtl"
                  value={name}
                  maxLength={20}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => onKeyDown(e, mode === "create" ? handleCreate : handleJoin)}
                  placeholder="نام مستعار خود را وارد کنید"
                  className="h-12 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
                />
              </div>
            </Field>

            {mode === "join" && (
              <Field label="کد لابی">
                <div className="flex items-center gap-2 rounded-xl border border-input bg-background/60 px-3 focus-within:border-primary/60 focus-within:glow-primary">
                  <KeyRound className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {/*
                    نکته‌ی مهم فنی: کد لابی همیشه لاتین/عددی است (LTR)، پس روی خودِ
                    اینپوت باید dir="ltr" بماند تا الگوریتم bidi مرورگر حروف/اعداد
                    را جابه‌جا یا وارونه نمایش ندهد. برای راست‌چین بودن ظاهری از
                    text-align:right (کلاس text-right) استفاده می‌کنیم، نه dir="rtl".
                  */}
                  <input
                    dir="ltr"
                    value={code}
                    maxLength={8}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => onKeyDown(e, handleJoin)}
                    placeholder="کد لابی را وارد کنید"
                    className="h-12 flex-1 bg-transparent text-right font-display text-base tracking-[0.2em] text-foreground outline-none placeholder:text-right placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-muted-foreground/60"
                  />
                </div>
              </Field>
            )}

            {error && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive-foreground">
                {error}
              </p>
            )}

            <button
              disabled={loading}
              onClick={mode === "create" ? handleCreate : handleJoin}
              className="glow-btn flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary font-600 text-primary-foreground transition hover:brightness-110 disabled:cursor-default disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "create" ? (
                "ساخت و ورود به لابی"
              ) : (
                "ورود به لابی"
              )}
            </button>

            <p className="text-center text-[11px] leading-relaxed text-muted-foreground/70">یا Enter بزنید</p>
          </div>
        )}
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-right text-xs text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
