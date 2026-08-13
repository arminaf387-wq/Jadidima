"use client";

import { useState } from "react";
import { Atmosphere } from "@/components/atmosphere";
import { DraftHeader } from "./draft-header";
import { DraftBoard } from "./draft-board";
import { SequenceBar } from "./sequence-bar";
import { TeamRoster } from "./team-roster";
import { HeroSelection } from "./hero-selection";
import { UnassignedPlayers } from "./unassigned-players";
import { SpectatorsPanel } from "./spectators-panel";
import { LeaderPicker } from "./leader-picker";
import { DraftSummary } from "./draft-summary";
import { useDraft } from "./use-draft";

/**
 * اتاق درفت (چیدمان کامل).
 * چیدمان:
 *   - هدر چسبان (کد لابی + لینک دعوت + خروج)
 *   - تابلوی درفت (بن‌ها + تایمر مرکزی + وضعیت)
 *   - نوار توالی پیک/بن
 *   - (در صورت نیاز) پنل انتخاب لیدر تیم
 *   - سه‌ستونه: روستر تیم چپ | انتخاب هیرو | روستر تیم راست
 *   - بازیکنان بدون تیم
 *   - تماشاچیان
 *   - مودال جزئیات کامل درفت (فقط بعد از پایان درفت)
 */
export function DraftRoom({ code, userName, onExit }: { code: string; userName: string; onExit: () => void }) {
  const draft = useDraft({ code, currentUserName: userName });
  const currentUserId = draft.currentUserId;
  const isHost = draft.participants.find((p) => p.id === currentUserId)?.isHost ?? true;

  // لیست تماشاچیان مستقیماً از وضعیت مشترک درفت (که ممکن است از سرور
  // sync شده باشد) گرفته می‌شود، نه یک state جدای محلی — این‌طور اگر
  // بک‌اند واقعی وصل باشد، تماشاچیان بین همه‌ی کلاینت‌ها یکسان دیده می‌شوند.
  const spectators = draft.participants.filter((p) => p.role === "spectator");
  const unassigned = draft.participants.filter((p) => p.team === null && p.role !== "spectator");
  const [showSummary, setShowSummary] = useState(false);

  return (
    <main className="relative min-h-dvh px-3 py-3.5 sm:px-5 lg:px-8">
      <Atmosphere />
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3.5">
        <DraftHeader code={code} onExit={onExit} />

        <DraftBoard draft={draft} isHost={isHost} onShowSummary={() => setShowSummary(true)} />

        <SequenceBar draft={draft} />

        {draft.needsLeaderChoice && <LeaderPicker onChoose={draft.chooseLeader} />}

        {/*
          نکته درباره‌ی موقعیت: طبق درخواست، جای دو تیم نسبت به قبل جابه‌جا
          شده (Archmother سمت راست/اول، Hidden King سمت چپ/دوم — دقیقاً
          هم‌راستا با همان الگویی که در LeaderPicker از قبل استفاده می‌شد)،
          ولی رنگ هر تیم همچنان به خودِ TeamId می‌چسبد (از TEAMS در
          draft-config.ts می‌آید)، نه به موقعیت رندر — یعنی این تغییر فقط
          ترتیب DOM را عوض می‌کند، نه رنگ‌بندی هیچ تیمی را.
        */}
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,250px)_minmax(0,1fr)_minmax(0,250px)] xl:grid-cols-[minmax(0,290px)_minmax(0,1fr)_minmax(0,290px)]">
          <TeamRoster team="arch-mother" draft={draft} currentUserId={currentUserId} />
          <HeroSelection draft={draft} />
          <TeamRoster team="hidden-king" draft={draft} currentUserId={currentUserId} />
        </div>

        <UnassignedPlayers players={unassigned} />

        <SpectatorsPanel
          spectators={spectators}
          onBecomeSpectator={draft.becomeSpectator}
          canBecomeSpectator={draft.phase === "waiting"}
          isCurrentUserSpectator={draft.me?.role === "spectator"}
          onLeaveSpectator={draft.leaveSpectator}
          canLeaveSpectator={draft.phase === "waiting"}
        />
      </div>

      {showSummary && draft.isComplete && <DraftSummary draft={draft} onClose={() => setShowSummary(false)} />}
    </main>
  );
}
