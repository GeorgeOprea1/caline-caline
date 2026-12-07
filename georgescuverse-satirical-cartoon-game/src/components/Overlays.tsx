import React from 'react';
import { Crown, Sparkles, X, Zap } from 'lucide-react';
import { AchievementDef, RandomEventDef, RankInfo } from '../types/game';
import { AchievementBadgeSvg } from './AchievementBadgeSvg';
import { CalinCharacter } from './CalinCharacter';

interface OverlaysProps {
  activeEvent: RandomEventDef | null;
  onDismissEvent: () => void;
  activeAchievement: AchievementDef | null;
  onDismissAchievement: () => void;
  levelUpRank: RankInfo | null;
  onCloseLevelUp: () => void;
  showSupremeModal: boolean;
  onCloseSupremeModal: () => void;
  toastMessage: string | null;
}

export const Overlays: React.FC<OverlaysProps> = ({
  activeEvent,
  onDismissEvent,
  activeAchievement,
  onDismissAchievement,
  levelUpRank,
  onCloseLevelUp,
  showSupremeModal,
  onCloseSupremeModal,
  toastMessage,
}) => {
  return (
    <>
      {/* Funny Random Event Toast Banner */}
      {activeEvent && (
        <div className="animate-slide-toast fixed left-1/2 top-16 z-50 w-[94vw] max-w-md sm:top-20">
          <div
            className={`relative flex items-center gap-3 rounded-2xl border-[3px] border-[#140529] px-4 py-3 shadow-[0_8px_0_#140529,0_0_32px_rgba(255,212,59,0.55)] ${
              activeEvent.accent === 'cyan'
                ? 'bg-gradient-to-r from-[#0e3f6e] via-[#1c2368] to-[#0a4f6b]'
                : activeEvent.accent === 'purple'
                  ? 'bg-gradient-to-r from-[#4c1d95] via-[#311268] to-[#701a75]'
                  : 'bg-gradient-to-r from-[#854d0e] via-[#581c87] to-[#92400e]'
            }`}
          >
            <img
              src={`./images/calin-${activeEvent.expression}.png`}
              alt=""
              className="h-14 w-14 shrink-0 rounded-full border-2 border-amber-300 bg-[#1e0b42] object-cover shadow-md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-cyan-300">
                <Sparkles className="h-3 w-3 animate-spin" />
                {activeEvent.title}
              </div>
              <p className="mt-0.5 text-sm font-extrabold leading-tight text-white">
                „{activeEvent.message}”
              </p>
              <div className="mt-1 flex items-center gap-2 text-[11px] font-black">
                <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[#1f0a00]">
                  +{activeEvent.xpReward} XP
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-md bg-cyan-400/25 px-1.5 py-0.5 text-cyan-200">
                  <Zap className="h-3 w-3" /> +{activeEvent.energyReward} Energie
                </span>
              </div>
            </div>
            <button
              onClick={onDismissEvent}
              className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
              aria-label="Închide eveniment"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Achievement Unlocked Banner */}
      {activeAchievement && (
        <div className="animate-pop-in fixed bottom-5 right-4 z-50 w-[90vw] max-w-sm">
          <div className="flex items-center gap-3 rounded-2xl border-[3px] border-amber-300 bg-gradient-to-r from-[#2e1065] via-[#1b0c46] to-[#3b0764] p-3 shadow-[0_0_0_3px_#140529,0_10px_0_#140529,0_0_30px_rgba(255,212,59,0.65)]">
            <AchievementBadgeSvg type={activeAchievement.badgeType} unlocked size={58} />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                🏆 REALIZARE DEBLOCATĂ!
              </div>
              <div className="font-display truncate text-sm font-black text-white">
                {activeAchievement.title}
              </div>
              <div className="text-xs font-bold text-purple-200/90 leading-snug">
                {activeAchievement.description}
              </div>
              <div className="mt-1 inline-block rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-[#1f0a00]">
                +{activeAchievement.xpBonus} XP BONUS
              </div>
            </div>
            <button
              onClick={onDismissAchievement}
              className="self-start rounded-lg p-1 text-white/70 hover:text-white"
              aria-label="Închide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Simple Toast Feedback (Copy/Share/Equip) */}
      {toastMessage && (
        <div className="animate-pop-in fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border-[3px] border-[#140529] bg-gradient-to-r from-amber-300 to-yellow-400 px-5 py-2 text-xs font-black text-[#1f0a00] shadow-[0_5px_0_#140529] sm:text-sm">
          ✨ {toastMessage}
        </div>
      )}

      {/* Standard Level-Up Celebration Modal (Ranks 2–6) */}
      {levelUpRank && levelUpRank.level < 7 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090218]/80 p-4 backdrop-blur-sm">
          <div className="animate-pop-in cartoon-panel-gold relative w-full max-w-md p-6 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-amber-400 px-3 py-1 text-xs font-black uppercase tracking-wider text-[#1f0a00]">
              <Sparkles className="h-3.5 w-3.5" /> AVANSARE ÎN LUMINĂ!
            </div>

            <div className="mt-3 flex justify-center">
              <CalinCharacter
                expression="laugh"
                reaction="joy"
                costume={levelUpRank.costume}
                rankLevel={levelUpRank.level}
                size="sm"
                haloBurst
              />
            </div>

            <div className="mt-4 text-xs font-black uppercase tracking-widest text-cyan-300">
              NIVELUL {levelUpRank.level}
            </div>
            <h2 className="title-gold-3d mt-1 text-2xl sm:text-3xl">{levelUpRank.title}</h2>
            <p className="mt-1 text-sm font-bold text-purple-100/90">„{levelUpRank.subtitle}”</p>

            <div className="mt-4 space-y-2 rounded-2xl border-2 border-amber-300/40 bg-[#14062e]/85 p-3 text-left text-xs font-bold text-amber-100">
              <div>🎭 <span className="text-amber-300">Costum deblocat:</span> {levelUpRank.costumeName}</div>
              <div>🏔️ <span className="text-amber-300">Mediu nou:</span> {levelUpRank.backgroundName}</div>
              <div>😮 <span className="text-amber-300">Expresie nouă:</span> {levelUpRank.unlockExpressionLabel}</div>
              <div>🎵 <span className="text-amber-300">Efect sonor:</span> {levelUpRank.soundNote}</div>
            </div>

            <button
              onClick={onCloseLevelUp}
              className="btn-game btn-game-gold btn-shimmer mt-5 w-full py-3 text-base"
            >
              CONTINUĂ SPRE ILUMINARE ✨
            </button>
          </div>
        </div>
      )}

      {/* RIDICULOUSLY OVER-THE-TOP RANK 7 „CĂLIN SUPREM” TRANSFORMATION OVERLAY */}
      {showSupremeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#0b0222]/94 p-4 backdrop-blur-md">
          {/* Blinding animated conic supernova behind modal */}
          <div
            className="animate-spin-fast-rays pointer-events-none absolute h-[180vmax] w-[180vmax] opacity-60"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(255,224,70,0.45) 0deg 10deg, rgba(34,229,255,0.28) 10deg 15deg, transparent 15deg 25deg)',
            }}
          />
          <div className="animate-divine-flash pointer-events-none absolute inset-0 bg-amber-200" />

          <div className="animate-pop-in relative z-10 flex w-full max-w-xl flex-col items-center rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-[#3b0c78]/95 via-[#17093f]/95 to-[#0b1f4d]/95 p-6 text-center shadow-[0_0_0_4px_#140529,0_0_90px_rgba(255,212,59,0.9)] sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#140529] bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 px-4 py-1 text-xs font-black uppercase tracking-widest text-[#140529] shadow-lg">
              <Crown className="h-4 w-4" /> TRANSFORMARE FINALĂ — NIVEL 7 <Crown className="h-4 w-4" />
            </div>

            <div className="mt-4">
              <CalinCharacter
                expression="revelation"
                reaction="levitate"
                costume="supreme-crown"
                rankLevel={7}
                size="md"
                haloBurst
              />
            </div>

            <h2 className="title-gold-3d title-gold-stroke mt-5 text-4xl sm:text-5xl">
              CĂLIN SUPREM
            </h2>
            <p className="font-epic mt-1 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300 sm:text-sm">
              ARHITECTUL ABSOLUT AL CARPAȚILOR ȘI AL HALOULUI
            </p>
            <p className="mt-3 max-w-md text-sm font-extrabold text-amber-100">
              „Ai atins iluminarea absolută! Routerele din tot cartierul se înclină. Izvoarele aplaudă.
              Bateria telefonului tău a crescut singură la 108%!”
            </p>

            <div className="mt-4 grid w-full grid-cols-2 gap-2 text-xs font-extrabold">
              <div className="rounded-xl border-2 border-amber-300/60 bg-amber-400/15 p-2 text-amber-200">
                👑 Coroana Supremă & Aripi
              </div>
              <div className="rounded-xl border-2 border-cyan-300/60 bg-cyan-400/15 p-2 text-cyan-200">
                🌌 Mediu: Supernova Divină
              </div>
              <div className="rounded-xl border-2 border-amber-300/60 bg-amber-400/15 p-2 text-amber-200">
                ⚡ Mod Revelație Divină
              </div>
              <div className="rounded-xl border-2 border-cyan-300/60 bg-cyan-400/15 p-2 text-cyan-200">
                ✨ Halou Triplu Rotațional
              </div>
            </div>

            <button
              onClick={onCloseSupremeModal}
              className="btn-game btn-game-gold btn-shimmer mt-6 w-full py-3.5 text-lg"
            >
              ACCEPT DESTINUL SUPREM! 🌟
            </button>
          </div>
        </div>
      )}
    </>
  );
};
