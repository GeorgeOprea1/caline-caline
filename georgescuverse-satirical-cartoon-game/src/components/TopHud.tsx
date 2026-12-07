import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Home,
  LayoutGrid,
  Music,
  Sparkles,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { GameRoute, PlayerProgress } from '../types/game';
import { ACHIEVEMENTS, getNextRank, getRankForXp } from '../data/ranksAndAchievements';

interface TopHudProps {
  route: GameRoute;
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onToggleMute: () => void;
  onToggleAmbient: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  route,
  progress,
  onNavigate,
  onToggleMute,
  onToggleAmbient,
}) => {
  const [displayXp, setDisplayXp] = useState(progress.xp);
  const prevXpRef = useRef(progress.xp);
  const [xpPop, setXpPop] = useState(false);

  // Smooth animated rolling XP counter
  useEffect(() => {
    const start = prevXpRef.current;
    const end = progress.xp;
    if (start === end) return;
    if (end > start) {
      setXpPop(true);
      const t = window.setTimeout(() => setXpPop(false), 550);
      const duration = 520;
      const startTime = performance.now();
      let raf = 0;
      const step = (now: number) => {
        const ratio = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - ratio, 3);
        setDisplayXp(Math.round(start + (end - start) * eased));
        if (ratio < 1) raf = requestAnimationFrame(step);
        else prevXpRef.current = end;
      };
      raf = requestAnimationFrame(step);
      return () => {
        window.clearTimeout(t);
        cancelAnimationFrame(raf);
      };
    } else {
      setDisplayXp(end);
      prevXpRef.current = end;
    }
  }, [progress.xp]);

  const rank = getRankForXp(progress.xp);
  const nextRank = getNextRank(progress.xp);
  const pct = nextRank
    ? Math.min(100, Math.max(4, ((progress.xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100))
    : 100;

  return (
    <header className="sticky top-0 z-30 w-full px-2 pt-2 sm:px-4 sm:pt-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl border-[3px] border-[#140529] bg-gradient-to-r from-[#260d54]/95 via-[#181548]/95 to-[#260d54]/95 px-2.5 py-1.5 shadow-[0_6px_0_rgba(14,4,34,0.88),0_0_24px_rgba(255,212,59,0.22)] backdrop-blur-md sm:px-4 sm:py-2">
        {/* Left: Brand & Hub Navigation */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={() => onNavigate('home')}
            className="group flex items-center gap-1.5 rounded-xl border-2 border-amber-300/60 bg-[#321268] px-2 py-1 text-left transition hover:scale-105 hover:border-amber-300 active:scale-95 sm:px-3"
            title="Acasă"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#140529] bg-gradient-to-b from-amber-200 to-amber-500 text-sm shadow-inner">
              <Home className="h-3.5 w-3.5 text-[#1f0a00]" strokeWidth={3} />
            </span>
            <span className="font-display hidden text-sm font-black tracking-wide text-amber-300 drop-shadow-[0_2px_0_#140529] md:inline">
              CĂLINE, CĂLINE!
            </span>
          </button>

          {route !== 'hub' && (
            <button
              onClick={() => onNavigate('hub')}
              className="flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-purple-600/90 px-2.5 py-1.5 text-xs font-extrabold text-white shadow-[0_3px_0_#140529] transition hover:-translate-y-0.5 hover:bg-purple-500 active:translate-y-0.5"
              title="Toate Modurile de Joc"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Moduri</span>
            </button>
          )}
        </div>

        {/* Center: Animated Rank & XP Bar */}
        <button
          onClick={() => onNavigate('profil')}
          className="group flex min-w-0 flex-1 max-w-md items-center gap-2 rounded-xl border-2 border-amber-300/45 bg-[#12072b]/85 px-2.5 py-1 transition hover:border-amber-300 sm:px-3"
          title="Deschide Profil, Ranguri & Garderobă"
        >
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#140529] bg-gradient-to-b ${rank.badgeColor} text-xs font-black text-[#140529] shadow-[0_2px_0_#140529]`}
          >
            {rank.level}
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wide sm:text-[11px]">
              <span className="truncate text-amber-200">{rank.title}</span>
              <span
                className={`shrink-0 font-display transition-transform ${
                  xpPop ? 'scale-125 text-cyan-300' : 'text-amber-300'
                }`}
              >
                {displayXp.toLocaleString('ro-RO')} XP
              </span>
            </div>
            <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full border border-[#140529] bg-[#2a1454]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-cyan-300 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </button>

        {/* Right: Energy, Leaderboard, Achievements, Audio */}
        <div className="flex items-center gap-1.5">
          <div
            className="hidden items-center gap-1 rounded-xl border-2 border-cyan-400/50 bg-cyan-950/70 px-2.5 py-1 text-xs font-black text-cyan-200 lg:flex"
            title="Energie Carpatică acumulată"
          >
            <Zap className="h-3.5 w-3.5 fill-cyan-300 text-cyan-300" />
            <span>{progress.carpaticEnergy.toLocaleString('ro-RO')}</span>
          </div>

          <button
            onClick={() => onNavigate('hall-of-fame')}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#140529] shadow-[0_3px_0_#140529] transition hover:-translate-y-0.5 active:translate-y-0.5 ${
              route === 'hall-of-fame'
                ? 'bg-amber-400 text-[#1f0a00]'
                : 'bg-[#311766] text-amber-300 hover:bg-[#3f1f80]'
            }`}
            title="Hall of Fame"
            aria-label="Hall of Fame"
          >
            <Trophy className="h-4 w-4" strokeWidth={2.6} />
          </button>

          <button
            onClick={() => onNavigate('profil')}
            className={`relative hidden h-9 items-center gap-1 rounded-xl border-2 border-[#140529] px-2.5 text-xs font-black shadow-[0_3px_0_#140529] transition hover:-translate-y-0.5 active:translate-y-0.5 sm:flex ${
              route === 'profil'
                ? 'bg-amber-400 text-[#1f0a00]'
                : 'bg-[#311766] text-amber-100 hover:bg-[#3f1f80]'
            }`}
            title="Garderobă, Expresii & Realizări"
          >
            <Award className="h-4 w-4 text-amber-300" />
            <span>
              {progress.unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </span>
          </button>

          <button
            onClick={() => onNavigate('profil')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#140529] bg-[#311766] text-amber-100 shadow-[0_3px_0_#140529] sm:hidden"
            title="Profil"
            aria-label="Profil"
          >
            <User className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleAmbient}
            disabled={progress.muted}
            className={`hidden h-9 w-9 items-center justify-center rounded-xl border-2 border-[#140529] shadow-[0_3px_0_#140529] transition hover:-translate-y-0.5 active:translate-y-0.5 md:flex ${
              progress.ambientMusic && !progress.muted
                ? 'bg-cyan-400 text-[#05212f]'
                : 'bg-[#2a1358] text-purple-200 hover:bg-[#391b74]'
            } disabled:opacity-40`}
            title={
              progress.ambientMusic ? 'Oprește muzica celestă de fundal' : 'Pornește muzică celestă de fundal'
            }
            aria-label="Muzică ambientală"
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleMute}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#140529] shadow-[0_3px_0_#140529] transition hover:-translate-y-0.5 active:translate-y-0.5 ${
              progress.muted
                ? 'bg-rose-600 text-white'
                : 'bg-emerald-500 text-[#022c22]'
            }`}
            title={progress.muted ? 'Activează sunetul' : 'Dezactivează sunetul (Mute)'}
            aria-label={progress.muted ? 'Activează sunetul' : 'Dezactivează sunetul'}
          >
            {progress.muted ? (
              <VolumeX className="h-4 w-4" strokeWidth={2.7} />
            ) : (
              <Volume2 className="h-4 w-4" strokeWidth={2.7} />
            )}
          </button>
        </div>
      </div>

      {/* Tiny subtle player greeting tag only on small mobile when maxed */}
      {rank.level === 7 && (
        <div className="mx-auto mt-1 flex max-w-6xl justify-center">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-amber-200">
            <Sparkles className="h-3 w-3 text-cyan-300" />
            Mod Călin Suprem Activ
          </span>
        </div>
      )}
    </header>
  );
};
