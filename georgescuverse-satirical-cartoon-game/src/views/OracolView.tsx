import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Loader2,
  MessageCircleQuestion,
  Send,
  Share2,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  BurstKind,
  ExpressionId,
  GameRoute,
  PlayerProgress,
} from '../types/game';
import { getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { askSatiricalOracle, hasConfiguredAiBackend } from '../utils/speechAndOracleEngine';
import { soundEngine } from '../utils/soundEngine';
import {
  copyTextToClipboard,
  shareTextNativeOrCopy,
  speakRomanian,
  stopRomanianSpeech,
} from '../utils/storage';

interface OracolViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onOracleAsked: (expression: ExpressionId) => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onShowToast: (msg: string) => void;
}

interface OracleEntry {
  id: string;
  question: string;
  reply: string;
  expression: ExpressionId;
  metric: string;
  sourceMode: 'ai-backend' | 'local-engine';
}

const SUGGESTIONS = [
  'De ce m-a lăsat pe seen de ieri?',
  'Ce să mănânc diseară: pizza sau ciorbă?',
  'Cum să scap de oboseala de luni?',
  'De ce nu prind Wi-Fi în balcon?',
  'O să iau examenul de săptămâna viitoare?',
  'Cum să fac mai mulți bani până la vară?',
  'De ce latră câinele vecinului la 6?',
  'Cine ești tu cu adevărat?',
];

const THINKING_LINES = [
  'Marele Vizionar consultă curenții carpatici...',
  'Se calibrează haloul pe frecvența întrebării tale...',
  'O pauză dramatică de mare profunzime...',
  'Izvoarele din Bucegi trimit semnal...',
];

export const OracolView: React.FC<OracolViewProps> = ({
  progress,
  onNavigate,
  onOracleAsked,
  onTriggerBurst,
  onShowToast,
}) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingLine, setThinkingLine] = useState(THINKING_LINES[0]);
  const [currentExp, setCurrentExp] = useState<ExpressionId>('smile');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [history, setHistory] = useState<OracleEntry[]>([
    {
      id: 'welcome',
      question: 'Salut! Cum funcționează Oracolul Satiric?',
      reply:
        'Bine ai pășit în cabina de lumină! *pauză dramatică*\n\nSunt un simulator fictiv satiric — nu persoana reală — creat să transform orice grijă banală din viața ta (cafea rece, Wi-Fi lent, șosete pierdute) într-o reflecție grandioasă și amuzantă. Pune-mi o întrebare mai jos!',
      expression: 'smile',
      metric: 'Calibrare inițială: 100% satiră & umor',
      sourceMode: hasConfiguredAiBackend() ? 'ai-backend' : 'local-engine',
    },
  ]);

  const rank = getRankForXp(progress.xp);
  const latest = history[0];

  useEffect(() => {
    return () => stopRomanianSpeech();
  }, []);

  const submitQuestion = async (raw: string) => {
    const clean = raw.trim();
    if (!clean || loading) return;
    stopRomanianSpeech();
    setSpeakingId(null);
    setQuestion('');
    setLoading(true);
    setThinkingLine(THINKING_LINES[Math.floor(Math.random() * THINKING_LINES.length)]);
    setCurrentExp('eyes-closed');
    soundEngine.playEvent();

    const [res] = await Promise.all([
      askSatiricalOracle(clean),
      new Promise((r) => setTimeout(r, 720)),
    ]);

    const entry: OracleEntry = {
      id: `or-${Date.now()}`,
      question: clean,
      reply: res.text,
      expression: res.expression,
      metric: res.cosmicMetric,
      sourceMode: res.sourceMode,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 12));
    setCurrentExp(res.expression);
    setLoading(false);
    soundEngine.playSpeechReveal();
    onTriggerBurst(res.expression === 'revelation' ? 'supreme' : 'cyan');
    onOracleAsked(res.expression);
  };

  const toggleVoice = (entry: OracleEntry) => {
    if (speakingId === entry.id) {
      stopRomanianSpeech();
      setSpeakingId(null);
      return;
    }
    if (progress.muted) {
      onShowToast('Activează sunetul din bara de sus pentru voce!');
      return;
    }
    const ok = speakRomanian(
      entry.reply,
      progress.muted,
      () => setSpeakingId(entry.id),
      () => setSpeakingId(null)
    );
    if (!ok) onShowToast('Sinteza vocală nu este suportată în acest browser.');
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

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/45 bg-emerald-950/75 px-3 py-1 text-[11px] font-extrabold text-emerald-200">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          {hasConfiguredAiBackend()
            ? 'Mod AI Backend Securizat'
            : 'Simulator Satiric Fictiv • Răspunsuri Dinamice'}
        </span>
      </div>

      <div className="mb-5 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-emerald-400 px-3.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#022c22]">
          <MessageCircleQuestion className="h-3.5 w-3.5" /> CABINA TV DE REVELAȚII
        </div>
        <h1 className="title-gold-3d title-gold-stroke mt-2 text-3xl sm:text-5xl">
          ORACOLUL DIN CARPAȚI
        </h1>
        <p className="mt-1 text-xs font-bold text-purple-200/85 sm:text-sm">
          Întreabă personajul fictiv caricatural orice vrei și primește o revelație solemnă (+15 XP)!
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Dramatic Floating Oracle Booth */}
        <div className="cartoon-panel-gold flex flex-col items-center p-5 text-center lg:col-span-5 lg:sticky lg:top-24">
          <div className="mb-2 text-[10px] font-black uppercase tracking-[0.22em] text-cyan-300">
            ✦ TRANSMISIUNE DIN NORI ✦
          </div>

          <CalinCharacter
            expression={currentExp}
            reaction={loading ? 'levitate' : speakingId ? 'speaking' : 'idle'}
            costume={progress.equippedCostume}
            rankLevel={rank.level}
            size="lg"
            showExpressionTag
            haloBurst={loading || currentExp === 'revelation'}
            speech={loading ? thinkingLine : undefined}
          />

          {latest && !loading && (
            <div className="mt-4 w-full rounded-2xl border-2 border-cyan-300/45 bg-[#12072e]/90 px-3.5 py-2 text-[11px] font-black text-cyan-200">
              📡 {latest.metric}
            </div>
          )}

          <p className="mt-3 text-[10px] font-bold leading-snug text-purple-200/70">
            Disclaimer: Personaj fictiv de satiră politică. Nu pretinde a fi persoana reală Călin
            Georgescu și nu inventează citate reale.
          </p>
        </div>

        {/* Question Console + Revealed Scrolls */}
        <div className="space-y-4 lg:col-span-7">
          {/* Question Form Card */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitQuestion(question);
            }}
            className="cartoon-panel p-4 sm:p-5"
          >
            <label
              htmlFor="oracle-input"
              className="mb-2 block text-xs font-black uppercase tracking-wider text-amber-200"
            >
              Adresează o întrebare către Lumină:
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="oracle-input"
                type="text"
                maxLength={180}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ex: De ce plouă mereu în weekend?"
                className="flex-1 rounded-2xl border-[3px] border-amber-300/60 bg-[#12062a] px-4 py-3 text-sm font-extrabold text-white placeholder-purple-300/45 focus:border-amber-300 focus:outline-none sm:text-base"
              />
              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="btn-game btn-game-gold btn-shimmer shrink-0 px-6 py-3 text-sm sm:text-base"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Send className="h-4 w-4" /> ÎNTREABĂ
                  </>
                )}
              </button>
            </div>

            {/* Quick funny question chips */}
            <div className="mt-3">
              <div className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-purple-200/75">
                Idei rapide:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={loading}
                    onClick={() => void submitQuestion(s)}
                    className="rounded-full border border-amber-300/40 bg-[#24104f] px-3 py-1 text-[11px] font-bold text-amber-100 transition hover:scale-[1.03] hover:border-amber-300 hover:bg-amber-400 hover:text-[#1f0a00] disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Latest Dramatic Revelation Scroll */}
          {loading ? (
            <div className="cartoon-panel-gold flex flex-col items-center justify-center p-10 text-center">
              <Sparkles className="h-10 w-10 animate-spin text-amber-300" />
              <p className="mt-3 text-base font-black text-amber-200">{thinkingLine}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item, i) => (
                <article
                  key={item.id}
                  className={`animate-pop-in rounded-3xl border-[3px] p-4 sm:p-5 ${
                    i === 0
                      ? 'cartoon-panel-gold'
                      : 'border-[#140529] bg-[#1a0b3e]/85 opacity-88 shadow-[0_6px_0_#140529]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="rounded-xl bg-purple-900/70 px-3 py-1.5 text-xs font-extrabold text-cyan-200">
                      ❓ {progress.playerName}: „{item.question}”
                    </div>
                    {i === 0 && (
                      <span className="shrink-0 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-[#1f0a00]">
                        NOU
                      </span>
                    )}
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm font-bold leading-relaxed text-[#fffdf5] sm:text-base">
                    {item.reply}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-amber-300/20 pt-2.5">
                    <button
                      onClick={() => toggleVoice(item)}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-emerald-500 px-3 py-1 text-[11px] font-black text-[#022c22] hover:brightness-110"
                    >
                      {speakingId === item.id ? (
                        <>
                          <Square className="h-3 w-3 fill-current" /> Stop
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" /> Voce
                        </>
                      )}
                    </button>
                    <button
                      onClick={async () => {
                        await copyTextToClipboard(
                          `Întrebare: ${item.question}\n\nRevelație (personaj satiric fictiv): ${item.reply}\n— CĂLINE, CĂLINE!`
                        );
                        onShowToast('Revelația a fost copiată!');
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-[#2e1664] px-3 py-1 text-[11px] font-black text-amber-200 hover:bg-[#3d1f82]"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copiază
                    </button>
                    <button
                      onClick={async () => {
                        const r = await shareTextNativeOrCopy(
                          'Oracolul CĂLINE, CĂLINE!',
                          `Am întrebat Oracolul satiric din CĂLINE, CĂLINE!: „${item.question}”\n\nRăspuns: ${item.reply}`
                        );
                        if (r === 'copied') onShowToast('Copiat pentru share!');
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-cyan-400 px-3 py-1 text-[11px] font-black text-[#041d29] hover:brightness-110"
                    >
                      <Share2 className="h-3.5 w-3.5" /> Distribuie
                    </button>
                    <span className="ml-auto text-[10px] font-bold text-purple-300/70">
                      {item.metric}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
