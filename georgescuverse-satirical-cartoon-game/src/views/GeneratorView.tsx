import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Flame,
  Loader2,
  Mic2,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  BurstKind,
  ExpressionId,
  GameRoute,
  PlayerProgress,
  SavedSpeech,
  SpeechTopicId,
} from '../types/game';
import { getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import {
  generateSatiricalSpeech,
  hasConfiguredAiBackend,
  SPEECH_TOPICS,
} from '../utils/speechAndOracleEngine';
import { soundEngine } from '../utils/soundEngine';
import {
  copyTextToClipboard,
  shareTextNativeOrCopy,
  speakRomanian,
  stopRomanianSpeech,
} from '../utils/storage';

interface GeneratorViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onSpeechGenerated: (boosted: boolean, xp: number) => void;
  onSaveSpeech: (speech: SavedSpeech) => void;
  onDeleteSpeech: (id: string) => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onShowToast: (msg: string) => void;
}

export const GeneratorView: React.FC<GeneratorViewProps> = ({
  progress,
  onNavigate,
  onSpeechGenerated,
  onSaveSpeech,
  onDeleteSpeech,
  onTriggerBurst,
  onShowToast,
}) => {
  const [topicId, setTopicId] = useState<SpeechTopicId>('internet');
  const [customDetail, setCustomDetail] = useState('');
  const [divinity, setDivinity] = useState(2);
  const [absurdity, setAbsurdity] = useState(2);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('ALEGE O TEMĂ ȘI APASĂ „GENEREAZĂ DISCURSUL”');
  const [fullText, setFullText] = useState('');
  const [visibleText, setVisibleText] = useState('');
  const [sourceMode, setSourceMode] = useState<'ai-backend' | 'local-engine'>('local-engine');
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeakingVoice, setIsSpeakingVoice] = useState(false);
  const [expression, setExpression] = useState<ExpressionId>('serious');
  const [copied, setCopied] = useState(false);
  const [savedJustNow, setSavedJustNow] = useState(false);

  const exprSeqRef = useRef<ExpressionId[]>(['serious', 'eyebrow', 'heavens', 'smile']);
  const rank = getRankForXp(progress.xp);
  const activeTopic = SPEECH_TOPICS.find((t) => t.id === topicId) || SPEECH_TOPICS[0];

  // Stop speech synthesis on unmount
  useEffect(() => {
    return () => {
      stopRomanianSpeech();
    };
  }, []);

  // Theatrical typewriter synced with dynamic character expression cycling
  useEffect(() => {
    if (!fullText) {
      setVisibleText('');
      setIsTyping(false);
      return;
    }
    setIsTyping(true);
    let pos = 0;
    const stepSize = 4;
    const seq = exprSeqRef.current;

    const timer = window.setInterval(() => {
      pos += stepSize;
      if (pos >= fullText.length) {
        setVisibleText(fullText);
        setIsTyping(false);
        setExpression(seq[seq.length - 1] || 'smile');
        window.clearInterval(timer);
      } else {
        setVisibleText(fullText.slice(0, pos));
        const ratio = pos / fullText.length;
        const seqIdx = Math.min(seq.length - 1, Math.floor(ratio * seq.length));
        setExpression(seq[seqIdx]);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [fullText]);

  const runGenerate = async (nextDiv = divinity, nextAbs = absurdity, boosted = false) => {
    stopRomanianSpeech();
    setIsSpeakingVoice(false);
    setLoading(true);
    setSavedJustNow(false);
    setExpression('eyes-closed');
    soundEngine.playSpeechReveal();

    // Small dramatic delay so the solemn studio pause feels hilarious & authentic
    const [result] = await Promise.all([
      generateSatiricalSpeech({
        topicId,
        customDetail,
        divinity: nextDiv,
        absurdity: nextAbs,
      }),
      new Promise((res) => setTimeout(res, 520)),
    ]);

    exprSeqRef.current = result.expressions;
    setTitle(result.title);
    setFullText(result.text);
    setSourceMode(result.sourceMode);
    setLoading(false);
    onTriggerBurst(nextDiv >= 5 || nextAbs >= 5 ? 'supreme' : boosted ? 'cyan' : 'gold');
    onSpeechGenerated(boosted, boosted ? 25 : 20);
  };

  const handleMoreDivine = () => {
    const next = divinity >= 5 ? 5 : divinity + 1;
    setDivinity(next);
    if (divinity >= 5) onShowToast('Nivel Divin deja la MAXIM (5/5)! Regenerăm...');
    void runGenerate(next, absurdity, true);
  };

  const handleMoreAbsurd = () => {
    const next = absurdity >= 5 ? 5 : absurdity + 1;
    setAbsurdity(next);
    if (absurdity >= 5) onShowToast('Nivel Absurd deja la MAXIM (5/5)! Regenerăm...');
    void runGenerate(divinity, next, true);
  };

  const handleCopy = async () => {
    if (!fullText) return;
    const payload = `${title}\n\n${fullText}\n\n[Parodie satirică fictivă — CĂLINE, CĂLINE!]`;
    const ok = await copyTextToClipboard(payload);
    if (ok) {
      setCopied(true);
      soundEngine.playPop(820);
      onShowToast('Discursul a fost copiat!');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleShare = async () => {
    if (!fullText) return;
    const payload = `${title}\n\n${fullText}\n\n(Satiră fictivă — CĂLINE, CĂLINE!)`;
    const res = await shareTextNativeOrCopy(title, payload);
    if (res === 'copied') onShowToast('Discurs copiat pentru distribuire!');
    else if (res === 'shared') onShowToast('Discurs distribuit!');
  };

  const handleSpeakToggle = () => {
    if (!fullText) return;
    if (isSpeakingVoice) {
      stopRomanianSpeech();
      setIsSpeakingVoice(false);
      return;
    }
    if (progress.muted) {
      onShowToast('Activează sunetul din bara de sus pentru citire vocală!');
      return;
    }
    const ok = speakRomanian(
      fullText,
      progress.muted,
      () => setIsSpeakingVoice(true),
      () => setIsSpeakingVoice(false)
    );
    if (!ok) {
      onShowToast('Browserul tău nu suportă sinteza vocală.');
    }
  };

  const handleSave = () => {
    if (!fullText || savedJustNow) return;
    soundEngine.playAchievement();
    onSaveSpeech({
      id: `sp-${Date.now()}`,
      topicLabel: activeTopic.label,
      customDetail: customDetail.trim() || undefined,
      text: fullText,
      divinity,
      absurdity,
      createdAt: Date.now(),
    });
    setSavedJustNow(true);
    onShowToast('Discurs salvat în arhiva ta locală!');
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

        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-300/40 bg-[#1a0a3b]/90 px-3 py-1 text-[11px] font-extrabold text-cyan-200">
          <span
            className={`h-2 w-2 rounded-full ${
              hasConfiguredAiBackend() || sourceMode === 'ai-backend'
                ? 'bg-emerald-400'
                : 'bg-amber-300'
            }`}
          />
          {sourceMode === 'ai-backend'
            ? 'Server AI Securizat'
            : 'Motor Satiric Local Activ (fără chei API expuse)'}
        </span>
      </div>

      {/* Header Title */}
      <div className="mb-5 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-purple-500 px-3.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-white">
          <Mic2 className="h-3.5 w-3.5" /> STUDIO DE REVELAȚII ORATORICE
        </div>
        <h1 className="title-gold-3d title-gold-stroke mt-2 text-3xl sm:text-5xl">
          GENERATORUL DE DISCURSURI
        </h1>
        <p className="mt-1 text-xs font-bold text-purple-200/85 sm:text-sm">
          Transformă orice subiect obișnuit într-un discurs solemn, cosmic și ridicol de teatral!
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: Character at the Podium + Controls */}
        <div className="flex flex-col items-center gap-4 lg:col-span-4 lg:sticky lg:top-24">
          <CalinCharacter
            expression={expression}
            reaction={isTyping || isSpeakingVoice ? 'speaking' : loading ? 'levitate' : 'idle'}
            costume={progress.equippedCostume}
            rankLevel={rank.level}
            size="md"
            showExpressionTag
            haloBurst={divinity >= 5 && !!fullText}
            speech={
              loading
                ? 'Inspir adânc... consult Carpații și un pahar cu apă...'
                : isTyping || isSpeakingVoice
                  ? 'Liniște în sală! Vorbește personajul!'
                  : undefined
            }
          />

          {/* Intensity Gauges */}
          <div className="cartoon-panel w-full p-4">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-amber-300">✨ NIVEL DIVIN</span>
              <span className="text-white">{divinity} / 5</span>
            </div>
            <div className="mt-1.5 flex gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    soundEngine.playPop(500 + lvl * 80);
                    setDivinity(lvl);
                  }}
                  className={`h-3 flex-1 rounded-full border border-[#140529] transition ${
                    lvl <= divinity
                      ? 'bg-gradient-to-r from-amber-300 to-yellow-500 shadow-[0_0_8px_rgba(255,212,59,0.7)]'
                      : 'bg-[#1a0a3b]'
                  }`}
                  title={`Nivel divin ${lvl}`}
                />
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-black">
              <span className="text-cyan-300">🌀 NIVEL ABSURD</span>
              <span className="text-white">{absurdity} / 5</span>
            </div>
            <div className="mt-1.5 flex gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    soundEngine.playPop(460 + lvl * 95);
                    setAbsurdity(lvl);
                  }}
                  className={`h-3 flex-1 rounded-full border border-[#140529] transition ${
                    lvl <= absurdity
                      ? 'bg-gradient-to-r from-cyan-300 to-fuchsia-400 shadow-[0_0_8px_rgba(34,229,255,0.7)]'
                      : 'bg-[#1a0a3b]'
                  }`}
                  title={`Nivel absurd ${lvl}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Topic Picker + Teleprompter Output */}
        <div className="space-y-5 lg:col-span-8">
          {/* 12 Topics Grid */}
          <div className="cartoon-panel p-4 sm:p-5">
            <div className="mb-2.5 text-xs font-black uppercase tracking-wider text-amber-200">
              1. Alege tema discursului (12 teme):
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {SPEECH_TOPICS.map((t) => {
                const active = t.id === topicId;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setTopicId(t.id);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#140529] px-2.5 py-2 text-xs font-black transition ${
                      active
                        ? `bg-gradient-to-r ${t.accent} text-[#140529] shadow-[0_4px_0_#140529] scale-[1.03]`
                        : 'bg-[#1b0b42] text-purple-100 hover:border-amber-300/60 hover:bg-[#2a135e]'
                    }`}
                  >
                    <span>{t.emoji}</span>
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Optional custom sub-topic */}
            <div className="mt-4">
              <label
                htmlFor="custom-speech-detail"
                className="mb-1 block text-[11px] font-black uppercase tracking-wider text-purple-200/85"
              >
                2. Detaliu opțional (pentru personalizare comică):
              </label>
              <input
                id="custom-speech-detail"
                type="text"
                maxLength={110}
                value={customDetail}
                onChange={(e) => setCustomDetail(e.target.value)}
                placeholder="Ex: mi s-a ars tocănița / vecinul dă cu bormașina la 7 dimineața..."
                className="w-full rounded-xl border-2 border-amber-300/45 bg-[#12062a] px-3.5 py-2.5 text-sm font-bold text-white placeholder-purple-300/45 focus:border-amber-300 focus:outline-none"
              />
            </div>

            {/* Required Primary Buttons */}
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={() => void runGenerate(divinity, absurdity, false)}
                disabled={loading}
                className="btn-game btn-game-gold btn-shimmer flex-1 min-w-[200px] py-3.5 text-sm sm:text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" /> SE CANALIZEAZĂ...
                  </>
                ) : (
                  <>
                    <Mic2 className="h-5 w-5" /> GENEREAZĂ DISCURSUL
                  </>
                )}
              </button>

              <button
                onClick={handleMoreDivine}
                disabled={loading}
                className="btn-game btn-game-purple px-4 py-3 text-xs sm:text-sm"
                title="Crește solemnitatea și referințele cerești"
              >
                <Sparkles className="h-4 w-4 text-amber-300" /> MAI DIVIN
              </button>

              <button
                onClick={handleMoreAbsurd}
                disabled={loading}
                className="btn-game btn-game-cyan px-4 py-3 text-xs sm:text-sm"
                title="Crește absurditatea metaforelor și legăturilor cosmice"
              >
                <Flame className="h-4 w-4" /> MAI ABSURD
              </button>
            </div>
          </div>

          {/* Teleprompter Speech Scroll */}
          <div className="cartoon-panel-gold relative p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/30 pb-3">
              <h2 className="font-epic text-sm font-extrabold uppercase tracking-wider text-amber-300 sm:text-base">
                {title}
              </h2>
              {fullText && isTyping && (
                <button
                  onClick={() => {
                    setVisibleText(fullText);
                    setIsTyping(false);
                  }}
                  className="text-[11px] font-black text-cyan-300 underline"
                >
                  Afișează tot
                </button>
              )}
            </div>

            <div className="mt-4 min-h-[210px] whitespace-pre-line text-sm font-bold leading-relaxed text-[#fffdf5] sm:text-base">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-amber-200">
                  <Sparkles className="h-9 w-9 animate-spin text-amber-300" />
                  <p className="mt-3 text-sm font-black">
                    Se pregătesc pauzele dramatice și lumina de reflector...
                  </p>
                </div>
              ) : visibleText ? (
                <>
                  {visibleText}
                  {isTyping && (
                    <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-amber-300 align-middle" />
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-purple-200/75">
                  <p className="text-base font-extrabold">
                    📜 Prompterul divin așteaptă comanda ta!
                  </p>
                  <p className="mt-1 text-xs font-bold">
                    Selectează o temă de sus și apasă „GENEREAZĂ DISCURSUL” (+20 XP per discurs!).
                  </p>
                </div>
              )}
            </div>

            {fullText && !loading && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-amber-300/30 pt-4">
                <button
                  onClick={handleCopy}
                  className="btn-game btn-game-royal px-4 py-2 text-xs sm:text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-300" /> COPIAT!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-amber-300" /> COPIAZĂ
                    </>
                  )}
                </button>

                <button
                  onClick={handleShare}
                  className="btn-game btn-game-cyan px-4 py-2 text-xs sm:text-sm"
                >
                  <Share2 className="h-4 w-4" /> DISTRIBUIE
                </button>

                <button
                  onClick={handleSpeakToggle}
                  className={`btn-game px-4 py-2 text-xs sm:text-sm ${
                    isSpeakingVoice ? 'btn-game-rose' : 'btn-game-emerald'
                  }`}
                >
                  {isSpeakingVoice ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" /> OPREȘTE VOCEA
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" /> ROSTEȘTE
                    </>
                  )}
                </button>

                <button
                  onClick={handleSave}
                  disabled={savedJustNow}
                  className="btn-game btn-game-purple ml-auto px-4 py-2 text-xs sm:text-sm"
                >
                  <Bookmark className="h-4 w-4" />
                  {savedJustNow ? 'SALVAT' : 'SALVEAZĂ'}
                </button>
              </div>
            )}

            <p className="mt-3 text-[10px] font-bold text-purple-200/65">
              ⚠️ Text fictiv generat în scop de satiră și divertisment. Nu reprezintă citate reale și nu
              impersonează persoana publică reală.
            </p>
          </div>

          {/* Saved Speeches Archive */}
          {progress.savedSpeeches.length > 0 && (
            <div className="cartoon-panel p-4 sm:p-5">
              <h3 className="font-display mb-3 text-sm font-black uppercase tracking-wider text-amber-300">
                📚 Discursurile tale salvate ({progress.savedSpeeches.length})
              </h3>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {progress.savedSpeeches.map((sp) => (
                  <div
                    key={sp.id}
                    className="rounded-xl border border-amber-300/30 bg-[#14072e]/90 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-amber-200">
                        {sp.topicLabel} • ✨{sp.divinity}/5 • 🌀{sp.absurdity}/5
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={async () => {
                            await copyTextToClipboard(sp.text);
                            onShowToast('Discurs salvat copiat!');
                          }}
                          className="rounded-lg bg-purple-700/70 px-2 py-1 text-[10px] font-black text-white hover:bg-purple-600"
                        >
                          Copiază
                        </button>
                        <button
                          onClick={() => onDeleteSpeech(sp.id)}
                          className="rounded-lg bg-rose-900/70 p-1 text-rose-200 hover:bg-rose-700"
                          aria-label="Șterge discurs"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 line-clamp-3 font-semibold text-purple-100/85">{sp.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
