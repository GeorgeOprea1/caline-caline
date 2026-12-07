import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  BurstKind,
  CharacterReaction,
  ExpressionId,
  GameRoute,
  PlayerProgress,
  SatireQuestion,
} from '../types/game';
import { CUM_AR_RASPUNDE_QUESTIONS } from '../data/cumArRaspundeData';
import { getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { soundEngine } from '../utils/soundEngine';
import { shareTextNativeOrCopy, shuffleArray } from '../utils/storage';

interface CumArRaspundeViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onRecordAnswer: (opts: {
    correct: boolean;
    xp: number;
    energy: number;
    streak: number;
    tag?: SatireQuestion['tag'];
    expression: ExpressionId;
  }) => void;
  onFinishGame: (bonusXp: number) => void;
  onMaybeRandomEvent: () => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onScreenShake: () => void;
  onShowToast: (msg: string) => void;
}

interface PreparedQuestion {
  item: SatireQuestion;
  shuffledOptions: string[];
  correctShuffledIndex: number;
}

const LETTERS = ['A', 'B', 'C', 'D'];

function prepareDeck(count: number): PreparedQuestion[] {
  // Always keep prompt favorites slightly boosted on short rounds while remaining varied
  const picked = shuffleArray(CUM_AR_RASPUNDE_QUESTIONS).slice(0, count);
  return picked.map((item) => {
    const tagged = item.options.map((text, idx) => ({
      text,
      isCorrect: idx === item.correctIndex,
    }));
    const mixed = shuffleArray(tagged);
    return {
      item,
      shuffledOptions: mixed.map((m) => m.text),
      correctShuffledIndex: mixed.findIndex((m) => m.isCorrect),
    };
  });
}

export const CumArRaspundeView: React.FC<CumArRaspundeViewProps> = ({
  progress,
  onNavigate,
  onRecordAnswer,
  onFinishGame,
  onMaybeRandomEvent,
  onTriggerBurst,
  onScreenShake,
  onShowToast,
}) => {
  const [stage, setStage] = useState<'setup' | 'play' | 'result'>('setup');
  const [roundSize, setRoundSize] = useState<number>(10);
  const [deck, setDeck] = useState<PreparedQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestRoundStreak, setBestRoundStreak] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [expression, setExpression] = useState<ExpressionId>('serious');
  const [reaction, setReaction] = useState<CharacterReaction>('idle');
  const [haloBurst, setHaloBurst] = useState(false);
  const [floatingXp, setFloatingXp] = useState<{ id: number; label: string; good: boolean } | null>(
    null
  );

  const rank = getRankForXp(progress.xp);
  const current = deck[index];

  const startRound = (size: number) => {
    soundEngine.playIntroFanfare();
    setRoundSize(size);
    setDeck(prepareDeck(size));
    setIndex(0);
    setSelectedIdx(null);
    setScore(0);
    setStreak(0);
    setBestRoundStreak(0);
    setEarnedXp(0);
    setExpression('serious');
    setReaction('idle');
    setHaloBurst(false);
    setStage('play');
  };

  const handleSelect = (optIdx: number) => {
    if (!current || selectedIdx !== null) return;
    setSelectedIdx(optIdx);
    const isCorrect = optIdx === current.correctShuffledIndex;

    if (isCorrect) {
      const nextStreak = streak + 1;
      const gainXp = 35 + Math.min(nextStreak - 1, 6) * 10;
      const gainEnergy = 60 + nextStreak * 15;
      setScore((s) => s + 1);
      setStreak(nextStreak);
      setBestRoundStreak((b) => Math.max(b, nextStreak));
      setEarnedXp((x) => x + gainXp);
      setExpression(current.item.correctExpression);
      setReaction('joy');
      setHaloBurst(true);
      soundEngine.playCorrect(nextStreak);
      onTriggerBurst(nextStreak >= 4 ? 'supreme' : 'gold');
      setFloatingXp({ id: Date.now(), label: `+${gainXp} XP ✨`, good: true });
      onRecordAnswer({
        correct: true,
        xp: gainXp,
        energy: gainEnergy,
        streak: nextStreak,
        tag: current.item.tag,
        expression: current.item.correctExpression,
      });
      window.setTimeout(() => setHaloBurst(false), 1100);
    } else {
      setStreak(0);
      setExpression(current.item.wrongExpression);
      setReaction('shake');
      soundEngine.playWrong();
      onTriggerBurst('thunder');
      onScreenShake();
      setFloatingXp({ id: Date.now(), label: '⚡ FULGER!', good: false });
      onRecordAnswer({
        correct: false,
        xp: 5, // tiny consolation XP for trying
        energy: 10,
        streak: 0,
        tag: current.item.tag,
        expression: current.item.wrongExpression,
      });
      setEarnedXp((x) => x + 5);
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (index + 1 >= deck.length) {
      const completionBonus = Math.round((score / deck.length) * 100);
      setEarnedXp((x) => x + completionBonus);
      onFinishGame(completionBonus);
      const ratio = score / deck.length;
      setExpression(ratio >= 0.8 ? 'revelation' : ratio >= 0.5 ? 'laugh' : 'disappointed');
      setReaction(ratio >= 0.5 ? 'joy' : 'idle');
      if (ratio >= 0.7) onTriggerBurst('supreme');
      soundEngine.playArenaEnd(ratio >= 0.7);
      setStage('result');
      return;
    }
    setIndex((i) => i + 1);
    setSelectedIdx(null);
    setExpression((index + 1) % 3 === 0 ? 'eyebrow' : 'serious');
    setReaction('idle');
    onMaybeRandomEvent();
  };

  const verdict = useMemo(() => {
    if (!deck.length) return { title: '', line: '' };
    const pct = Math.round((score / deck.length) * 100);
    if (pct >= 90)
      return {
        title: 'ILUMINAT CU CERTIFICAT DE CARPAȚI!',
        line: 'Haloul meu strălucește orbitor! Ai intuit fiecare pauză dramatică și fiecare metaforă cu apă vie!',
      };
    if (pct >= 70)
      return {
        title: 'DISCIPOL AL REVELAȚIEI COTIDIENE',
        line: 'Foarte bine! Mai ai puțin și începi să explici întârzierea autobuzului prin alinierea stelelor.',
      };
    if (pct >= 45)
      return {
        title: 'CU UN PICIOR ÎN NORI, CU ALTUL LA ROUTER',
        line: 'Ai avut câteva sclipiri cosmice, dar încă te tentează să apeși butonul de restart la Wi-Fi!',
      };
    return {
      title: 'PRAGMATIC NERECUPERABIL',
      line: 'Tragic de logic! Ai nevoie urgentă de un pahar cu apă de izvor și 30 de minute de privit norii!',
    };
  }, [score, deck.length]);

  const handleShare = async () => {
    const pct = Math.round((score / deck.length) * 100);
    const res = await shareTextNativeOrCopy(
      'CĂLINE, CĂLINE! — Cum ar răspunde Călin?',
      `Am obținut ${score}/${deck.length} (${pct}%) la „Cum ar răspunde Călin?” în CĂLINE, CĂLINE! Verdict: ${verdict.title} ✨`
    );
    if (res === 'copied') onShowToast('Rezultatul a fost copiat în clipboard!');
    else if (res === 'shared') onShowToast('Distribuit cu succes!');
  };

  if (stage === 'setup') {
    return (
      <section className="mx-auto max-w-4xl px-3 pb-12 pt-4 sm:px-6">
        <button
          onClick={() => {
            soundEngine.playClick();
            onNavigate('hub');
          }}
          className="mb-4 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#140529] bg-[#2a1258] px-3.5 py-2 text-xs font-black text-amber-200 shadow-[0_3px_0_#140529] transition hover:-translate-y-0.5"
        >
          <ArrowLeft className="h-4 w-4" /> Înapoi la moduri
        </button>

        <div className="cartoon-panel-gold p-6 text-center sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-amber-400 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#1f0a00]">
            <Flame className="h-4 w-4" /> MOD PRINCIPAL • 42 ÎNTREBĂRI UNICE
          </div>

          <h1 className="title-gold-3d title-gold-stroke mt-3 text-3xl sm:text-5xl">
            CUM AR RĂSPUNDE CĂLIN?
          </h1>

          <div className="my-5 flex justify-center">
            <CalinCharacter
              expression="eyebrow"
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="md"
              speech="Primești o întrebare banală. Trei răspunsuri sunt normale. Unul are halou!"
            />
          </div>

          <p className="mx-auto max-w-xl text-sm font-bold text-purple-100/90 sm:text-base">
            Alege varianta care surprinde cel mai bine stilul retoric solemn, filosofic și absurd al
            personajului nostru satiric!
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { size: 10, label: 'RUNDĂ RAPIDĂ', sub: '10 întrebări aleatorii', cls: 'btn-game-gold' },
              { size: 20, label: 'SESIUNE MISTICĂ', sub: '20 întrebări aleatorii', cls: 'btn-game-purple' },
              { size: 42, label: 'MARATON COMPLET', sub: 'Toate 42 de întrebări!', cls: 'btn-game-cyan' },
            ].map((opt) => (
              <button
                key={opt.size}
                onClick={() => startRound(opt.size)}
                className={`btn-game ${opt.cls} flex-col gap-0.5 px-4 py-4`}
              >
                <span className="text-base font-black">{opt.label}</span>
                <span className="text-[11px] font-extrabold opacity-85">{opt.sub}</span>
              </button>
            ))}
          </div>

          <p className="mt-5 text-[11px] font-bold text-purple-200/70">
            Parodie fictivă satirică. Răspunsurile nu reprezintă citate reale ale persoanei publice.
          </p>
        </div>
      </section>
    );
  }

  if (stage === 'result') {
    const pct = Math.round((score / deck.length) * 100);
    return (
      <section className="mx-auto max-w-3xl px-3 pb-12 pt-4 sm:px-6">
        <div className="animate-pop-in cartoon-panel-gold p-6 text-center sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-amber-400 px-4 py-1 text-xs font-black uppercase text-[#1f0a00]">
            <Sparkles className="h-4 w-4" /> FINAL DE EMISIUNE!
          </div>

          <div className="mt-4 flex justify-center">
            <CalinCharacter
              expression={expression}
              reaction={reaction}
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="md"
              speech={verdict.line}
              haloBurst={pct >= 70}
            />
          </div>

          <h2 className="title-gold-3d mt-4 text-2xl sm:text-4xl">{verdict.title}</h2>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border-2 border-amber-300/50 bg-[#14062e] p-3">
              <div className="text-[11px] font-black uppercase text-purple-200/80">Scor</div>
              <div className="font-display text-2xl font-black text-amber-300 sm:text-3xl">
                {score}/{deck.length}
              </div>
              <div className="text-xs font-bold text-amber-200/80">{pct}%</div>
            </div>
            <div className="rounded-2xl border-2 border-cyan-300/50 bg-[#14062e] p-3">
              <div className="text-[11px] font-black uppercase text-purple-200/80">Streak Maxim</div>
              <div className="font-display text-2xl font-black text-cyan-300 sm:text-3xl">
                {bestRoundStreak}🔥
              </div>
              <div className="text-xs font-bold text-cyan-200/80">la rând</div>
            </div>
            <div className="rounded-2xl border-2 border-emerald-300/50 bg-[#14062e] p-3">
              <div className="text-[11px] font-black uppercase text-purple-200/80">XP Câștigat</div>
              <div className="font-display text-2xl font-black text-emerald-300 sm:text-3xl">
                +{earnedXp}
              </div>
              <div className="text-xs font-bold text-emerald-200/80">cu bonus</div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => startRound(roundSize)}
              className="btn-game btn-game-gold btn-shimmer flex-1 py-3.5 text-base"
            >
              <RotateCcw className="h-5 w-5" /> JOACĂ DIN NOU
            </button>
            <button
              onClick={handleShare}
              className="btn-game btn-game-cyan flex-1 py-3.5 text-base"
            >
              <Share2 className="h-5 w-5" /> DISTRIBUIE SCORUL
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                onNavigate('hub');
              }}
              className="btn-game btn-game-royal py-3.5 px-5 text-sm"
            >
              ALTE MODURI
            </button>
          </div>
        </div>
      </section>
    );
  }

  const isAnswered = selectedIdx !== null;
  const isCorrect = isAnswered && selectedIdx === current.correctShuffledIndex;
  const progressPct = ((index + (isAnswered ? 1 : 0)) / deck.length) * 100;

  return (
    <section className="mx-auto max-w-5xl px-3 pb-12 pt-3 sm:px-6">
      {/* Top Progress & Streak Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => {
            soundEngine.playClick();
            setStage('setup');
          }}
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-[#2a1258] px-3 py-1.5 text-xs font-black text-amber-200 shadow-[0_3px_0_#140529]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Ieși
        </button>

        <div className="flex flex-1 items-center gap-2 max-w-md">
          <span className="text-xs font-black text-amber-200">
            {index + 1}/{deck.length}
          </span>
          <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-[#140529] bg-[#1a0a3b]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-cyan-300 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border-2 border-[#140529] bg-emerald-500/25 px-3 py-1 text-xs font-black text-emerald-200">
            ✓ {score}
          </span>
          {streak > 0 && (
            <span className="animate-bounce rounded-xl border-2 border-[#140529] bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-xs font-black text-[#1f0a00]">
              🔥 x{streak}
            </span>
          )}
        </div>
      </div>

      {/* Main Split Stage: Character + Question Panel */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left: Reactive Cartoon Character */}
        <div className="relative flex flex-col items-center lg:col-span-4 lg:sticky lg:top-24">
          {floatingXp && (
            <div
              key={floatingXp.id}
              className={`animate-float-score pointer-events-none absolute -top-2 z-30 rounded-full border-2 border-[#140529] px-3.5 py-1 text-sm font-black shadow-lg ${
                floatingXp.good
                  ? 'bg-amber-300 text-[#1f0a00]'
                  : 'bg-sky-300 text-[#041d29]'
              }`}
            >
              {floatingXp.label}
            </div>
          )}

          <CalinCharacter
            expression={expression}
            reaction={reaction}
            costume={progress.equippedCostume}
            rankLevel={rank.level}
            size="md"
            haloBurst={haloBurst}
            showExpressionTag
            speech={
              isAnswered
                ? isCorrect
                  ? current.item.correctReaction
                  : current.item.wrongReaction
                : undefined
            }
            speechTitle={
              isAnswered
                ? isCorrect
                  ? '✨ REVELAȚIE CORECTĂ!'
                  : '⛈️ RĂSPUNS PREA LUMESC!'
                : undefined
            }
          />
        </div>

        {/* Right: Question & 4 Chunky Answer Buttons */}
        <div className="cartoon-panel p-5 sm:p-6 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <span className="rounded-full border-2 border-[#140529] bg-amber-400/20 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
              {current.item.category}
            </span>
            <span className="text-xs font-extrabold text-purple-200/75">
              +{35 + Math.min(streak, 6) * 10} XP potențial
            </span>
          </div>

          <h2 className="font-display text-xl font-black leading-snug text-white drop-shadow-[0_2px_0_#140529] sm:text-2xl md:text-[1.7rem]">
            „{current.item.question}”
          </h2>

          <div className="mt-5 space-y-3">
            {current.shuffledOptions.map((opt, idx) => {
              const isChosen = selectedIdx === idx;
              const isRight = idx === current.correctShuffledIndex;

              let style =
                'border-[#140529] bg-gradient-to-r from-[#34166d] to-[#231559] text-white hover:border-amber-300 hover:brightness-115 shadow-[0_5px_0_#140529]';
              if (isAnswered) {
                if (isRight) {
                  style =
                    'border-amber-300 bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-[0_0_0_2px_#140529,0_0_26px_rgba(255,212,59,0.5)] scale-[1.01]';
                } else if (isChosen && !isRight) {
                  style =
                    'border-rose-400 bg-gradient-to-r from-rose-700 to-red-900 text-rose-50 shadow-[0_3px_0_#140529]';
                } else {
                  style =
                    'border-[#140529]/70 bg-[#1a0d3b]/60 text-purple-200/50 opacity-65';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isAnswered}
                  onClick={() => handleSelect(idx)}
                  className={`flex w-full items-start gap-3 rounded-2xl border-[3px] p-3.5 text-left transition-all duration-150 sm:p-4 ${
                    !isAnswered ? 'cursor-pointer active:translate-y-1' : 'cursor-default'
                  } ${style}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#140529] font-display text-sm font-black ${
                      isAnswered && isRight
                        ? 'bg-amber-300 text-[#1f0a00]'
                        : isAnswered && isChosen && !isRight
                          ? 'bg-rose-300 text-[#4c0519]'
                          : 'bg-amber-400 text-[#1f0a00]'
                    }`}
                  >
                    {LETTERS[idx]}
                  </span>
                  <span className="flex-1 text-sm font-extrabold leading-snug sm:text-base">
                    {opt}
                  </span>
                  {isAnswered && isRight && (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-amber-300" />
                  )}
                  {isAnswered && isChosen && !isRight && (
                    <XCircle className="h-6 w-6 shrink-0 text-rose-200" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="animate-pop-in mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-amber-300/55 bg-[#150733]/90 p-4 sm:flex-row">
              <div className="text-center sm:text-left">
                <div
                  className={`text-xs font-black uppercase tracking-wider ${
                    isCorrect ? 'text-amber-300' : 'text-rose-300'
                  }`}
                >
                  {isCorrect
                    ? '🌟 Haloul a aprobat în unanimitate!'
                    : '⛈️ Răspuns greșit! Tunet de dezaprobare!'}
                </div>
                <p className="mt-0.5 text-xs font-bold text-purple-100/90 sm:text-sm">
                  {isCorrect ? current.item.correctReaction : current.item.wrongReaction}
                </p>
              </div>
              <button
                onClick={handleNext}
                className="btn-game btn-game-gold shrink-0 px-6 py-3 text-sm sm:text-base"
              >
                {index + 1 >= deck.length ? 'VEZI VERDICTUL' : 'URMĂTOAREA'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
