import React, { useEffect, useState } from 'react';
import {
  BookCheck,
  Flame,
  MessageCircleQuestion,
  Mic2,
  Sparkles,
  Swords,
  Trophy,
  Wand2,
} from 'lucide-react';
import { BurstKind, ExpressionId, GameRoute, PlayerProgress } from '../types/game';
import { EXPRESSIONS, getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { soundEngine } from '../utils/soundEngine';

interface HomeViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onTriggerBurst: (kind: BurstKind) => void;
  onViewExpression: (id: ExpressionId) => void;
  showIntroCurtain: boolean;
  onIntroFinished: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onNavigate,
  onTriggerBurst,
  onViewExpression,
  showIntroCurtain,
  onIntroFinished,
}) => {
  const [expIndex, setExpIndex] = useState(0);
  const [speech, setSpeech] = useState<string | null>(null);
  const [entered, setEntered] = useState(!showIntroCurtain);
  const [haloBurst, setHaloBurst] = useState(false);

  const rank = getRankForXp(progress.xp);
  const currentExp = EXPRESSIONS[expIndex];

  useEffect(() => {
    if (!showIntroCurtain) {
      setEntered(true);
      return;
    }
    const t1 = window.setTimeout(() => {
      onTriggerBurst('gold');
      setHaloBurst(true);
    }, 520);
    const t2 = window.setTimeout(() => {
      setEntered(true);
      setHaloBurst(false);
      onIntroFinished();
    }, 1550);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [showIntroCurtain, onIntroFinished, onTriggerBurst]);

  const handleTapCharacter = () => {
    const next = (expIndex + 1) % EXPRESSIONS.length;
    setExpIndex(next);
    const meta = EXPRESSIONS[next];
    setSpeech(meta.sampleLine);
    onViewExpression(meta.id);
    if (meta.id === 'revelation') {
      soundEngine.playSpeechReveal();
      onTriggerBurst('supreme');
      setHaloBurst(true);
      window.setTimeout(() => setHaloBurst(false), 900);
    } else if (meta.id === 'offended' || meta.id === 'disappointed') {
      soundEngine.playPop(340);
    } else {
      soundEngine.playPop(580 + next * 38);
    }
  };

  const handleEnterLight = () => {
    soundEngine.playIntroFanfare();
    onTriggerBurst('gold');
    onNavigate('hub');
  };

  const handleGo = (route: GameRoute) => {
    soundEngine.playClick();
    onNavigate(route);
  };

  return (
    <section className="relative flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center px-3 pb-8 pt-2 sm:px-6">
      {/* Cinematic Opening Golden Cloud Curtains */}
      {showIntroCurtain && !entered && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
          <div className="animate-divine-flash absolute inset-0 bg-gradient-to-b from-amber-100 via-yellow-300 to-amber-500" />
          <svg
            viewBox="0 0 600 800"
            preserveAspectRatio="none"
            className="animate-curtain-left absolute inset-y-0 left-0 h-full w-[65vw]"
          >
            <path
              fill="#ffe082"
              stroke="#f59e0b"
              strokeWidth="12"
              d="M0,0 L480,0 C540,90 560,180 490,260 C580,350 590,460 500,540 C570,630 560,720 470,800 L0,800 Z"
            />
            <path
              fill="#fff8dc"
              d="M0,0 L410,0 C470,100 490,190 420,270 C500,360 500,460 430,550 C490,640 480,730 400,800 L0,800 Z"
            />
          </svg>
          <svg
            viewBox="0 0 600 800"
            preserveAspectRatio="none"
            className="animate-curtain-right absolute inset-y-0 right-0 h-full w-[65vw]"
          >
            <path
              fill="#ffe082"
              stroke="#f59e0b"
              strokeWidth="12"
              d="M600,0 L120,0 C60,90 40,180 110,260 C20,350 10,460 100,540 C30,630 40,720 130,800 L600,800 Z"
            />
            <path
              fill="#fff8dc"
              d="M600,0 L190,0 C130,100 110,190 180,270 C100,360 100,460 170,550 C110,640 120,730 200,800 L600,800 Z"
            />
          </svg>
        </div>
      )}

      {/* Top TV Show Live Pill */}
      <div className="animate-pop-in mb-2 inline-flex items-center gap-2 rounded-full border-2 border-amber-300/80 bg-[#250c4f]/90 px-4 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-amber-200 shadow-[0_4px_0_#140529]">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping" />
        <span className="relative -ml-4 h-2.5 w-2.5 rounded-full bg-rose-400" />
        SHOW DE SATIRĂ POLITICĂ • EDIȚIA CARPATICĂ
      </div>

      {/* Main Centered Hero Stage */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center">
        {/* Giant Dramatic Character Entrance */}
        <CalinCharacter
          expression={currentExp.id}
          reaction={showIntroCurtain && !entered ? 'enter' : haloBurst ? 'levitate' : 'idle'}
          costume={progress.equippedCostume}
          rankLevel={rank.level}
          size="hero"
          speech={speech}
          speechTitle={speech ? `Expresia ${expIndex + 1}/10 • ${currentExp.label}` : undefined}
          onClick={handleTapCharacter}
          clickHint="👆 Apasă pe personaj pentru a schimba expresia (10 expresii!)"
          haloBurst={haloBurst}
          className="mt-1"
        />

        {/* Giant 3D Metallic Golden Cartoon Title */}
        <h1 className="title-gold-3d title-gold-stroke mt-3 text-[2.45rem] leading-none tracking-tight sm:text-6xl md:text-7xl">
          CĂLINE, CĂLINE!
        </h1>

        <p className="font-epic title-cyan-glow mt-2 text-sm font-extrabold uppercase tracking-[0.26em] text-cyan-300 sm:text-lg md:text-xl">
          DRUMUL SPRE ILUMINARE
        </p>

        {/* Tagline Banner */}
        <div className="mt-3 max-w-xl rounded-2xl border-2 border-amber-300/45 bg-[#180838]/80 px-5 py-2 shadow-[0_5px_0_rgba(10,3,26,0.75)] backdrop-blur-sm">
          <p className="text-sm font-extrabold italic text-amber-100 sm:text-base">
            „Nu toate întrebările au răspunsuri. Unele au revelații.”
          </p>
        </div>

        {/* PRIMARY GIANT ILLUSTRATED CTA */}
        <div className="mt-6 flex w-full max-w-md justify-center">
          <button
            onClick={handleEnterLight}
            className="btn-game btn-game-gold btn-shimmer w-full px-8 py-4 text-xl tracking-wide sm:text-2xl"
          >
            <Sparkles className="h-6 w-6 fill-[#1f0a00]" />
            INTRĂ ÎN LUMINĂ
            <Sparkles className="h-6 w-6 fill-[#1f0a00]" />
          </button>
        </div>

        {/* 4 REQUIRED SECONDARY ILLUSTRATED BUTTONS */}
        <div className="mt-4 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            onClick={() => handleGo('arena')}
            className="btn-game btn-game-rose px-5 py-3.5 text-sm sm:text-base"
          >
            <Swords className="h-5 w-5 shrink-0" />
            <span>ARENA ADEVĂRULUI</span>
          </button>

          <button
            onClick={() => handleGo('cat-de-mult-stii')}
            className="btn-game btn-game-cyan px-5 py-3.5 text-sm sm:text-base"
          >
            <BookCheck className="h-5 w-5 shrink-0" />
            <span>CÂT DE MULT ȘTII DESPRE CĂLIN?</span>
          </button>

          <button
            onClick={() => handleGo('generator')}
            className="btn-game btn-game-purple px-5 py-3.5 text-sm sm:text-base"
          >
            <Mic2 className="h-5 w-5 shrink-0" />
            <span>GENERATORUL DE DISCURSURI</span>
          </button>

          <button
            onClick={() => handleGo('hall-of-fame')}
            className="btn-game btn-game-royal px-5 py-3.5 text-sm sm:text-base"
          >
            <Trophy className="h-5 w-5 shrink-0 text-amber-300" />
            <span>HALL OF FAME</span>
          </button>
        </div>

        {/* Quick-Access Bonus Mode Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => handleGo('cum-ar-raspunde')}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-amber-500/25 px-3.5 py-1.5 text-xs font-black text-amber-200 transition hover:scale-105 hover:bg-amber-400 hover:text-[#1f0a00]"
          >
            <Flame className="h-3.5 w-3.5" /> Cum ar răspunde Călin? (42)
          </button>
          <button
            onClick={() => handleGo('testul-iluminarii')}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-fuchsia-500/25 px-3.5 py-1.5 text-xs font-black text-fuchsia-200 transition hover:scale-105 hover:bg-fuchsia-400 hover:text-[#1f0a00]"
          >
            <Wand2 className="h-3.5 w-3.5" /> Testul Iluminării (18)
          </button>
          <button
            onClick={() => handleGo('oracol')}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-cyan-500/25 px-3.5 py-1.5 text-xs font-black text-cyan-200 transition hover:scale-105 hover:bg-cyan-400 hover:text-[#041d29]"
          >
            <MessageCircleQuestion className="h-3.5 w-3.5" /> Întreabă Oracolul AI
          </button>
        </div>

        {/* Small Visible Mandatory Satire Disclaimer */}
        <p className="mt-6 max-w-xl rounded-xl border border-amber-300/30 bg-[#100526]/85 px-4 py-2 text-[11px] font-bold text-purple-200/85 sm:text-xs">
          ⚠️ „Joc de satiră politică. Personaj fictiv caricatural, răspunsuri generate de AI.”
        </p>
      </div>
    </section>
  );
};
