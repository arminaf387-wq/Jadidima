/**
 * انواع داده‌های مشترک سیستم درفت Deadbug.
 * این فایل فقط تعریف تایپ‌هاست، منطقی ندارد.
 */

export type HeroRole = "carry" | "support" | "assassin" | "tank" | "ganker";

export interface Hero {
  /** id رسمی ددلاک (از deadlock-api.com) */
  id: number;
  name: string;
  /** تصویر پرتره‌ی کارت هیرو (کیفیت بالا، محلی/سلف‌هاست‌شده) */
  card: string;
  /** آیکون کوچک گرد (مینی‌مپ) */
  icon: string;
  roles: HeroRole[];
  /** پیچیدگی رسمی ددلاک (۱ ساده تا ۴ سخت) */
  complexity: number;
}

export type TeamId = "hidden-king" | "arch-mother";

export type ParticipantRole = "captain" | "player" | "spectator";

export interface Participant {
  id: string;
  name: string;
  team: TeamId | null;
  role: ParticipantRole;
  slot?: number | null;
  isReady?: boolean;
  isHost?: boolean;
}

export interface DraftStep {
  index: number;
  team: TeamId;
  action: "pick" | "ban";
}

export interface DraftSelection {
  stepIndex: number;
  team: TeamId;
  action: "pick" | "ban";
  heroId: number;
  participantId?: string | null;
}

export type DraftPhase = "waiting" | "drafting" | "complete";

export interface DraftState {
  code: string;
  phase: DraftPhase;
  currentStep: number;
  timeLeft: number;
  selections: DraftSelection[];
  participants: Participant[];
}
