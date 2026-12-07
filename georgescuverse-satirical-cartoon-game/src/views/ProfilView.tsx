import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Crown,
  Lock,
  Palette,
  RotateCcw,
  Smile,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  BackgroundThemeId,
  BurstKind,
  CostumeId,
  ExpressionId,
  GameRoute,
  PlayerProgress,
} from '../types/game';
import {
  ACHIEVEMENTS,
  EXPRESSIONS,
  getNextRank,
  getRankForXp,
  RANKS,
} from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { AchievementBadgeSvg } from '../components/AchievementBadgeSvg';
import { soundEngine } from '../utils/soundEngine';

interface ProfilViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onRenamePlayer: (name: string) => void;
  onEquipCostume: (costume: CostumeId) => void;
  onEquipBackground: (bg: BackgroundThemeId) => void;
  onViewExpression: (id: ExpressionId) => void;
  onPreviewSupreme: () => void;
  onResetProgress: () => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onShowToast: (msg: string) => void;
}

type TabId = 'ranguri' | 'garderoba' | 'expresii' | 'realizari';

export const ProfilView: React.FC<ProfilViewProps> = ({
  progress,
  onNavigate,
  onRenamePlayer,
  onEquipCostume,
  onEquipBackground,
  onViewExpression,
  onPreviewSupreme,
  onResetProgress,
  onTriggerBurst,
  onShowToast,
}) => {
  const [tab, setTab] = useState<TabId>('ranguri');
  const [previewExp, setPreviewExp] = useState<ExpressionId>('serious');
  const [previewSpeech, setPreviewSpeech] = useState<string>(
    'Alege o expresie sau un costum și admiră măreția haloului!'
  );
  const [nameInput, setNameInput] = useState(progress.playerName);
  const [confirmReset, setConfirmReset] = useState(false);

  const rank = getRankForXp(progress.xp);
  const nextRank = getNextRank(progress.xp);
  const pct = nextRank
    ? Math.min(100, Math.round(((progress.xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100))
    : 100;

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const handleSelectExp = (id: ExpressionId, line: string) => {
    setPreviewExp(id);
    setPreviewSpeech(line);
    onViewExpression(id);
    if (id === 'revelation') {
      soundEngine.playSpeechReveal();
      onTriggerBurst('supreme');
    } else if (id === 'laugh' || id === 'smile') {
      soundEngine.playPop(780);
    } else if (id === 'offended' || id === 'disappointed') {
      soundEngine.playPop(310);
    } else {
      soundEngine.playPop(540);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-3 pb-12 pt-3 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            soundEngine.playClick();
            onNavigate('hub');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#140529] bg-[#2a1258] px-3.5 py-2 text-xs font-black text-amber-200 shadow-[0_3px_0_#140529]"
        >
          <ArrowLeft className="h-4 w-4" /> Înapoi la moduri
        </button>

        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-rose-500/40 bg-rose-950/60 px-3 py-1.5 text-[11px] font-black text-rose-200 hover:bg-rose-900"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Resetează progresul
          </button>
        ) : (
          <div className="flex items-center gap-1.5 rounded-xl border-2 border-rose-400 bg-rose-950 px-3 py-1 text-xs font-black">
            <span className="text-rose-200">Sigur ștergi tot?</span>
            <button
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
                onShowToast('Progresul local a fost resetat.');
              }}
              className="rounded bg-rose-500 px-2 py-0.5 text-white"
            >
              DA
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="rounded bg-purple-800 px-2 py-0.5 text-white"
            >
              NU
            </button>
          </div>
        )}
      </div>

      {/* Top Split: Live Character Preview + Stats */}
      <div className="cartoon-panel-gold p-5 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="flex flex-col items-center md:col-span-5">
            <CalinCharacter
              expression={previewExp}
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="md"
              showExpressionTag
              haloBurst={previewExp === 'revelation'}
              speech={previewSpeech}
            />
          </div>

          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-amber-400 px-3 py-0.5 text-xs font-black text-[#1f0a00]">
              <Crown className="h-3.5 w-3.5" /> NIVEL {rank.level} / 7 • {rank.title}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = nameInput.trim().slice(0, 26);
                if (!cleaned) return;
                onRenamePlayer(cleaned);
                soundEngine.playPop(720);
                onShowToast(`Salut, ${cleaned}!`);
              }}
              className="mt-3 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                maxLength={26}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 min-w-[180px] rounded-xl border-2 border-amber-300/60 bg-[#12062a] px-3 py-2 text-base font-black text-white focus:border-amber-300 focus:outline-none"
                aria-label="Nume jucător"
              />
              <button type="submit" className="btn-game btn-game-gold px-4 py-2 text-xs">
                SALVEAZĂ NUME
              </button>
            </form>

            {/* XP Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs font-black">
                <span className="text-amber-300">{progress.xp.toLocaleString('ro-RO')} XP</span>
                <span className="text-cyan-200">
                  {nextRank
                    ? `Următorul rang (${nextRank.title}): ${nextRank.minXp.toLocaleString('ro-RO')} XP`
                    : 'RANG MAXIM ATINS! 🌟'}
                </span>
              </div>
              <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full border-2 border-[#140529] bg-[#14062e]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-cyan-300 transition-all duration-500"
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>
            </div>

            {/* Stats grid */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-amber-300/35 bg-[#14062e]/85 p-2.5 text-center">
                <div className="text-[10px] font-black uppercase text-purple-200">Jocuri</div>
                <div className="font-display text-xl font-black text-amber-300">
                  {progress.gamesPlayed}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-300/35 bg-[#14062e]/85 p-2.5 text-center">
                <div className="text-[10px] font-black uppercase text-purple-200">Acuratețe</div>
                <div className="font-display text-xl font-black text-emerald-300">{accuracy}%</div>
              </div>
              <div className="rounded-xl border border-cyan-300/35 bg-[#14062e]/85 p-2.5 text-center">
                <div className="text-[10px] font-black uppercase text-purple-200">Energie</div>
                <div className="font-display text-xl font-black text-cyan-300">
                  {progress.carpaticEnergy.toLocaleString('ro-RO')}
                </div>
              </div>
              <div className="rounded-xl border border-rose-300/35 bg-[#14062e]/85 p-2.5 text-center">
                <div className="text-[10px] font-black uppercase text-purple-200">Best Streak</div>
                <div className="font-display text-xl font-black text-rose-300">
                  {progress.bestStreak}🔥
                </div>
              </div>
            </div>

            {/* Replay / Preview Final Transformation */}
            <button
              onClick={onPreviewSupreme}
              className="btn-game btn-game-purple mt-4 w-full py-2.5 text-xs sm:text-sm"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              {rank.level >= 7
                ? 'REVEZI TRANSFORMAREA „CĂLIN SUPREM”'
                : 'PREVIZUALIZEAZĂ TRANSFORMAREA FINALĂ (DEMO)'}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(
          [
            { id: 'ranguri', label: '7 Ranguri', icon: <Crown className="h-4 w-4" /> },
            { id: 'garderoba', label: 'Garderobă & Medii', icon: <Palette className="h-4 w-4" /> },
            { id: 'expresii', label: '10 Expresii', icon: <Smile className="h-4 w-4" /> },
            {
              id: 'realizari',
              label: `Realizări (${progress.unlockedAchievements.length}/${ACHIEVEMENTS.length})`,
              icon: <Award className="h-4 w-4" />,
            },
          ] as Array<{ id: TabId; label: string; icon: React.ReactNode }>
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => {
              soundEngine.playClick();
              setTab(t.id);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-2xl border-[3px] border-[#140529] px-3 py-3 text-xs font-black transition sm:text-sm ${
              tab === t.id
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1f0a00] shadow-[0_5px_0_#140529] -translate-y-0.5'
                : 'bg-[#220e4a] text-purple-100 hover:bg-[#311666]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: 7 RANKS ROADMAP */}
      {tab === 'ranguri' && (
        <div className="mt-5 space-y-3">
          {RANKS.map((r) => {
            const unlocked = progress.xp >= r.minXp;
            const isCurrent = r.level === rank.level;
            return (
              <div
                key={r.level}
                className={`flex flex-col gap-3 rounded-2xl border-[3px] p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isCurrent
                    ? 'border-amber-300 bg-gradient-to-r from-[#3f167a] to-[#1e104d] shadow-[0_0_24px_rgba(255,212,59,0.35)]'
                    : unlocked
                      ? 'border-emerald-400/60 bg-[#1e1046]/90'
                      : 'border-[#140529] bg-[#14082f]/80 opacity-70'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#140529] bg-gradient-to-b ${r.badgeColor} font-display text-xl font-black text-[#140529] shadow-[0_3px_0_#140529]`}
                  >
                    {unlocked ? r.level : <Lock className="h-5 w-5" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-black text-white sm:text-lg">
                        NIVEL {r.level} — {r.title}
                      </h3>
                      {isCurrent && (
                        <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-[#1f0a00]">
                          RANG CURENT
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold italic text-purple-200/85">„{r.subtitle}”</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-extrabold">
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-amber-200">
                        🎭 {r.costumeName}
                      </span>
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-cyan-200">
                        🏔️ {r.backgroundName}
                      </span>
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-fuchsia-200">
                        😮 {r.unlockExpressionLabel}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-display text-sm font-black text-amber-300">
                    {r.minXp.toLocaleString('ro-RO')} XP
                  </div>
                  <div className="text-[11px] font-bold text-emerald-300">
                    {unlocked ? '✓ Deblocat' : `Mai ai ${(r.minXp - progress.xp).toLocaleString('ro-RO')} XP`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: WARDROBE & BACKGROUNDS */}
      {tab === 'garderoba' && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="cartoon-panel p-5">
            <h3 className="font-display mb-3 text-lg font-black text-amber-300">
              🎭 Costume & Accesorii
            </h3>
            <div className="space-y-2.5">
              {RANKS.map((r) => {
                const unlocked = rank.level >= r.level;
                const equipped = progress.equippedCostume === r.costume;
                return (
                  <button
                    key={r.costume}
                    disabled={!unlocked}
                    onClick={() => {
                      soundEngine.playPop(780);
                      onEquipCostume(r.costume);
                      onShowToast(`Costum echipat: ${r.costumeName}`);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                      equipped
                        ? 'border-amber-300 bg-amber-400/20 text-white'
                        : unlocked
                          ? 'border-[#140529] bg-[#1a0a3d] text-purple-100 hover:border-amber-300/60'
                          : 'cursor-not-allowed border-[#140529] bg-[#12062b]/60 text-purple-300/45'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-black">{r.costumeName}</div>
                      <div className="text-[11px] font-bold opacity-80">
                        Deblocat la Nivel {r.level} ({r.title})
                      </div>
                    </div>
                    {equipped ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black text-[#1f0a00]">
                        <Check className="h-3.5 w-3.5" /> ACTIV
                      </span>
                    ) : unlocked ? (
                      <span className="rounded-full bg-purple-700 px-2.5 py-1 text-[10px] font-black text-white">
                        ECHIPEAZĂ
                      </span>
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="cartoon-panel p-5">
            <h3 className="font-display mb-3 text-lg font-black text-cyan-300">
              🏔️ Medii & Fundaluri Cerești
            </h3>
            <div className="space-y-2.5">
              {RANKS.map((r) => {
                const unlocked = rank.level >= r.level;
                const equipped = progress.equippedBackground === r.background;
                return (
                  <button
                    key={r.background}
                    disabled={!unlocked}
                    onClick={() => {
                      soundEngine.playEvent();
                      onEquipBackground(r.background);
                      onShowToast(`Fundal schimbat: ${r.backgroundName}`);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                      equipped
                        ? 'border-cyan-300 bg-cyan-400/20 text-white'
                        : unlocked
                          ? 'border-[#140529] bg-[#1a0a3d] text-purple-100 hover:border-cyan-300/60'
                          : 'cursor-not-allowed border-[#140529] bg-[#12062b]/60 text-purple-300/45'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-black">{r.backgroundName}</div>
                      <div className="text-[11px] font-bold opacity-80">
                        Deblocat la Nivel {r.level} ({r.minXp} XP)
                      </div>
                    </div>
                    {equipped ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-300 px-2.5 py-1 text-[10px] font-black text-[#041d29]">
                        <Check className="h-3.5 w-3.5" /> ACTIV
                      </span>
                    ) : unlocked ? (
                      <span className="rounded-full bg-indigo-700 px-2.5 py-1 text-[10px] font-black text-white">
                        ACTIVEAZĂ
                      </span>
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ALL 10 EXPRESSIONS STUDIO */}
      {tab === 'expresii' && (
        <div className="mt-5">
          <p className="mb-3 text-center text-xs font-bold text-amber-200">
            Apasă pe oricare dintre cele 10 expresii caricaturale pentru a o testa live pe scenă!
            ({progress.expressionsViewed.length}/10 descoperite)
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {EXPRESSIONS.map((exp, idx) => {
              const active = previewExp === exp.id;
              const seen = progress.expressionsViewed.includes(exp.id);
              return (
                <button
                  key={exp.id}
                  onClick={() => handleSelectExp(exp.id, exp.sampleLine)}
                  className={`flex flex-col items-center rounded-2xl border-[3px] p-2.5 text-center transition hover:-translate-y-1 ${
                    active
                      ? 'border-amber-300 bg-gradient-to-b from-amber-400/25 to-[#2b105c] shadow-[0_0_20px_rgba(255,212,59,0.5)]'
                      : 'border-[#140529] bg-[#1c0b42]/90 hover:border-amber-300/60 shadow-[0_5px_0_#140529]'
                  }`}
                >
                  <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-gradient-to-b from-[#33136b] to-[#160634] p-1">
                    <img
                      src={exp.image}
                      alt={exp.label}
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute left-1 top-1 rounded bg-[#140529]/85 px-1.5 text-[9px] font-black text-amber-300">
                      #{idx + 1}
                    </span>
                    {seen && (
                      <span className="absolute right-1 top-1 text-[10px]" title="Descoperită">
                        ✨
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-xs font-black leading-tight text-white">
                    {exp.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: 12 ACHIEVEMENTS GALLERY */}
      {tab === 'realizari' && (
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`flex items-center gap-3.5 rounded-2xl border-[3px] p-4 shadow-[0_6px_0_#140529] transition ${
                  unlocked
                    ? 'border-amber-300 bg-gradient-to-br from-[#3a1675] to-[#1a0b42]'
                    : 'border-[#140529] bg-[#14082f]/80 opacity-75'
                }`}
              >
                <AchievementBadgeSvg type={ach.badgeType} unlocked={unlocked} size={66} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display truncate text-sm font-black text-white">
                      {ach.title}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs font-bold leading-snug text-purple-200/85">
                    {ach.description}
                  </p>
                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#12062a] px-2.5 py-0.5 text-[10px] font-black">
                    {unlocked ? (
                      <span className="text-emerald-300">✓ DEBLOCAT (+{ach.xpBonus} XP)</span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        <Zap className="h-3 w-3" /> Recompensă: +{ach.xpBonus} XP
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
