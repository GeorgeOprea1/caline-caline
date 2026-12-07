import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Play,
  RotateCcw,
  Share2,
  Swords,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  BurstKind,
  CharacterReaction,
  ExpressionId,
  GameRoute,
  PlayerProgress,
} from '../types/game';
import { CUM_AR_RASPUNDE_QUESTIONS } from '../data/cumArRaspundeData';
import { FACTUAL_QUIZ_QUESTIONS } from '../data/factualQuizData';
import { TESTUL_ILUMINARII_QUESTIONS } from '../data/testulIluminariiData';
import { getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { soundEngine } from '../utils/soundEngine';
import { shareTextNativeOrCopy, shuffleArray } from '../utils/storage';

interface ArenaSupremaViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onArenaFinish: (stats: {
    points: number;
    correct: number;
    answered: number;
    bestStreak: number;
    xpEarned: number;
  }) => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onScreenShake: () => void;
  onShowToast: (msg: string) => void;
  soundtrackPlaying: boolean;
}

interface ArenaItem {
  id: string;
  tier: 1 | 2 | 3;
  modeTag: string;
  question: string;
  options: string[];
  correctIdx: number;
  isTimeBonus?: boolean;
}

function buildArenaPool(): ArenaItem[] {
  // Tier 1: Fast everyday satire
  const satire: ArenaItem[] = shuffleArray(CUM_AR_RASPUNDE_QUESTIONS).map((q, idx) => {
    const tagged = q.options.map((t, i) => ({ t, ok: i === q.correctIndex }));
    const mixed = shuffleArray(tagged);
    return {
      id: `s-${q.id}`,
      tier: idx < 10 ? 1 : 2,
      modeTag: 'SATIRĂ RAPIDĂ',
      question: q.question,
      options: mixed.map((m) => m.t),
      correctIdx: mixed.findIndex((m) => m.ok),
      isTimeBonus: idx % 7 === 5,
    };
  });

  // Tier 2: Absurd Enlightenment peak detection
  const mystic: ArenaItem[] = shuffleArray(TESTUL_ILUMINARII_QUESTIONS).map((q) => {
    const mixed = shuffleArray(q.options);
    return {
      id: `m-${q.id}`,
      tier: q.tier === 3 ? 3 : 2,
      modeTag: 'MAXIM MISTIC',
      question: q.question,
      options: mixed.map((m) => m.text),
      correctIdx: mixed.findIndex((m) => m.mysticismScore === 100),
    };
  });

  // Tier 3: Verified Factual lightning round
  const facts: ArenaItem[] = shuffleArray(FACTUAL_QUIZ_QUESTIONS).map((q) => {
    const tagged = q.options.map((t, i) => ({ t, ok: i === q.correctIndex }));
    const mixed = shuffleArray(tagged);
    return {
      id: `f-${q.id}`,
      tier: 3,
      modeTag: 'FAPT VERIFICAT',
      question: q.question,
      options: mixed.map((m) => m.t),
      correctIdx: mixed.findIndex((m) => m.ok),
      isTimeBonus: q.id % 6 === 0,
    };
  });

  // Escalating deck order: Tier 1 first, then mixed Tier 2, then intense Tier 3!
  return [
    ...satire.slice(0, 5),
    ...shuffleArray([...satire.slice(5, 16), ...mystic.slice(0, 8)]),
    ...shuffleArray([...facts, ...mystic.slice(8), ...satire.slice(16)]),
  ];
}

const TOTAL_TIME = 60;

export const ArenaSupremaView: React.FC<ArenaSupremaViewProps> = ({
  progress,
  onNavigate,
  onArenaFinish,
  onTriggerBurst,
  onScreenShake,
  onShowToast,
  soundtrackPlaying,
}) => {
  const [stage, setStage] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [pool, setPool] = useState<ArenaItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [points, setPoints] = useState(0);
  const [displayPoints, setDisplayPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [flashIdx, setFlashIdx] = useState<{ i: number; ok: boolean } | null>(null);
  const [expression, setExpression] = useState<ExpressionId>('serious');
  const [reaction, setReaction] = useState<CharacterReaction>('idle');
  const [popup, setPopup] = useState<{ id: number; text: string; good: boolean } | null>(null);
  const [xpEarned, setXpEarned] = useState(0);

  const finishedRef = useRef(false);
  const statsRef = useRef({ points: 0, correct: 0, answered: 0, bestStreak: 0 });
  statsRef.current = { points, correct, answered, bestStreak };

  const rank = getRankForXp(progress.xp);
  const multiplier = streak >= 10 ? 5 : streak >= 6 ? 4 : streak >= 4 ? 3 : streak >= 2 ? 2 : 1;

  // Animated score counter
  useEffect(() => {
    if (displayPoints === points) return;
    const diff = points - displayPoints;
    const step = Math.max(10, Math.ceil(Math.abs(diff) * 0.25));
    const t = window.setTimeout(() => {
      setDisplayPoints((d) => (d + step >= points ? points : d + step));
    }, 24);
    return () => window.clearTimeout(t);
  }, [points, displayPoints]);

  const endGame = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    soundEngine.stopArenaMusic();
    const s = statsRef.current;
    const computedXp = Math.max(25, Math.round(s.points * 0.22) + s.correct * 12);
    setXpEarned(computedXp);
    setStage('gameover');
    const isGreat = s.points >= 900;
    soundEngine.playArenaEnd(isGreat);
    if (isGreat) onTriggerBurst('supreme');
    else if (s.points >= 400) onTriggerBurst('gold');
    setExpression(s.points >= 1200 ? 'revelation' : s.points >= 600 ? 'laugh' : 'disappointed');
    setReaction(s.points >= 600 ? 'joy' : 'idle');
    onArenaFinish({
      points: s.points,
      correct: s.correct,
      answered: s.answered,
      bestStreak: s.bestStreak,
      xpEarned: computedXp,
    });
  }, [onArenaFinish, onTriggerBurst]);

  // Countdown Timer
  useEffect(() => {
    if (stage !== 'playing') return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 10 && next > 0) soundEngine.playTick(true);
        else if (next > 0 && next % 5 === 0) soundEngine.playTick(false);
        if (next <= 0) {
          window.clearInterval(interval);
          endGame();
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stage, endGame]);

  // Stop Arena music on unmount
  useEffect(() => {
    return () => {
      soundEngine.stopArenaMusic();
    };
  }, []);

  const startArena = () => {
    finishedRef.current = false;
    setPool(buildArenaPool());
    setIdx(0);
    setTimeLeft(TOTAL_TIME);
    setPoints(0);
    setDisplayPoints(0);
    setStreak(0);
    setBestStreak(0);
    setCorrect(0);
    setAnswered(0);
    setFlashIdx(null);
    setExpression('serious');
    setReaction('enter');
    setPopup(null);
    setStage('playing');
    soundEngine.playIntroFanfare();
    // The „Căline, Căline” background song is the soundtrack while it plays;
    // the mode's synth loop only runs when the song is unavailable.
    if (!progress.muted && !soundtrackPlaying) soundEngine.startArenaMusic();
  };

  const current = pool[idx];

  const handleAnswer = (optIdx: number) => {
    if (!current || flashIdx || stage !== 'playing') return;
    const isOk = optIdx === current.correctIdx;
    setFlashIdx({ i: optIdx, ok: isOk });
    setAnswered((a) => a + 1);

    if (isOk) {
      const nextStreak = streak + 1;
      const mult = nextStreak >= 10 ? 5 : nextStreak >= 6 ? 4 : nextStreak >= 4 ? 3 : nextStreak >= 2 ? 2 : 1;
      const basePts = current.tier === 3 ? 120 : current.tier === 2 ? 100 : 80;
      const gained = basePts * mult;
      setCorrect((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setPoints((p) => p + gained);

      let popLabel = `+${gained} PTS (x${mult})`;
      if (current.isTimeBonus) {
        setTimeLeft((t) => Math.min(TOTAL_TIME + 15, t + 4));
        popLabel += ' • +4s ⏱️';
      }
      setPopup({ id: Date.now(), text: popLabel, good: true });
      soundEngine.playCorrect(nextStreak);
      if (nextStreak >= 5) {
        setExpression('revelation');
        onTriggerBurst('supreme');
      } else {
        setExpression(nextStreak % 2 === 0 ? 'laugh' : 'smile');
        onTriggerBurst('gold');
      }
      setReaction('joy');
    } else {
      setStreak(0);
      setTimeLeft((t) => Math.max(1, t - 2)); // light penalty for suspense
      setPopup({ id: Date.now(), text: 'GREȘIT! -2s ⚡', good: false });
      soundEngine.playWrong();
      onTriggerBurst('thunder');
      onScreenShake();
      setExpression(Math.random() > 0.5 ? 'shocked' : 'offended');
      setReaction('shake');
    }

    window.setTimeout(() => {
      setFlashIdx(null);
      setReaction('idle');
      setIdx((prev) => {
        if (prev + 1 >= pool.length) {
          setPool(buildArenaPool());
          return 0;
        }
        return prev + 1;
      });
    }, 430);
  };

  const evaluation = (() => {
    if (points >= 2000)
      return {
        title: 'ZEUL TELEVIZIUNII CARPATICE!',
        line: 'Reflectoarele au luat foc! Nici nu apucam să fac o pauză dramatică și tu deja aveai răspunsul!',
      };
    if (points >= 1200)
      return {
        title: 'CAMPION ABSOLUT AL HALOULUI!',
        line: 'Viteză cosmică, intuiție de munte și nervi de oțel! Meriți locul de onoare în Hall of Fame!',
      };
    if (points >= 650)
      return {
        title: 'CONCURENT DEMN DE MAREA FINALĂ',
        line: 'Un ritm foarte solid! Încă un pahar cu apă de izvor și spargi recordul absolut!',
      };
    return {
      title: 'MEDITAȚIE LENTĂ ÎN CONCURS RAPID',
      line: 'Ai avut multă răbdare și solemnitate... poate puțin prea multă pentru un cronometru de 60 de secunde!',
    };
  })();

  const handleShare = async () => {
    const res = await shareTextNativeOrCopy(
      'CĂLINE, CĂLINE! — Arena Supremă 60s',
      `Am scos ${points} puncte (${correct}/${answered} corecte, streak maxim x${bestStreak}) în 60 de secunde la ARENA SUPREMĂ din CĂLINE, CĂLINE! 🔥 Verdict: ${evaluation.title}`
    );
    if (res === 'copied') onShowToast('Scorul din Arenă a fost copiat!');
    else if (res === 'shared') onShowToast('Distribuit!');
  };

  if (stage === 'ready') {
    return (
      <section className="mx-auto max-w-4xl px-3 pb-12 pt-4 sm:px-6">
        <button
          onClick={() => {
            soundEngine.playClick();
            onNavigate('hub');
          }}
          className="mb-4 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#140529] bg-[#2a1258] px-3.5 py-2 text-xs font-black text-amber-200 shadow-[0_3px_0_#140529]"
        >
          <ArrowLeft className="h-4 w-4" /> Înapoi la moduri
        </button>

        <div className="cartoon-panel-gold p-6 text-center sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#140529] bg-rose-500 px-4 py-1 text-xs font-black uppercase tracking-wider text-white shadow">
            <Swords className="h-4 w-4" /> CONCURS TV CONTRA CRONOMETRU • 60 SECUNDE
          </div>

          <h1 className="title-gold-3d title-gold-stroke mt-3 text-4xl sm:text-5xl">
            ARENA SUPREMĂ
          </h1>

          <div className="my-5 flex justify-center">
            <CalinCharacter
              expression="laugh"
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="md"
              haloBurst
              speech="60 de secunde. Dificultate crescătoare. Combo până la x5. Ești pregătit?!"
            />
          </div>

          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-2.5 text-xs font-extrabold sm:grid-cols-3">
            <div className="rounded-2xl border-2 border-amber-300/45 bg-[#160836] p-3 text-amber-200">
              <Timer className="mx-auto mb-1 h-5 w-5 text-amber-300" />
              Întrebări BONUS adaugă +4s! Greșeala scade -2s.
            </div>
            <div className="rounded-2xl border-2 border-rose-400/45 bg-[#160836] p-3 text-rose-200">
              <Flame className="mx-auto mb-1 h-5 w-5 text-rose-400" />
              Seriile rapide urcă multiplicatorul până la x5!
            </div>
            <div className="rounded-2xl border-2 border-cyan-300/45 bg-[#160836] p-3 text-cyan-200">
              <Zap className="mx-auto mb-1 h-5 w-5 text-cyan-300" />
              Amestec exploziv: Satiră + Mistic + Fapte!
            </div>
          </div>

          {progress.bestArenaScore > 0 && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-400/15 px-4 py-1 text-xs font-black text-amber-200">
              <Trophy className="h-4 w-4 text-amber-300" />
              Recordul tău personal: {progress.bestArenaScore.toLocaleString('ro-RO')} puncte
            </div>
          )}

          <div className="mt-6">
            <button
              onClick={startArena}
              className="btn-game btn-game-rose btn-shimmer w-full max-w-sm py-4 text-xl"
            >
              <Play className="h-6 w-6 fill-current" /> START 60 SECUNDE!
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (stage === 'gameover') {
    const isNewRecord = points > 0 && points >= progress.bestArenaScore;
    return (
      <section className="mx-auto max-w-3xl px-3 pb-12 pt-4 sm:px-6">
        <div className="animate-pop-in cartoon-panel-gold p-6 text-center sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#140529] bg-gradient-to-r from-amber-300 to-rose-400 px-4 py-1 text-xs font-black uppercase text-[#140529]">
            {isNewRecord ? '🏆 NOU RECORD PERSONAL!' : '⏱️ TIMPUL A EXPIRAT!'}
          </div>

          <div className="my-4 flex justify-center">
            <CalinCharacter
              expression={expression}
              reaction={reaction}
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="md"
              haloBurst={points >= 1000}
              speech={evaluation.line}
            />
          </div>

          <h2 className="title-gold-3d text-2xl sm:text-4xl">{evaluation.title}</h2>
          <div className="font-display title-cyan-glow mt-2 text-5xl font-black text-cyan-300 sm:text-6xl">
            {points.toLocaleString('ro-RO')} <span className="text-xl text-amber-300">PTS</span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border-2 border-amber-300/45 bg-[#14062e] p-3">
              <div className="text-[10px] font-black uppercase text-purple-200">Corecte</div>
              <div className="font-display text-2xl font-black text-amber-300">
                {correct}/{answered}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-rose-400/45 bg-[#14062e] p-3">
              <div className="text-[10px] font-black uppercase text-purple-200">Best Streak</div>
              <div className="font-display text-2xl font-black text-rose-300">{bestStreak}🔥</div>
            </div>
            <div className="rounded-2xl border-2 border-emerald-300/45 bg-[#14062e] p-3">
              <div className="text-[10px] font-black uppercase text-purple-200">XP Primit</div>
              <div className="font-display text-2xl font-black text-emerald-300">+{xpEarned}</div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button onClick={startArena} className="btn-game btn-game-rose btn-shimmer flex-1 py-3.5 text-base">
              <RotateCcw className="h-5 w-5" /> REVANSĂ 60s
            </button>
            <button onClick={handleShare} className="btn-game btn-game-gold flex-1 py-3.5 text-base">
              <Share2 className="h-5 w-5" /> DISTRIBUIE
            </button>
            <button
              onClick={() => onNavigate('hall-of-fame')}
              className="btn-game btn-game-cyan px-5 py-3.5 text-sm"
            >
              <Trophy className="h-4 w-4" /> CLASAMENT
            </button>
          </div>
        </div>
      </section>
    );
  }

  const urgent = timeLeft <= 10;
  const ringPct = Math.min(1, timeLeft / TOTAL_TIME);
  const circumference = 2 * Math.PI * 26;

  return (
    <section className="mx-auto max-w-5xl px-3 pb-12 pt-2 sm:px-6">
      {/* Live TV Game Show Scoreboard */}
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border-[3px] border-amber-300 bg-gradient-to-r from-[#2e0c5e] via-[#1b0b42] to-[#3f0e4f] px-3 py-2 shadow-[0_6px_0_#140529] sm:px-5">
        {/* Ring Countdown Timer */}
        <div className="flex items-center gap-2.5">
          <div className={`relative h-14 w-14 ${urgent ? 'animate-bounce' : ''}`}>
            <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
              <circle cx="32" cy="32" r="26" fill="#12062a" stroke="#3b1d6a" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke={urgent ? '#fb7185' : '#ffd43b'}
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - ringPct)}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            </svg>
            <span
              className={`font-display absolute inset-0 flex items-center justify-center text-lg font-black ${
                urgent ? 'text-rose-300' : 'text-amber-300'
              }`}
            >
              {timeLeft}
            </span>
          </div>
          <div className="hidden sm:block">
            <div className="text-[10px] font-black uppercase text-purple-200">Dificultate</div>
            <div className="text-xs font-black text-cyan-300">
              {current?.tier === 3 ? '🔥 HAOS COSMIC' : current?.tier === 2 ? '⚡ MEDIE' : '✨ ÎNCĂLZIRE'}
            </div>
          </div>
        </div>

        {/* Animated Score Counter */}
        <div className="text-center">
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-200/80">
            SCOR ARENĂ
          </div>
          <div className="font-display text-2xl font-black text-amber-300 drop-shadow-[0_2px_0_#140529] sm:text-4xl">
            {displayPoints.toLocaleString('ro-RO')}
          </div>
        </div>

        {/* Combo Multiplier Pill */}
        <div className="flex items-center gap-2">
          <div
            className={`rounded-xl border-2 border-[#140529] px-3 py-1.5 text-center shadow-[0_3px_0_#140529] transition-transform ${
              multiplier >= 4
                ? 'scale-110 bg-gradient-to-r from-amber-300 to-rose-400 text-[#140529]'
                : multiplier >= 2
                  ? 'bg-amber-400 text-[#1f0a00]'
                  : 'bg-[#2a155a] text-purple-200'
            }`}
          >
            <div className="text-[9px] font-black uppercase leading-none">COMBO</div>
            <div className="font-display text-lg font-black leading-tight">x{multiplier}</div>
          </div>

          <button
            onClick={() => {
              soundEngine.stopArenaMusic();
              setStage('ready');
            }}
            className="rounded-xl border-2 border-[#140529] bg-rose-900/70 px-2.5 py-2 text-[11px] font-black text-rose-100 hover:bg-rose-700"
          >
            Stop
          </button>
        </div>
      </div>

      {/* Arena Play Stage */}
      {current && (
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
          <div className="relative flex flex-col items-center lg:col-span-4">
            {popup && (
              <div
                key={popup.id}
                className={`animate-float-score pointer-events-none absolute -top-2 z-30 whitespace-nowrap rounded-full border-2 border-[#140529] px-3.5 py-1 text-xs font-black shadow-lg sm:text-sm ${
                  popup.good ? 'bg-amber-300 text-[#1f0a00]' : 'bg-rose-500 text-white'
                }`}
              >
                {popup.text}
              </div>
            )}
            <CalinCharacter
              expression={expression}
              reaction={reaction}
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="md"
              haloBurst={streak >= 4}
            />
            {streak > 0 && (
              <div className="mt-2 rounded-full border-2 border-[#140529] bg-gradient-to-r from-orange-500 to-amber-300 px-3 py-0.5 text-xs font-black text-[#1f0a00]">
                🔥 SERIE: {streak} LA RÂND!
              </div>
            )}
          </div>

          <div
            className={`cartoon-panel p-5 sm:p-6 lg:col-span-8 ${
              current.isTimeBonus ? 'ring-2 ring-cyan-300' : ''
            }`}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-full border border-white/25 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                  current.modeTag === 'FAPT VERIFICAT'
                    ? 'bg-cyan-500/25 text-cyan-200'
                    : current.modeTag === 'MAXIM MISTIC'
                      ? 'bg-fuchsia-500/25 text-fuchsia-200'
                      : 'bg-amber-500/25 text-amber-200'
                }`}
              >
                {current.modeTag}
              </span>
              {current.isTimeBonus && (
                <span className="animate-pulse rounded-full border-2 border-[#140529] bg-cyan-300 px-2.5 py-0.5 text-[10px] font-black text-[#041d29]">
                  ⏱️ ÎNTREBARE BONUS: +4 SECUNDE!
                </span>
              )}
            </div>

            <h2 className="font-display text-lg font-black leading-snug text-white sm:text-2xl">
              {current.question}
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-2.5">
              {current.options.map((opt, i) => {
                let cls =
                  'border-[#140529] bg-gradient-to-r from-[#36176f] to-[#211457] text-white hover:border-amber-300 shadow-[0_4px_0_#140529]';
                if (flashIdx) {
                  if (i === current.correctIdx) {
                    cls = 'border-emerald-300 bg-emerald-600 text-white scale-[1.01]';
                  } else if (flashIdx.i === i && !flashIdx.ok) {
                    cls = 'border-rose-300 bg-rose-700 text-white';
                  } else {
                    cls = 'opacity-50 bg-[#180c3b] text-purple-200 border-[#140529]';
                  }
                }
                return (
                  <button
                    key={i}
                    disabled={!!flashIdx}
                    onClick={() => handleAnswer(i)}
                    className={`rounded-2xl border-[3px] p-3.5 text-left text-xs font-extrabold leading-snug transition active:translate-y-0.5 sm:text-sm ${cls}`}
                  >
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg border border-[#140529] bg-amber-300 font-display text-[11px] font-black text-[#1f0a00]">
                      {['A', 'B', 'C', 'D'][i]}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
