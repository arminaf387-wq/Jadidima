"use client";

import type { DraftPhase, DraftSelection, Participant, TeamId } from "@/lib/types";

/**
 * کلاینت ارتباط با بک‌اند PHP سیستم درفت Deadbug (پوشه‌ی api-php/ در ریشه‌ی
 * همین مخزن، که جدا از این فرانت‌اند Next.js روی هاست آپلود می‌شود).
 *
 * آدرس بک‌اند (مطابق README و ساختار دیپلوی واقعی روی deadbug.ir):
 *   https://deadbug.ir/DeadbugDraft/create-lobby.php
 *   https://deadbug.ir/DeadbugDraft/join-lobby.php
 *   https://deadbug.ir/DeadbugDraft/get-lobby-state.php
 *   ... و بقیه‌ی endpoint ها.
 *
 * چرا Hardcode؟ چون خروجی این پروژه Static Export است (output: "export")
 * و در مرورگر کاربر نهایی هیچ process.env ای در دسترس نیست (متغیرهای محیطی
 * فقط زمان build جایگزین می‌شوند، نه زمان اجرا). چون آدرس دامنه‌ی نهایی
 * (deadbug.ir) و مسیر بک‌اند (/DeadbugDraft/) ثابت و از قبل مشخص هستند،
 * Hardcode کردن همین یک ثابت ساده‌ترین و مطمئن‌ترین راه است.
 */
export const API_BASE_URL = "https://deadbug.ir/DeadbugDraft";

const CLIENT_ID_STORAGE_KEY = "deadbug-draft-client-id";

/**
 * شناسه‌ی ناشناسِ پایدار هر مرورگر/کاربر (بدون نیاز به لاگین)، در
 * localStorage نگه‌داری می‌شود تا بعد از رفرش صفحه همان شخص شناسایی شود
 * (مثلاً برای اینکه بک‌اند بفهمد این کاربر همان کاپیتانی است که قبلاً
 * lobby را ساخته یا لیدر تیم را انتخاب کرده).
 */
export function getClientId(): string {
  if (typeof window === "undefined") return "server";
  try {
    let id = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, id);
    }
    return id;
  } catch {
    // اگر localStorage در دسترس نبود (مثلاً حالت خصوصی مرورگر)، یک شناسه‌ی
    // موقتِ فقط-برای-این-session بساز.
    return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** شکل دقیق وضعیت لابی که هر endpoint برمی‌گرداند (سریالایز‌شده در bootstrap.php → serialize_state). */
export interface DraftStateResponse {
  code: string;
  phase: DraftPhase;
  currentStep: number;
  timeLeft: number;
  totalSteps: number;
  stepSeconds: number;
  teamSize: number;
  bansPerTeam: number;
  hostClientId: string;
  selections: DraftSelection[];
  participants: Participant[];
  updatedAt: string;
}

interface ApiEnvelope {
  ok: boolean;
  error?: string;
  state?: DraftStateResponse;
  lobbyCode?: string;
  clientId?: string;
}

export class DraftApiError extends Error {}

async function parseJsonSafe(res: Response): Promise<ApiEnvelope | null> {
  try {
    return (await res.json()) as ApiEnvelope;
  } catch {
    return null;
  }
}

async function apiPost(endpoint: string, body: Record<string, unknown>): Promise<ApiEnvelope> {
  const res = await fetch(`${API_BASE_URL}/${endpoint}.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data || data.ok === false) {
    throw new DraftApiError(data?.error ?? `خطا در ارتباط با سرور (${endpoint})`);
  }
  return data;
}

async function apiGet(endpoint: string, params: Record<string, string>): Promise<ApiEnvelope> {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE_URL}/${endpoint}.php?${query}`, { method: "GET" });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data || data.ok === false) {
    throw new DraftApiError(data?.error ?? `خطا در ارتباط با سرور (${endpoint})`);
  }
  return data;
}

/**
 * ۸ متد این آبجکت دقیقاً هم‌نام و هم‌ورودیِ ۸ endpoint داخل api-php/ هستند.
 * فیلدهای بدنه‌ی درخواست همیشه: clientId، lobbyCode، displayName، team،
 * heroId — دقیقاً همانی که PHP جدید (require_fields در هر endpoint) انتظار
 * دارد.
 */
export const draftApi = {
  clientId: getClientId,

  async createLobby(displayName: string): Promise<{ lobbyCode: string; clientId: string; state: DraftStateResponse }> {
    const data = await apiPost("create-lobby", { clientId: getClientId(), displayName });
    return { lobbyCode: data.lobbyCode!, clientId: data.clientId!, state: data.state! };
  },

  async joinLobby(lobbyCode: string, displayName: string): Promise<DraftStateResponse> {
    const data = await apiPost("join-lobby", { clientId: getClientId(), lobbyCode, displayName });
    return data.state!;
  },

  async getLobbyState(lobbyCode: string): Promise<DraftStateResponse> {
    const data = await apiGet("get-lobby-state", { clientId: getClientId(), lobbyCode });
    return data.state!;
  },

  async chooseLeader(lobbyCode: string, team: TeamId): Promise<DraftStateResponse> {
    const data = await apiPost("choose-leader", { clientId: getClientId(), lobbyCode, team });
    return data.state!;
  },

  async startDraft(lobbyCode: string): Promise<DraftStateResponse> {
    const data = await apiPost("start-draft", { clientId: getClientId(), lobbyCode });
    return data.state!;
  },

  async pickBan(lobbyCode: string, heroId: number): Promise<DraftStateResponse> {
    const data = await apiPost("pick-ban", { clientId: getClientId(), lobbyCode, heroId });
    return data.state!;
  },

  async resetDraft(lobbyCode: string): Promise<DraftStateResponse> {
    const data = await apiPost("reset-draft", { clientId: getClientId(), lobbyCode });
    return data.state!;
  },

  async becomeSpectator(lobbyCode: string): Promise<DraftStateResponse> {
    const data = await apiPost("become-spectator", { clientId: getClientId(), lobbyCode });
    return data.state!;
  },

  /**
   * برعکسِ becomeSpectator: خروج از حالت تماشاچی و بازگشت به «بازیکن بدون
   * تیم». فقط وقتی phase === "waiting" باشد سمت سرور مجاز است (همان قانونی
   * که becomeSpectator هم رعایت می‌کند)؛ در غیر این صورت خطا برمی‌گردد.
   */
  async leaveSpectator(lobbyCode: string): Promise<DraftStateResponse> {
    const data = await apiPost("leave-spectator", { clientId: getClientId(), lobbyCode });
    return data.state!;
  },
};
