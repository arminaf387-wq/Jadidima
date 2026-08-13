"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { withBasePath } from "@/lib/base-path";

/**
 * پس‌زمینه‌ی اتمسفریک مشترک — الهام‌گرفته از حال‌وهوای بصری ددلاک:
 * نیویورک جایگزین دهه‌ی ۱۹۲۰-۱۹۴۰ («Cursed Apple»)، آرت‌دکو + نوآر + عناصر ماوراءالطبیعه.
 * شامل: عکس شهر محو، الگوی هندسی آرت‌دکو، مه‌ی متحرک ملایم، نور کم‌رنگ چراغ خیابانی،
 * هاله‌های گرادیانتی فیروزه‌ای/بنفش، و یک حرکت پارالاکسِ بسیار جزئی هنگام حرکت موس.
 *
 * === رفع باگ اصلی بک‌گراند ===
 * قبلاً html و body هر دو بک‌گراند solid داشتند و چون این کامپوننت با
 * z-index: -10 پشتِ آن‌ها می‌نشست، تصویر پس‌زمینه هرگز دیده نمی‌شد. اکنون
 * html/body کاملاً شفاف هستند (globals.css) و خودِ این کامپوننت یک
 * «لایه‌ی fallback جامد تیره» را قبل از تصویر رندر می‌کند تا هم پایه‌ی رنگی
 * درست باشد و هم تصویر رویش دیده شود.
 *
 * === رفع Hydration Mismatch ===
 * قبلاً مقادیر پارتیکل‌ها (left/size/duration/...) با Math.random در حین
 * رندر ساخته می‌شدند؛ چون Math.random در سرور و کلاینت مقادیر متفاوتی
 * تولید می‌کند، React هنگام hydrate کردن به «عدم تطابق» برخورد می‌کرد. برای
 * رفع قطعی این مشکل، پارتیکل‌ها با یک PRNG «seed‌دار» (mulberry32) با یک
 * seed ثابت تولید می‌شوند؛ یعنی سرور و کلاینت همیشه دقیقاً همان آرایه را
 * تولید می‌کنند (Deterministic) و هیچ‌گاه اختلافی در HTML رندرشده نیست.
 * کاهشِ تعداد پارتیکل‌ها روی موبایل هم فقط در useEffect (بعد از mount در
 * کلاینت) انجام می‌شود؛ یعنی HTML اولیه‌ی سرور و کلاینت یکسان می‌ماند و فقط
 * بعد از hydrate (به‌صورت یک به‌روزرسانی state عادی، نه یک mismatch) کم می‌شود.
 *
 * نکته‌ی کارایی: همه‌ی انیمیشن‌ها فقط transform/opacity را تغییر می‌دهند
 * (بدون box-shadow یا blur متحرک روی خودِ عنصر متحرک) تا روی GPU کامپوزیت
 * شوند و رندر ۶۰fps+ حفظ شود.
 */

interface Particle {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

/** PRNG ساده و سریع با seed ثابت — همیشه همان دنباله‌ی اعداد را تولید می‌کند. */
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PARTICLE_SEED = 20260214;
const FULL_PARTICLE_COUNT = 22;
const MOBILE_PARTICLE_COUNT = 10;

function generateParticles(count: number): Particle[] {
  const rand = mulberry32(PARTICLE_SEED);
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: rand() * 100,
    size: 1 + rand() * 2.4,
    duration: 14 + rand() * 18,
    delay: -(rand() * 24),
    opacity: 0.25 + rand() * 0.4,
  }));
}

export function Atmosphere() {
  // تولید کاملاً deterministic — روی سرور و کلاینت خروجی یکسان دارد.
  const fullParticles = useMemo(() => generateParticles(FULL_PARTICLE_COUNT), []);
  const [particles, setParticles] = useState<Particle[]>(fullParticles);

  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // بعد از mount شدن در کلاینت، در موبایل تعداد پارتیکل را کم می‌کنیم تا
    // فشار کمتری روی GPU/باتری باشد. این تغییر بعد از hydration اتفاق
    // می‌افتد، پس هیچ mismatch‌ای ایجاد نمی‌کند.
    // همگام‌سازی یک‌باره با اندازه‌ی صفحه (یک سیستم خارجی) بعد از mount شدن.
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    if (isMobile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setParticles(generateParticles(MOBILE_PARTICLE_COUNT));
    }
  }, []);

  useEffect(() => {
    // حرکت بسیار جزئی پس‌زمینه به‌همراه موس (پارالاکس سبک) — فقط transform
    // تغییر می‌کند، با throttle توسط requestAnimationFrame تا هیچ لگی ایجاد
    // نشود. روی دستگاه‌های لمسی (بدون ماوس واقعی) اصلاً فعال نمی‌شود.
    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!supportsHover) return;

    function handleMouseMove(e: MouseEvent) {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const node = parallaxRef.current;
        if (!node) return;
        const xRatio = e.clientX / window.innerWidth - 0.5;
        const yRatio = e.clientY / window.innerHeight - 0.5;
        // دامنه‌ی حرکت خیلی کم نگه داشته می‌شود تا مزاحم خوانایی نشود.
        const x = xRatio * 14;
        const y = yRatio * 10;
        node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* لایه‌ی fallback جامد تیره — همیشه زیر همه‌چیز است، حتی اگر تصویر لود نشود */}
      <div className="absolute inset-0" style={{ background: "var(--background)" }} />

      {/* عکس پس‌زمینه‌ی شهر نوآر/آرت‌دکو، الهام‌گرفته از ددلاک (فایل محلی WebP) */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.4]"
        style={{ backgroundImage: `url(${withBasePath("/images/atmosphere-bg.webp")})`, willChange: "transform" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/35 via-background/48 to-background" />

      {/* الگوی هندسی آرت‌دکو (چوینگ/سان‌برست) خیلی محو */}
      <div className="deco-pattern absolute inset-0 opacity-[0.06]" />

      {/* گروه پارالاکسی: با حرکت موس کمی جابه‌جا می‌شود (بسیار جزئی) */}
      <div ref={parallaxRef} className="atmosphere-parallax absolute inset-0">
        {/* نور کم‌رنگ چراغ خیابانی (streetlamp) — کمی گرم برای تعادل رنگی */}
        <div className="animate-lamp-flicker absolute -top-10 left-[12%] h-[380px] w-[280px] rounded-full bg-primary/20 blur-[100px]" />
        <div className="animate-lamp-flicker-slow absolute bottom-0 right-[8%] h-[320px] w-[260px] rounded-full bg-[var(--accent-warm)]/12 blur-[110px]" />

        {/* هاله‌های متحرک (گرادیانت زنده) — فیروزه‌ای + بنفش مدرن */}
        <div className="animate-aurora-1 absolute -top-40 left-1/2 h-[560px] w-[880px] -translate-x-1/2 rounded-full bg-primary/16 blur-[130px]" />
        <div className="animate-aurora-2 absolute top-1/3 -right-40 h-[440px] w-[440px] rounded-full bg-[var(--accent-2)]/16 blur-[120px]" />
        <div className="animate-aurora-3 absolute bottom-0 -left-40 h-[480px] w-[480px] rounded-full bg-[var(--team-mother)]/14 blur-[130px]" />
      </div>

      {/* مه‌ی متحرک ملایم */}
      <div className="animate-fog-1 absolute inset-x-[-20%] top-1/4 h-[240px] bg-[radial-gradient(ellipse,color-mix(in_oklch,var(--foreground)_10%,transparent)_0%,transparent_70%)] blur-2xl" />
      <div className="animate-fog-2 absolute inset-x-[-20%] bottom-1/4 h-[220px] bg-[radial-gradient(ellipse,color-mix(in_oklch,var(--primary)_16%,transparent)_0%,transparent_70%)] blur-2xl" />

      {/* پارتیکل‌های خیلی سبک که به آرامی بالا می‌روند (تولید deterministic) */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="animate-particle absolute bottom-0 block rounded-full bg-primary"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            boxShadow: "0 0 6px 1px color-mix(in oklch, var(--primary) 60%, transparent)",
          }}
        />
      ))}

      {/* وینیت تیره برای عمق */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--background)_100%)]" />

      {/* گرید ظریف */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
        }}
      />
    </div>
  );
}
