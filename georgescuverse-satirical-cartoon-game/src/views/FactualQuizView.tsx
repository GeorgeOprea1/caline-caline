import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookCheck,
  CheckCircle2,
  ExternalLink,
  Info,
  RotateCcw,
  Scale,
  Share2,
  XCircle,
} from 'lucide-react';
import {
  BurstKind,
  CharacterReaction,
  ExpressionId,
  FactClassification,
  FactualQuestion,
  GameRoute,
  PlayerProgress,
} from '../types/game';
import { FACTUAL_QUIZ_QUESTIONS } from '../data/factualQuizData';
import { getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { soundEngine } from '../utils/soundEngine';
import { shareTextNativeOrCopy, shuffleArray } from '../utils/storage';

interface FactualQuizViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onRecordFactualAnswer: (correct: boolean, xp: number, streak: number, expression: ExpressionId) => void;
  onFinishGame: (bonusXp: number) => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onShowToast: (msg: string) => void;
}

type TopicFilter = 'Toate' | FactualQuestion['topic'];

const TOPICS: TopicFilter[] = [
  'Toate',
  'Biografie & Carieră',
  'Alegeri 2024–2025',
  'Program & Cărți',
  'Controverse & Dosare',
];

const CLASSIFICATION_STYLES: Record<FactClassification, string> = {
  'Fapt verificat': 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200',
  'Document oficial': 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200',
  'Acuzație / Dosar în curs': 'border-amber-400/70 bg-amber-500/20 text-amber-200',
  'Dezbatere publică': 'border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-200',
};

const LETTERS = ['A', 'B', 'C', 'D'];

interface PreparedFact {
  item: FactualQuestion;
  options: string[];
  correctIdx: number;
}

export const FactualQuizView: React.FC<FactualQuizViewProps> = ({
  progress,
  onNavigate,
  onRecordFactualAnswer,
  onFinishGame,
  onTriggerBurst,
  onShowToast,
}) => {
  const [stage, setStage] = useState<'setup' | 'play' | 'result'>('setup');
  const [topic, setTopic] = useState<TopicFilter>('Toate');
  const [deck, setDeck] = useState<PreparedFact[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [expression, setExpression] = useState<ExpressionId>('serious');
  const [reaction, setReaction] = useState<CharacterReaction>('idle');

  const rank = getRankForXp(progress.xp);

  const filteredPool = useMemo(() => {
    return topic === 'Toate'
      ? FACTUAL_QUIZ_QUESTIONS
      : FACTUAL_QUIZ_QUESTIONS.filter((q) => q.topic === topic);
  }, [topic]);

  const startQuiz = (limit?: number) => {
    soundEngine.playClick();
    const base = shuffleArray(filteredPool);
    const chosen = limit ? base.slice(0, Math.min(limit, base.length)) : base;
    const prepared: PreparedFact[] = chosen.map((item) => {
      const tagged = item.options.map((text, idx) => ({
        text,
        ok: idx === item.correctIndex,
      }));
      const mixed = shuffleArray(tagged);
      return {
        item,
        options: mixed.map((m) => m.text),
        correctIdx: mixed.findIndex((m) => m.ok),
      };
    });
    setDeck(prepared);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setEarnedXp(0);
    setExpression('serious');
    setReaction('idle');
    setStage('play');
  };

  const current = deck[index];

  const handleChoose = (optIdx: number) => {
    if (!current || selected !== null) return;
    setSelected(optIdx);
    const ok = optIdx === current.correctIdx;
    if (ok) {
      const nextStreak = streak + 1;
      const gain = 40 + Math.min(nextStreak - 1, 5) * 8;
      setScore((s) => s + 1);
      setStreak(nextStreak);
      setEarnedXp((x) => x + gain);
      setExpression(nextStreak >= 3 ? 'smile' : 'eyebrow');
      setReaction('joy');
      soundEngine.playCorrect(nextStreak);
      onTriggerBurst('cyan');
      onRecordFactualAnswer(true, gain, nextStreak, nextStreak >= 3 ? 'smile' : 'eyebrow');
    } else {
      setStreak(0);
      setEarnedXp((x) => x + 8);
      setExpression('disappointed');
      setReaction('shake');
      soundEngine.playPop(240);
      onRecordFactualAnswer(false, 8, 0, 'disappointed');
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (index + 1 >= deck.length) {
      const bonus = Math.round((score / deck.length) * 120);
      setEarnedXp((x) => x + bonus);
      onFinishGame(bonus);
      const ratio = score / deck.length;
      setExpression(ratio >= 0.75 ? 'laugh' : 'serious');
      if (ratio >= 0.75) onTriggerBurst('gold');
      soundEngine.playArenaEnd(ratio >= 0.75);
      setStage('result');
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setExpression('serious');
    setReaction('idle');
  };

  const handleShare = async () => {
    const pct = Math.round((score / deck.length) * 100);
    const res = await shareTextNativeOrCopy(
      'CĂLINE, CĂLINE! — Quiz Factic',
      `Am răspuns corect la ${score}/${deck.length} (${pct}%) întrebări verificate din surse publice în „Cât de mult știi despre Călin?” (CĂLINE, CĂLINE!)!`
    );
    if (res === 'copied') onShowToast('Rezultatul a fost copiat!');
    else if (res === 'shared') onShowToast('Distribuit!');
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

        <div className="cartoon-panel-cyan p-6 text-center sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-cyan-300 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-[#041d29]">
            <BookCheck className="h-4 w-4" /> QUIZ FACTIC • 32 ÎNTREBĂRI DOCUMENTATE
          </div>

          <h1 className="title-gold-3d title-gold-stroke mt-3 text-3xl sm:text-5xl">
            CÂT DE MULT ȘTII DESPRE CĂLIN?
          </h1>

          <div className="my-4 flex justify-center">
            <CalinCharacter
              expression="serious"
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="sm"
              speech="Aici nu merg metaforele — verificăm datele oficiale și sursele publice!"
            />
          </div>

          <div className="mx-auto max-w-2xl rounded-2xl border border-cyan-300/40 bg-[#0d1c3d]/80 p-3.5 text-left text-xs font-bold leading-relaxed text-cyan-100">
            <div className="mb-1 flex items-center gap-1.5 font-black uppercase tracking-wider text-cyan-300">
              <Scale className="h-4 w-4" /> Metodologie echilibrată & atribuire de surse
            </div>
            Fiecare întrebare include sursa publică (ex. BEC, CCR, CEDO, AEP, CV oficial UPIT, Digi24,
            Euronews România, RFI România, România Liberă, OHCHR ONU) și etichetează clar diferența
            dintre <strong>fapt verificat</strong>, <strong>document oficial</strong>,{' '}
            <strong>acuzație / dosar în curs</strong> (cu respectarea prezumției de nevinovăție) și{' '}
            <strong>dezbatere publică</strong>. Nu sunt atribuite citate fictive.
          </div>

          {/* Topic Filter Pills */}
          <div className="mt-5">
            <div className="mb-2 text-xs font-black uppercase tracking-wider text-amber-200">
              Alege categoria:
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {TOPICS.map((t) => {
                const count =
                  t === 'Toate'
                    ? FACTUAL_QUIZ_QUESTIONS.length
                    : FACTUAL_QUIZ_QUESTIONS.filter((q) => q.topic === t).length;
                const active = topic === t;
                return (
                  <button
                    key={t}
                    onClick={() => {
                      soundEngine.playClick();
                      setTopic(t);
                    }}
                    className={`rounded-xl border-2 border-[#140529] px-3 py-1.5 text-xs font-black transition ${
                      active
                        ? 'bg-cyan-300 text-[#041d29] shadow-[0_3px_0_#140529] scale-105'
                        : 'bg-[#1a1848] text-cyan-100 hover:bg-[#252465]'
                    }`}
                  >
                    {t} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {filteredPool.length > 10 && (
              <button
                onClick={() => startQuiz(10)}
                className="btn-game btn-game-cyan px-7 py-3.5 text-base"
              >
                QUIZ RAPID (10 ÎNTREBĂRI)
              </button>
            )}
            <button
              onClick={() => startQuiz()}
              className="btn-game btn-game-gold px-7 py-3.5 text-base"
            >
              TOATE DIN CATEGORIE ({filteredPool.length} ÎNTREBĂRI)
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (stage === 'result') {
    const pct = Math.round((score / deck.length) * 100);
    return (
      <section className="mx-auto max-w-3xl px-3 pb-12 pt-4 sm:px-6">
        <div className="animate-pop-in cartoon-panel-cyan p-6 text-center sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-cyan-300 px-4 py-1 text-xs font-black uppercase text-[#041d29]">
            <BookCheck className="h-4 w-4" /> RAPORT FACTIC FINAL
          </div>

          <div className="mt-4 flex justify-center">
            <CalinCharacter
              expression={expression}
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="sm"
              speech={
                pct >= 80
                  ? 'Ești extrem de bine informat din surse publice! Respect academic.'
                  : pct >= 50
                    ? 'Cunoștințe solide! Ai urmărit principalele momente și decizii oficiale.'
                    : 'Merită să mai parcurgi o rundă — fiecare explicație citează sursa exactă!'
              }
            />
          </div>

          <h2 className="title-gold-3d mt-4 text-3xl sm:text-4xl">
            {score} / {deck.length} corecte ({pct}%)
          </h2>
          <p className="mt-1 text-sm font-bold text-cyan-200">
            Ai câștigat +{earnedXp} XP pentru documentare temeinică!
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => startQuiz(deck.length)}
              className="btn-game btn-game-cyan flex-1 py-3.5 text-base"
            >
              <RotateCcw className="h-5 w-5" /> REIA QUIZ-UL
            </button>
            <button onClick={handleShare} className="btn-game btn-game-gold flex-1 py-3.5 text-base">
              <Share2 className="h-5 w-5" /> DISTRIBUIE
            </button>
            <button
              onClick={() => setStage('setup')}
              className="btn-game btn-game-royal px-5 py-3.5 text-sm"
            >
              CATEGORII
            </button>
          </div>
        </div>
      </section>
    );
  }

  const answered = selected !== null;
  const isOk = answered && selected === current.correctIdx;

  return (
    <section className="mx-auto max-w-5xl px-3 pb-12 pt-3 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          onClick={() => {
            soundEngine.playClick();
            setStage('setup');
          }}
          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-[#1e1e52] px-3 py-1.5 text-xs font-black text-cyan-200 shadow-[0_3px_0_#140529]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Categorii
        </button>

        <div className="flex flex-1 max-w-md items-center gap-2">
          <span className="text-xs font-black text-cyan-200">
            {index + 1}/{deck.length}
          </span>
          <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-[#140529] bg-[#101438]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-amber-300 transition-all duration-300"
              style={{ width: `${((index + (answered ? 1 : 0)) / deck.length) * 100}%` }}
            />
          </div>
        </div>

        <span className="rounded-xl border-2 border-[#140529] bg-emerald-500/25 px-3 py-1 text-xs font-black text-emerald-200">
          ✓ {score}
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
            showExpressionTag
            speech={
              answered
                ? isOk
                  ? 'Corect! Date verificate din surse publice.'
                  : 'Nu chiar — citește explicația și sursa oficială din dreapta!'
                : undefined
            }
          />
        </div>

        <div className="cartoon-panel-cyan p-5 sm:p-6 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-cyan-300/60 bg-cyan-400/15 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-cyan-200">
              {current.item.topic}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                CLASSIFICATION_STYLES[current.item.classification]
              }`}
            >
              {current.item.classification}
            </span>
          </div>

          <h2 className="font-display text-lg font-black leading-snug text-white sm:text-2xl">
            {current.item.question}
          </h2>

          <div className="mt-5 space-y-2.5">
            {current.options.map((opt, idx) => {
              const isChosen = selected === idx;
              const isRight = idx === current.correctIdx;

              let cls =
                'border-[#140529] bg-gradient-to-r from-[#19285c] to-[#1a184b] text-white hover:border-cyan-300 shadow-[0_4px_0_#140529]';
              if (answered) {
                if (isRight) {
                  cls =
                    'border-emerald-300 bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]';
                } else if (isChosen) {
                  cls = 'border-rose-400 bg-gradient-to-r from-rose-700 to-red-900 text-rose-50';
                } else {
                  cls = 'border-[#140529]/60 bg-[#101435]/60 text-slate-300/50 opacity-65';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={answered}
                  onClick={() => handleChoose(idx)}
                  className={`flex w-full items-start gap-3 rounded-2xl border-[3px] p-3.5 text-left transition ${
                    !answered ? 'cursor-pointer active:translate-y-1' : 'cursor-default'
                  } ${cls}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#140529] bg-cyan-300 font-display text-xs font-black text-[#041d29]">
                    {LETTERS[idx]}
                  </span>
                  <span className="flex-1 text-sm font-extrabold leading-snug sm:text-base">
                    {opt}
                  </span>
                  {answered && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-200" />}
                  {answered && isChosen && !isRight && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-200" />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="animate-pop-in mt-5 rounded-2xl border-2 border-cyan-300/60 bg-[#0b1738]/95 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider ${
                    isOk ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  <Info className="h-4 w-4" />
                  {isOk ? 'Răspuns corect! (+XP)' : 'Explicație documentată'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-cyan-400/15 px-2 py-0.5 text-[10px] font-black text-cyan-200">
                  <ExternalLink className="h-3 w-3" /> Sursă: {current.item.source}
                </span>
              </div>
              <p className="mt-2 text-xs font-bold leading-relaxed text-slate-100 sm:text-sm">
                {current.item.explanation}
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleNext}
                  className="btn-game btn-game-cyan px-6 py-2.5 text-sm"
                >
                  {index + 1 >= deck.length ? 'VEZI SCORUL FINAL' : 'URMĂTOAREA ÎNTREBARE'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
