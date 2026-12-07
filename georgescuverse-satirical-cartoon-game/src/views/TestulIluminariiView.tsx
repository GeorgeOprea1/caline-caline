import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  RotateCcw,
  Share2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  BurstKind,
  CharacterReaction,
  EnlightenmentOption,
  EnlightenmentQuestion,
  ExpressionId,
  GameRoute,
  PlayerProgress,
} from '../types/game';
import { TESTUL_ILUMINARII_QUESTIONS } from '../data/testulIluminariiData';
import { getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { soundEngine } from '../utils/soundEngine';
import { shareTextNativeOrCopy, shuffleArray } from '../utils/storage';

interface TestulIluminariiViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onAddProgress: (xp: number, energy: number, expression: ExpressionId, isMaxMystic: boolean) => void;
  onCompleteEnlightenment: (bonusXp: number) => void;
  onMaybeRandomEvent: () => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onShowToast: (msg: string) => void;
}

interface PreparedDilemma {
  item: EnlightenmentQuestion;
  options: EnlightenmentOption[];
}

function buildEscalatingDeck(mode: 'standard' | 'full'): PreparedDilemma[] {
  const t1 = shuffleArray(TESTUL_ILUMINARII_QUESTIONS.filter((q) => q.tier === 1));
  const t2 = shuffleArray(TESTUL_ILUMINARII_QUESTIONS.filter((q) => q.tier === 2));
  const t3 = shuffleArray(TESTUL_ILUMINARII_QUESTIONS.filter((q) => q.tier === 3));
  const list =
    mode === 'full'
      ? [...t1, ...t2, ...t3]
      : [...t1.slice(0, 3), ...t2.slice(0, 3), ...t3.slice(0, 3)];
  return list.map((item) => ({
    item,
    options: shuffleArray(item.options),
  }));
}

export const TestulIluminariiView: React.FC<TestulIluminariiViewProps> = ({
  progress,
  onNavigate,
  onAddProgress,
  onCompleteEnlightenment,
  onMaybeRandomEvent,
  onTriggerBurst,
  onShowToast,
}) => {
  const [stage, setStage] = useState<'setup' | 'play' | 'result'>('setup');
  const [deckMode, setDeckMode] = useState<'standard' | 'full'>('standard');
  const [deck, setDeck] = useState<PreparedDilemma[]>([]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<EnlightenmentOption | null>(null);
  const [totalMystic, setTotalMystic] = useState(0);
  const [maxPicks, setMaxPicks] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [expression, setExpression] = useState<ExpressionId>('heavens');
  const [reaction, setReaction] = useState<CharacterReaction>('idle');

  const rank = getRankForXp(progress.xp);
  const current = deck[index];

  const startTest = (mode: 'standard' | 'full') => {
    soundEngine.playSpeechReveal();
    setDeckMode(mode);
    setDeck(buildEscalatingDeck(mode));
    setIndex(0);
    setChosen(null);
    setTotalMystic(0);
    setMaxPicks(0);
    setEarnedXp(0);
    setExpression('heavens');
    setReaction('idle');
    setStage('play');
  };

  const handlePick = (opt: EnlightenmentOption) => {
    if (chosen) return;
    setChosen(opt);
    setTotalMystic((t) => t + opt.mysticismScore);

    const isPeak = opt.mysticismScore === 100;
    const gainXp = isPeak ? 45 : opt.mysticismScore >= 70 ? 25 : 10;
    const gainEnergy = Math.round(opt.mysticismScore * 1.4);
    setEarnedXp((x) => x + gainXp);

    let nextExp: ExpressionId = 'disappointed';
    if (isPeak) {
      setMaxPicks((m) => m + 1);
      nextExp = current.item.tier === 3 ? 'revelation' : 'laugh';
      setReaction('joy');
      soundEngine.playCorrect(current.item.tier + 1);
      onTriggerBurst(current.item.tier === 3 ? 'supreme' : 'gold');
    } else if (opt.mysticismScore >= 65) {
      nextExp = 'smile';
      setReaction('idle');
      soundEngine.playPop(720);
    } else if (opt.mysticismScore >= 25) {
      nextExp = 'eyebrow';
      setReaction('shake');
      soundEngine.playPop(340);
    } else {
      nextExp = 'offended';
      setReaction('shake');
      soundEngine.playWrong();
      onTriggerBurst('thunder');
    }
    setExpression(nextExp);
    onAddProgress(gainXp, gainEnergy, nextExp, isPeak);
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (index + 1 >= deck.length) {
      const avg = Math.round(totalMystic / deck.length);
      const bonus = Math.round(avg * 1.2);
      setEarnedXp((x) => x + bonus);
      onCompleteEnlightenment(bonus);
      setExpression(avg >= 85 ? 'revelation' : avg >= 60 ? 'smile' : 'eyes-closed');
      if (avg >= 75) onTriggerBurst('supreme');
      soundEngine.playLevelUp();
      setStage('result');
      return;
    }
    setIndex((i) => i + 1);
    setChosen(null);
    setExpression(deck[index + 1].item.tier === 3 ? 'heavens' : 'eyebrow');
    setReaction('idle');
    onMaybeRandomEvent();
  };

  const avgMysticism = useMemo(() => {
    const answeredCount = index + (chosen ? 1 : 0);
    if (answeredCount === 0) return 0;
    return Math.round(totalMystic / answeredCount);
  }, [totalMystic, index, chosen]);

  const certificate = useMemo(() => {
    if (!deck.length) return { title: '', rankBadge: '', quote: '' };
    const finalAvg = Math.round(totalMystic / deck.length);
    if (finalAvg >= 92) {
      return {
        title: 'PROFETUL SUPREM AL SCĂRII DE BLOC',
        rankBadge: `${finalAvg + 8}% ILUMINARE (DEPĂȘEȘTE LIMITA ADMISĂ!)`,
        quote:
          'Până și un plasture dezlipit sau o mufă USB inversă devine, prin ochii tăi, o simfonie cosmică!',
      };
    }
    if (finalAvg >= 72) {
      return {
        title: 'MAESTRU ÎN METAFIZICĂ COTIDIANĂ',
        rankBadge: `${finalAvg}% ILUMINARE CARPATICĂ`,
        quote:
          'Haloul tău funcționează impecabil! Mai ai un singur borcan de zacuscă până la levitație.',
      };
    }
    if (finalAvg >= 45) {
      return {
        title: 'UCENIC EZITANT AL NORILOR',
        rankBadge: `${finalAvg}% ILUMINARE PARȚIALĂ`,
        quote:
          'Oscilezi periculos între poezia Carpaților și manualul de instrucțiuni al mașinii de spălat!',
      };
    }
    return {
      title: 'CETĂȚEAN PERICULOS DE RAȚIONAL',
      rankBadge: `${finalAvg}% ILUMINARE (CRIZĂ DE HALOU)`,
      quote:
        'Alerte roșii în studio! Folosești fizică, bun-simț și șurubelnițe în loc de parabole cosmice!',
    };
  }, [totalMystic, deck.length]);

  const handleShare = async () => {
    const res = await shareTextNativeOrCopy(
      'Certificat de Iluminare — CĂLINE, CĂLINE!',
      `Am absolvit „Testul Iluminării” din CĂLINE, CĂLINE!\nTitlu obținut: ${certificate.title}\nNivel: ${certificate.rankBadge}\n„${certificate.quote}”`
    );
    if (res === 'copied') onShowToast('Certificatul a fost copiat!');
    else if (res === 'shared') onShowToast('Certificatul a fost distribuit!');
  };

  if (stage === 'setup') {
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
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-fuchsia-400 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#1f042e]">
            <Wand2 className="h-4 w-4" /> MINI-JOC FILOSOFIC • 3 NIVELURI DE ABSURD
          </div>
          <h1 className="title-gold-3d title-gold-stroke mt-3 text-3xl sm:text-5xl">
            TESTUL ILUMINĂRII
          </h1>

          <div className="my-5 flex justify-center">
            <CalinCharacter
              expression="heavens"
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="md"
              speech="Ai pierdut cheia? E o simplă neatenție sau un mesaj cifrat din galaxia Carpaților?"
            />
          </div>

          <p className="mx-auto max-w-xl text-sm font-bold text-purple-100/90 sm:text-base">
            Situațiile devin din ce în ce mai absurde! Alege{' '}
            <span className="text-amber-300">cea mai ridicolă și grandioasă interpretare mistică</span>{' '}
            pentru a umple Barometrul de Iluminare la 100%!
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => startTest('standard')}
              className="btn-game btn-game-purple px-7 py-4 text-base"
            >
              INIȚIERE (9 DILEME • 3 PER NIVEL)
            </button>
            <button
              onClick={() => startTest('full')}
              className="btn-game btn-game-gold px-7 py-4 text-base"
            >
              TRANSCENDENȚĂ COMPLETĂ (18 DILEME)
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (stage === 'result') {
    return (
      <section className="mx-auto max-w-3xl px-3 pb-12 pt-4 sm:px-6">
        <div className="animate-pop-in relative overflow-hidden rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-[#3c1275] via-[#1c0944] to-[#120d36] p-6 text-center shadow-[0_0_0_4px_#140529,0_0_55px_rgba(255,212,59,0.45)] sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#140529] bg-gradient-to-r from-amber-300 to-yellow-400 px-4 py-1 text-xs font-black uppercase tracking-widest text-[#1f0a00]">
            <Award className="h-4 w-4" /> CERTIFICAT DE ILUMINARE SATIRICĂ
          </div>

          <div className="font-epic mt-3 text-xs font-bold uppercase tracking-[0.24em] text-cyan-300">
            SE ACORDĂ SOLEMN JUCĂTORULUI: {progress.playerName}
          </div>

          <div className="my-4 flex justify-center">
            <CalinCharacter
              expression={expression}
              reaction={avgMysticism >= 85 ? 'levitate' : 'idle'}
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="sm"
              haloBurst={avgMysticism >= 80}
            />
          </div>

          <h2 className="title-gold-3d mt-2 text-2xl sm:text-4xl">{certificate.title}</h2>
          <div className="mt-2 inline-block rounded-xl border-2 border-cyan-300/60 bg-cyan-400/15 px-4 py-1 text-xs font-black uppercase tracking-wider text-cyan-200">
            ✨ {certificate.rankBadge}
          </div>

          <p className="mx-auto mt-3 max-w-lg text-sm font-extrabold italic text-amber-100">
            „{certificate.quote}”
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 max-w-sm mx-auto">
            <div className="rounded-xl border-2 border-amber-300/40 bg-[#12062a] p-2.5">
              <div className="text-[10px] font-black uppercase text-purple-200">Alegeri 100% Mistice</div>
              <div className="font-display text-2xl font-black text-amber-300">
                {maxPicks}/{deck.length}
              </div>
            </div>
            <div className="rounded-xl border-2 border-emerald-300/40 bg-[#12062a] p-2.5">
              <div className="text-[10px] font-black uppercase text-purple-200">XP Total Primit</div>
              <div className="font-display text-2xl font-black text-emerald-300">+{earnedXp}</div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => startTest(deckMode)}
              className="btn-game btn-game-gold flex-1 py-3.5 text-sm sm:text-base"
            >
              <RotateCcw className="h-4 w-4" /> REIA TESTUL
            </button>
            <button onClick={handleShare} className="btn-game btn-game-cyan flex-1 py-3.5 text-sm sm:text-base">
              <Share2 className="h-4 w-4" /> DISTRIBUIE CERTIFICATUL
            </button>
            <button
              onClick={() => onNavigate('hub')}
              className="btn-game btn-game-royal px-5 py-3.5 text-sm"
            >
              MODURI
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-3 pb-12 pt-3 sm:px-6">
      {/* Top Barometer */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setStage('setup')}
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-[#2a1258] px-3 py-1.5 text-xs font-black text-amber-200 shadow-[0_3px_0_#140529]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Ieși
        </button>

        <div className="flex flex-1 max-w-md flex-col">
          <div className="flex justify-between text-[11px] font-black uppercase">
            <span className="text-fuchsia-300">✨ Barometru de Iluminare</span>
            <span className="text-amber-300">{avgMysticism}%</span>
          </div>
          <div className="mt-1 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#140529] bg-[#160836]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-amber-300 to-cyan-300 transition-all duration-500"
              style={{ width: `${Math.max(4, avgMysticism)}%` }}
            />
          </div>
        </div>

        <span className="rounded-xl border-2 border-[#140529] bg-fuchsia-500/25 px-3 py-1 text-xs font-black text-fuchsia-200">
          Dilema {index + 1}/{deck.length}
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col items-center lg:col-span-4 lg:sticky lg:top-24">
          <CalinCharacter
            expression={expression}
            reaction={reaction}
            costume={progress.equippedCostume}
            rankLevel={rank.level}
            size="md"
            haloBurst={chosen?.mysticismScore === 100}
            speech={chosen ? chosen.comment : undefined}
            speechTitle={
              chosen ? `Misticism: ${chosen.mysticismScore}%` : undefined
            }
          />
        </div>

        <div className="cartoon-panel p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full border-2 border-[#140529] px-3 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                current.item.tier === 3
                  ? 'bg-gradient-to-r from-amber-300 to-cyan-300 text-[#140529]'
                  : current.item.tier === 2
                    ? 'bg-fuchsia-400 text-[#1f042e]'
                    : 'bg-purple-400 text-[#140529]'
              }`}
            >
              {current.item.tierLabel}
            </span>
            <span className="text-xs font-bold italic text-purple-200/80">
              {current.item.situation}
            </span>
          </div>

          <h2 className="font-display mt-3 text-xl font-black leading-snug text-white sm:text-2xl">
            „{current.item.question}”
          </h2>

          <div className="mt-5 space-y-3">
            {current.options.map((opt, idx) => {
              const isPicked = chosen === opt;
              const isBest = opt.mysticismScore === 100;
              let cls =
                'border-[#140529] bg-gradient-to-r from-[#3a1670] to-[#231257] text-white hover:border-fuchsia-300 shadow-[0_4px_0_#140529]';
              if (chosen) {
                if (isBest) {
                  cls =
                    'border-amber-300 bg-gradient-to-r from-amber-500/35 via-fuchsia-700/80 to-purple-800 text-white shadow-[0_0_24px_rgba(255,212,59,0.5)]';
                } else if (isPicked) {
                  cls = 'border-cyan-300 bg-[#2d1a66] text-white';
                } else {
                  cls = 'border-[#140529]/60 bg-[#170b36]/60 text-purple-200/55 opacity-70';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={!!chosen}
                  onClick={() => handlePick(opt)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border-[3px] p-3.5 text-left transition sm:p-4 ${
                    !chosen ? 'cursor-pointer active:translate-y-1' : 'cursor-default'
                  } ${cls}`}
                >
                  <span className="text-sm font-extrabold leading-snug sm:text-base">{opt.text}</span>
                  {chosen && (
                    <span
                      className={`shrink-0 rounded-full border-2 border-[#140529] px-2.5 py-0.5 text-xs font-black ${
                        isBest
                          ? 'bg-amber-300 text-[#1f0a00]'
                          : opt.mysticismScore >= 65
                            ? 'bg-fuchsia-300 text-[#1f042e]'
                            : 'bg-slate-400 text-slate-900'
                      }`}
                    >
                      {opt.mysticismScore}% ✨
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {chosen && (
            <div className="animate-pop-in mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-fuchsia-300/60 bg-[#18073a]/90 p-4 sm:flex-row">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-300">
                  <Sparkles className="h-4 w-4" />
                  Nivel mistic ales: {chosen.mysticismScore}%
                </div>
                <p className="mt-0.5 text-xs font-bold text-purple-100 sm:text-sm">
                  {chosen.comment}
                </p>
              </div>
              <button
                onClick={handleNext}
                className="btn-game btn-game-gold shrink-0 px-6 py-3 text-sm"
              >
                {index + 1 >= deck.length ? 'OBȚINE CERTIFICATUL' : 'URMĂTOAREA DILEMĂ'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
