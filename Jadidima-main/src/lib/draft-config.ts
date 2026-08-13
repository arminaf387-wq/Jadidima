import type { DraftStep, TeamId } from "./types";

/**
 * پیکربندی درفت (توالی، تایمر، تیم‌ها).
 * - هر تیم ۶ بازیکن دارد (6v6) و ۶ پیک.
 * - هر تیم ۲ بن دارد (مجموع ۴ بن).
 * - تایمر استاندارد هر نوبت STEP_SECONDS ثانیه است.
 * توالی DRAFT_SEQUENCE به‌صورت snake طراحی شده تا منصفانه باشد.
 */

export const STEP_SECONDS = 35;
export const TEAM_SIZE = 6;
export const BANS_PER_TEAM = 2;

export interface TeamMeta {
  id: TeamId;
  name: string;
  /** توکن رنگ CSS متغیر تیم */
  accent: string;
}

export const TEAMS: Record<TeamId, TeamMeta> = {
  "hidden-king": {
    id: "hidden-king",
    name: "The Hidden King",
    accent: "var(--team-king)",
  },
  "arch-mother": {
    id: "arch-mother",
    name: "Archmother",
    accent: "var(--team-mother)",
  },
};

const HK: TeamId = "hidden-king";
const AM: TeamId = "arch-mother";

/**
 * توالی کامل درفت.
 * فاز بن: HK, AM, HK, AM  (هر تیم ۲ بن)
 * فاز پیک (snake): HK, AM, AM, HK, HK, AM, AM, HK, HK, AM, AM, HK
 */
export const DRAFT_SEQUENCE: DraftStep[] = [
  { index: 0, team: HK, action: "ban" },
  { index: 1, team: AM, action: "ban" },
  { index: 2, team: HK, action: "ban" },
  { index: 3, team: AM, action: "ban" },

  { index: 4, team: HK, action: "pick" },
  { index: 5, team: AM, action: "pick" },
  { index: 6, team: AM, action: "pick" },
  { index: 7, team: HK, action: "pick" },
  { index: 8, team: HK, action: "pick" },
  { index: 9, team: AM, action: "pick" },
  { index: 10, team: AM, action: "pick" },
  { index: 11, team: HK, action: "pick" },
  { index: 12, team: HK, action: "pick" },
  { index: 13, team: AM, action: "pick" },
  { index: 14, team: AM, action: "pick" },
  { index: 15, team: HK, action: "pick" },
];

export const TOTAL_STEPS = DRAFT_SEQUENCE.length;

/** تولید کد لابی ۸ کاراکتری (بدون کاراکترهای گیج‌کننده) */
export function generateLobbyCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
