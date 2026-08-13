"use client";

import { useEffect, useState } from "react";
import { Atmosphere } from "@/components/atmosphere";
import { LobbyGateway } from "@/components/lobby/lobby-gateway";
import { DraftRoom } from "@/components/draft/draft-room";

/**
 * صفحه‌ی اصلی سیستم درفت Deadbug.
 * فعلاً UI + منطق محلی (دمو) پیاده شده و به‌صورت موازی به بک‌اند PHP
 * (src/lib/api-client.ts) هم وصل می‌شود؛ اگر بک‌اند در دسترس نباشد حالت
 * دمو/محلی بدون خطا ادامه پیدا می‌کند.
 */
export function DraftApp() {
  const [view, setView] = useState<{ page: "gateway" } | { page: "draft"; code: string; name: string }>({
    page: "gateway",
  });
  // کد لابی‌ای که ممکن است از لینک دعوت (؟code=XXXXXX) آمده باشد. چون این
  // پروژه Static Export است، به‌جای next/navigation از خودِ window.location
  // در useEffect (فقط سمت کلاینت) استفاده می‌شود.
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (code && code.trim()) {
      setInviteCode(code.trim().toUpperCase());
      // پاک کردن query string از نوار آدرس بدون رفرش صفحه، تا اگر کاربر
      // لینک را دوباره به اشتراک گذاشت کد قدیمی در URL نماند.
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);
    }
  }, []);

  if (view.page === "draft") {
    return (
      <DraftRoom
        code={view.code}
        userName={view.name}
        onExit={() => setView({ page: "gateway" })}
      />
    );
  }

  return (
    <>
      <Atmosphere />
      <LobbyGateway initialCode={inviteCode} onEnter={(code, name) => setView({ page: "draft", code, name })} />
    </>
  );
}
