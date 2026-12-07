import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Crown,
  Edit3,
  Info,
  PlusCircle,
  Trophy,
} from 'lucide-react';
import { GameRoute, LeaderboardEntry, PlayerProgress } from '../types/game';
import { BOT_LEADERBOARD, getRankForXp, RANKS } from '../data/ranksAndAchievements';
import { CalinCharacter } from '../components/CalinCharacter';
import { soundEngine } from '../utils/soundEngine';

interface HallOfFameViewProps {
  progress: PlayerProgress;
  onNavigate: (route: GameRoute) => void;
  onRenamePlayer: (name: string) => void;
  onSnapshotLocalProfile: () => void;
  onShowToast: (msg: string) => void;
}

type SortKey = 'xp' | 'bestArenaScore' | 'achievementsCount';

export const HallOfFameView: React.FC<HallOfFameViewProps> = ({
  progress,
  onNavigate,
  onRenamePlayer,
  onSnapshotLocalProfile,
  onShowToast,
}) => {
  const [sortBy, setSortBy] = useState<SortKey>('xp');
  const [showBots, setShowBots] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.playerName);

  const playerRank = getRankForXp(progress.xp);

  const entries = useMemo<LeaderboardEntry[]>(() => {
    const me: LeaderboardEntry = {
      id: 'current-player',
      name: progress.playerName,
      xp: progress.xp,
      rankLevel: playerRank.level,
      gamesPlayed: progress.gamesPlayed,
      bestArenaScore: progress.bestArenaScore,
      achievementsCount: progress.unlockedAchievements.length,
      isPlayer: true,
      motto: playerRank.subtitle,
    };

    const all = [
      me,
      ...progress.localProfiles.filter((p) => p.id !== 'current-player'),
      ...(showBots ? BOT_LEADERBOARD : []),
    ];

    return all.sort((a, b) => b[sortBy] - a[sortBy] || b.xp - a.xp);
  }, [progress, playerRank, sortBy, showBots]);

  const myPosition = entries.findIndex((e) => e.isPlayer) + 1;
  const top3 = entries.slice(0, 3);

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim().slice(0, 26);
    if (!cleaned) return;
    onRenamePlayer(cleaned);
    setEditingName(false);
    soundEngine.playPop(760);
    onShowToast(`Nume actualizat: ${cleaned}`);
  };

  return (
    <section className="mx-auto max-w-5xl px-3 pb-12 pt-3 sm:px-6">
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

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundEngine.playClick();
              setShowBots((b) => !b);
            }}
            className="rounded-xl border-2 border-[#140529] bg-[#24104f] px-3 py-1.5 text-xs font-black text-purple-100 hover:border-amber-300"
          >
            {showBots ? 'Ascunde boții satirici' : 'Arată boții satirici'}
          </button>
          <button
            onClick={() => {
              soundEngine.playAchievement();
              onSnapshotLocalProfile();
              onShowToast('Scor salvat în arhiva locală a Hall of Fame!');
            }}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-[#140529] bg-amber-400 px-3 py-1.5 text-xs font-black text-[#1f0a00] shadow-[0_3px_0_#140529] hover:brightness-110"
            title="Salvează o intrare cu scorul și numele actual în tabelul local"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Înscrie scorul
          </button>
        </div>
      </div>

      {/* Grand Divine Header */}
      <div className="cartoon-panel-gold p-5 text-center sm:p-7">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#140529] bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-4 py-1 text-xs font-black uppercase tracking-widest text-[#1f0a00]">
          <Crown className="h-4 w-4" /> PANTEONUL ILUMINĂRII <Crown className="h-4 w-4" />
        </div>
        <h1 className="title-gold-3d title-gold-stroke mt-2 text-3xl sm:text-5xl">
          HALL OF FAME DIVIN
        </h1>
        <p className="mt-1 text-xs font-bold text-amber-100/90 sm:text-sm">
          Locul tău actual: <span className="text-cyan-300 font-black">#{myPosition}</span> din{' '}
          {entries.length} •{' '}
          {editingName ? (
            <form onSubmit={saveName} className="mt-2 inline-flex items-center gap-1.5">
              <input
                type="text"
                maxLength={26}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="rounded-lg border-2 border-amber-300 bg-[#12062a] px-2.5 py-1 text-xs font-bold text-white focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-black text-[#1f0a00]"
              >
                OK
              </button>
            </form>
          ) : (
            <button
              onClick={() => {
                setNameDraft(progress.playerName);
                setEditingName(true);
              }}
              className="inline-flex items-center gap-1 text-amber-300 underline decoration-dotted hover:text-amber-200"
            >
              {progress.playerName} <Edit3 className="h-3 w-3" />
            </button>
          )}
        </p>

        {/* Hero Character + Top 3 Golden Podium */}
        <div className="mt-4 flex justify-center">
          <CalinCharacter
            expression="laugh"
            costume={progress.equippedCostume}
            rankLevel={playerRank.level}
            size="sm"
            haloBurst
          />
        </div>

        {top3.length > 0 && (
          <div className="mt-6 grid grid-cols-1 items-end gap-3 sm:grid-cols-3">
            {[top3[1], top3[0], top3[2]].map((item, visualIdx) => {
              if (!item) return <div key={visualIdx} className="hidden sm:block" />;
              const place = visualIdx === 1 ? 1 : visualIdx === 0 ? 2 : 3;
              const rInfo = RANKS[Math.min(6, Math.max(0, item.rankLevel - 1))];
              const medal = place === 1 ? '🥇' : place === 2 ? '🥈' : '🥉';
              const heightCls =
                place === 1
                  ? 'border-amber-300 bg-gradient-to-b from-amber-400/35 to-[#220b4c] sm:py-6 shadow-[0_0_28px_rgba(255,212,59,0.4)]'
                  : place === 2
                    ? 'border-slate-300 bg-gradient-to-b from-slate-300/20 to-[#1a0a3d] sm:py-4'
                    : 'border-orange-400 bg-gradient-to-b from-orange-400/20 to-[#1a0a3d] sm:py-3';
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border-[3px] p-3.5 text-center shadow-[0_6px_0_#140529] ${heightCls} ${
                    item.isPlayer ? 'ring-2 ring-cyan-300' : ''
                  }`}
                >
                  <div className="text-3xl">{medal}</div>
                  <div className="font-display mt-1 truncate text-sm font-black text-white sm:text-base">
                    {item.name}
                    {item.isPlayer && (
                      <span className="ml-1 rounded bg-cyan-300 px-1.5 py-0.5 text-[9px] text-[#041d29]">
                        TU
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-black uppercase text-amber-200">{rInfo.title}</div>
                  <div className="font-display mt-1.5 text-xl font-black text-amber-300">
                    {sortBy === 'xp' && `${item.xp.toLocaleString('ro-RO')} XP`}
                    {sortBy === 'bestArenaScore' && `${item.bestArenaScore.toLocaleString('ro-RO')} PTS`}
                    {sortBy === 'achievementsCount' && `${item.achievementsCount} insigne`}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sort Tabs */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {(
          [
            { key: 'xp', label: '⭐ XP Total' },
            { key: 'bestArenaScore', label: '🔥 Record Arenă 60s' },
            { key: 'achievementsCount', label: '🏆 Realizări' },
          ] as Array<{ key: SortKey; label: string }>
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              soundEngine.playClick();
              setSortBy(tab.key);
            }}
            className={`rounded-xl border-2 border-[#140529] px-4 py-2 text-xs font-black transition ${
              sortBy === tab.key
                ? 'bg-amber-400 text-[#1f0a00] shadow-[0_4px_0_#140529] scale-105'
                : 'bg-[#220d4a] text-purple-100 hover:bg-[#311666]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="cartoon-panel mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs sm:text-sm">
            <thead className="border-b-2 border-amber-300/35 bg-[#160736] text-[10px] font-black uppercase tracking-wider text-amber-300 sm:text-xs">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Jucător</th>
                <th className="px-4 py-3">Rang</th>
                <th className="px-4 py-3 text-right">XP</th>
                <th className="px-4 py-3 text-right">Jocuri</th>
                <th className="px-4 py-3 text-right">Best Arenă</th>
                <th className="px-4 py-3 text-right">Realizări</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-400/15 font-bold">
              {entries.map((entry, idx) => {
                const r = RANKS[Math.min(6, Math.max(0, entry.rankLevel - 1))];
                return (
                  <tr
                    key={entry.id}
                    className={
                      entry.isPlayer
                        ? 'bg-gradient-to-r from-cyan-500/20 via-amber-400/20 to-purple-500/20 text-white'
                        : 'hover:bg-white/5 text-purple-100'
                    }
                  >
                    <td className="px-4 py-3 font-display font-black text-amber-300">
                      {idx === 0 ? '👑 1' : idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white">{entry.name}</span>
                        {entry.isPlayer && (
                          <span className="rounded-md bg-cyan-300 px-1.5 py-0.5 text-[10px] font-black text-[#041d29]">
                            TU
                          </span>
                        )}
                      </div>
                      {entry.motto && (
                        <div className="text-[11px] font-semibold italic text-purple-200/70">
                          „{entry.motto}”
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${r.badgeColor} px-2.5 py-0.5 text-[10px] font-black text-[#140529]`}
                      >
                        Lv.{r.level} {r.title}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-display font-black text-amber-300">
                      {entry.xp.toLocaleString('ro-RO')}
                    </td>
                    <td className="px-4 py-3 text-right text-purple-200">{entry.gamesPlayed}</td>
                    <td className="px-4 py-3 text-right font-display font-black text-cyan-300">
                      {entry.bestArenaScore.toLocaleString('ro-RO')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-amber-200">
                        <Award className="h-3.5 w-3.5 text-amber-300" />
                        {entry.achievementsCount}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Clear Local Persistence Limitation Notice */}
      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-cyan-300/35 bg-[#0f163b]/85 p-3.5 text-xs font-bold text-cyan-100/90">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
        <p>
          <strong>Notă privind salvarea datelor:</strong> Nu este configurată o bază de date externă
          pe server, deci progresul tău, realizările și intrările din Hall of Fame sunt salvate{' '}
          <strong>local și persistent în acest browser</strong> (<code>localStorage</code>).
          Participanții marcați <em>(Bot)</em> sunt personaje fictive satirice pentru comparație.
        </p>
      </div>

      <div className="mt-5 flex justify-center">
        <button
          onClick={() => {
            soundEngine.playClick();
            onNavigate('arena');
          }}
          className="btn-game btn-game-rose px-7 py-3.5 text-sm sm:text-base"
        >
          <Trophy className="h-5 w-5" /> URCĂ ÎN CLASAMENT — JOACĂ ARENA 60s!
        </button>
      </div>
    </section>
  );
};
