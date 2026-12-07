import React from 'react';
import {
  Award,
  BookCheck,
  Crown,
  Flame,
  MessageCircleQuestion,
  Mic2,
  Play,
  Sparkles,
  Timer,
  Trophy,
  Wand2,
} from 'lucide-react';
import { GameRoute, PlayerProgress } from '../types/game';
import { ACHIEVEMENTS, getNextRank, getRankForXp } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { soundEngine } from '../utils/soundEngine';

interface HubViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
}

const MODES: Array<{
  route: GameRoute;
  badge: string;
  title: string;
  desc: string;
  meta: string;
  gradient: string;
  border: string;
  btnClass: string;
  icon: React.ReactNode;
}> = [
  {
    route: 'cum-ar-raspunde',
    badge: 'MOD PRINCIPAL • SATIRĂ',
    title: 'CUM AR RĂSPUNDE CĂLIN?',
    desc: 'Întrebări absolut banale din viața de zi cu zi (Wi-Fi picat, autobuz întârziat, seen). Ghicește cel mai grandios răspuns!',
    meta: '42 întrebări • XP + Reacții',
    gradient: 'from-amber-500/25 via-purple-900/90 to-[#190a3e]',
    border: 'border-amber-300',
    btnClass: 'btn-game-gold',
    icon: <Flame className="h-6 w-6 text-amber-300" />,
  },
  {
    route: 'arena',
    badge: 'CONCURS TV • 60 SECUNDE',
    title: 'ARENA SUPREMĂ',
    desc: 'Contra cronometru! Multiplicatori de combo până la x5, muzică dramatică, dificultate crescătoare și evaluare finală satirică.',
    meta: '60s • Clasament + Combo',
    gradient: 'from-rose-500/25 via-purple-900/90 to-[#190a3e]',
    border: 'border-rose-400',
    btnClass: 'btn-game-rose',
    icon: <Timer className="h-6 w-6 text-rose-300" />,
  },
  {
    route: 'cat-de-mult-stii',
    badge: 'QUIZ FACTIC • SURSE PUBLICE',
    title: 'CÂT DE MULT ȘTII DESPRE CĂLIN?',
    desc: 'Carieră, studii, alegerile 2024–2025, cărți, decizii CCR/CEDO și controverse documentate, cu surse citate și explicații echilibrate.',
    meta: '32 întrebări verificate',
    gradient: 'from-cyan-500/25 via-blue-950/90 to-[#121242]',
    border: 'border-cyan-300',
    btnClass: 'btn-game-cyan',
    icon: <BookCheck className="h-6 w-6 text-cyan-300" />,
  },
  {
    route: 'testul-iluminarii',
    badge: 'MINI-JOC FILOSOFIC',
    title: 'TESTUL ILUMINĂRII',
    desc: 'Cheia pierdută, factura la curent, cablul USB... Alege cea mai absurdă interpretare cosmică și obține certificatul de iluminare!',
    meta: '18 dileme • 3 niveluri',
    gradient: 'from-fuchsia-500/25 via-purple-950/90 to-[#1a0a42]',
    border: 'border-fuchsia-400',
    btnClass: 'btn-game-purple',
    icon: <Wand2 className="h-6 w-6 text-fuchsia-300" />,
  },
  {
    route: 'generator',
    badge: 'STUDIO SOLEMN • 12 TEME',
    title: 'GENERATORUL DE DISCURSURI',
    desc: 'Generează discursuri dramatice despre dragoste, bani, trafic sau vecini. Apasă „MAI DIVIN” sau „MAI ABSURD” și distribuie!',
    meta: 'Voce RO + Salvare + Share',
    gradient: 'from-violet-500/25 via-indigo-950/90 to-[#160a3f]',
    border: 'border-violet-300',
    btnClass: 'btn-game-purple',
    icon: <Mic2 className="h-6 w-6 text-violet-300" />,
  },
  {
    route: 'oracol',
    badge: 'SIMULATOR SATIRIC AI',
    title: 'ORACOLUL DIN CARPAȚI',
    desc: 'Pune personajului fictiv orice întrebare despre viața ta de zi cu zi și primește o revelație solemnă, imprevizibilă și amuzantă.',
    meta: 'Interactiv • Dinamic • AI',
    gradient: 'from-emerald-500/25 via-teal-950/90 to-[#101842]',
    border: 'border-emerald-300',
    btnClass: 'btn-game-emerald',
    icon: <MessageCircleQuestion className="h-6 w-6 text-emerald-300" />,
  },
];

export const HubView: React.FC<HubViewProps> = ({ progress, onNavigate }) => {
  const rank = getRankForXp(progress.xp);
  const nextRank = getNextRank(progress.xp);

  const openMode = (r: GameRoute) => {
    soundEngine.playClick();
    onNavigate(r);
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-3 pb-12 pt-4 sm:px-6">
      {/* Studio Welcome Banner with Character */}
      <div className="cartoon-panel-gold relative overflow-hidden p-5 sm:p-6">
        <div className="flex flex-col items-center gap-5 md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <CalinCharacter
              expression={rank.level >= 7 ? 'revelation' : 'smile'}
              costume={progress.equippedCostume}
              rankLevel={rank.level}
              size="sm"
            />
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-400/20 px-3 py-0.5 text-[11px] font-black uppercase tracking-widest text-amber-200">
                <Crown className="h-3.5 w-3.5" /> NIVEL {rank.level} • {rank.title}
              </div>
              <h1 className="title-gold-3d mt-1 text-2xl sm:text-3xl md:text-4xl">
                Bine ai venit, {progress.playerName}!
              </h1>
              <p className="mt-1 max-w-xl text-sm font-bold text-purple-100/90">
                „Alege proba din această seară. Fiecare răspuns te apropie de marele halou suprem!”
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold sm:justify-start">
                <span className="rounded-lg bg-[#14062e] px-2.5 py-1 text-amber-300">
                  ⭐ {progress.xp.toLocaleString('ro-RO')} XP
                  {nextRank ? ` / ${nextRank.minXp.toLocaleString('ro-RO')}` : ' (MAX!)'}
                </span>
                <span className="rounded-lg bg-[#14062e] px-2.5 py-1 text-cyan-300">
                  ⚡ {progress.carpaticEnergy.toLocaleString('ro-RO')} Energie Carpatică
                </span>
                <span className="rounded-lg bg-[#14062e] px-2.5 py-1 text-emerald-300">
                  🎯 Record Arenă: {progress.bestArenaScore} pct
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap justify-center gap-2 md:flex-col">
            <button
              onClick={() => openMode('profil')}
              className="btn-game btn-game-royal px-4 py-2.5 text-xs sm:text-sm"
            >
              <Award className="h-4 w-4 text-amber-300" />
              Garderobă & Realizări ({progress.unlockedAchievements.length}/{ACHIEVEMENTS.length})
            </button>
            <button
              onClick={() => openMode('hall-of-fame')}
              className="btn-game btn-game-gold px-4 py-2.5 text-xs sm:text-sm"
            >
              <Trophy className="h-4 w-4" />
              Hall of Fame Divin
            </button>
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="mt-7 mb-4 flex items-center justify-between">
        <h2 className="font-display flex items-center gap-2 text-xl font-black uppercase tracking-wide text-amber-200 drop-shadow-[0_3px_0_#140529] sm:text-2xl">
          <Sparkles className="h-6 w-6 text-amber-300" />
          Alege Modul de Joc
        </h2>
        <span className="hidden rounded-full border border-purple-300/30 bg-[#1a093b]/80 px-3 py-1 text-xs font-extrabold text-purple-200 sm:inline">
          6 moduri interactive • 100% în română
        </span>
      </div>

      {/* 6 Illustrated Cartoon Mode Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {MODES.map((m) => (
          <div
            key={m.route}
            className={`group flex flex-col justify-between rounded-3xl border-[3px] ${m.border} bg-gradient-to-br ${m.gradient} p-5 shadow-[0_0_0_3px_#140529,0_10px_0_#140529,0_18px_36px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:-translate-y-1.5`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full border border-white/25 bg-[#12062a]/80 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-amber-200">
                  {m.badge}
                </span>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#140529] bg-[#160836] shadow-[0_4px_0_#140529] transition-transform group-hover:scale-110 group-hover:rotate-6">
                  {m.icon}
                </div>
              </div>
              <h3 className="font-display mt-3 text-xl font-black leading-tight text-white drop-shadow-[0_2px_0_#140529]">
                {m.title}
              </h3>
              <p className="mt-2 text-sm font-bold leading-relaxed text-purple-100/88">
                {m.desc}
              </p>
            </div>

            <div className="mt-5">
              <div className="mb-2.5 text-[11px] font-black uppercase tracking-wider text-amber-200/85">
                ✦ {m.meta}
              </div>
              <button
                onClick={() => openMode(m.route)}
                className={`btn-game ${m.btnClass} w-full py-3 text-sm`}
              >
                <Play className="h-4 w-4 fill-current" />
                JOACĂ ACUM
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Satire disclaimer footer */}
      <p className="mt-8 text-center text-xs font-bold text-purple-200/75">
        Joc de satiră politică. Personaj fictiv caricatural; modul factic prezintă exclusiv date din surse publice cu atribuire.
      </p>
    </section>
  );
};
