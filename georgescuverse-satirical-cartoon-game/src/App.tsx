import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AchievementDef,
  BackgroundThemeId,
  BurstKind,
  CostumeId,
  ExpressionId,
  GameRoute,
  PlayerProgress,
  RandomEventDef,
  RankInfo,
  SatireQuestion,
  SavedSpeech,
} from './types/game';
import {
  ACHIEVEMENTS,
  getRankForXp,
  RANDOM_EVENTS,
} from './data/ranksAndAchievements';
import {
  loadProgress,
  resetProgressStorage,
  saveProgress,
} from './utils/storage';
import { soundEngine } from './utils/soundEngine';
import { startSoundtrack, setSoundtrackMuted } from './utils/youtubeMusic';
import { HeavenlyBackdrop } from './components/HeavenlyBackdrop';
import { ParticleCanvas } from './components/ParticleCanvas';
import { TopHud } from './components/TopHud';
import { Overlays } from './components/Overlays';
import { HomeView } from './views/HomeView';
import { HubView } from './views/HubView';
import { CumArRaspundeView } from './views/CumArRaspundeView';
import { FactualQuizView } from './views/FactualQuizView';
import { TestulIluminariiView } from './views/TestulIluminariiView';
import { GeneratorView } from './views/GeneratorView';
import { ArenaSupremaView } from './views/ArenaSupremaView';
import { OracolView } from './views/OracolView';
import { HallOfFameView } from './views/HallOfFameView';
import { ProfilView } from './views/ProfilView';

function evaluateNewAchievements(
  p: PlayerProgress,
  extra?: { boostedSpeech?: boolean }
): AchievementDef[] {
  const rank = getRankForXp(p.xp);
  const owned = new Set(p.unlockedAchievements);
  const checks: Record<string, boolean> = {
    'prima-revelatie': p.totalCorrect >= 1,
    'conexiune-univers': p.bestStreak >= 5,
    'energie-cosmica-maxima': p.carpaticEnergy >= 1500,
    'apostolul-internetului': p.internetQuestionsCorrect >= 3,
    'stapanul-carpatilor': rank.level >= 3,
    'iluminare-accidentala': p.enlightenmentCompleted >= 1,
    'convins-de-halou': p.speechesGenerated >= 3 && p.oracleQuestionsAsked >= 2,
    'marele-arhitect': rank.level >= 5,
    'enciclopedia-factica': p.factualCorrectTotal >= 10,
    'orator-suprem': Boolean(extra?.boostedSpeech && p.speechesGenerated >= 1),
    'campionul-arenei': p.bestArenaScore >= 1000,
    'explorator-expresii': p.expressionsViewed.length >= 7,
  };
  return ACHIEVEMENTS.filter((a) => !owned.has(a.id) && checks[a.id]);
}

export function App() {
  const [route, setRoute] = useState<GameRoute>('home');
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [showIntroCurtain, setShowIntroCurtain] = useState(true);
  const [burstSignal, setBurstSignal] = useState<{ id: number; kind: BurstKind } | null>(null);
  const [shaking, setShaking] = useState(false);

  const [activeEvent, setActiveEvent] = useState<RandomEventDef | null>(null);
  const [activeAchievement, setActiveAchievement] = useState<AchievementDef | null>(null);
  const [levelUpRank, setLevelUpRank] = useState<RankInfo | null>(null);
  const [showSupremeModal, setShowSupremeModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // YouTube background soundtrack („Căline, Căline”) state
  const [musicState, setMusicState] = useState<
    'off' | 'loading' | 'playing' | 'needs-gesture' | 'restricted' | 'unavailable'
  >('off');
  const [musicErrorCode, setMusicErrorCode] = useState<number | null>(null);

  const prevRankLevelRef = useRef<number>(getRankForXp(progress.xp).level);
  const achQueueRef = useRef<AchievementDef[]>([]);
  const eventTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastEventTimeRef = useRef<number>(0);

  // Sync mute state on mount and updates
  useEffect(() => {
    soundEngine.setMuted(progress.muted);
  }, [progress.muted]);

  // Persist to localStorage on every update
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const triggerBurst = useCallback((kind: BurstKind) => {
    setBurstSignal({ id: Date.now() + Math.random(), kind });
  }, []);

  const triggerShake = useCallback(() => {
    setShaking(true);
    window.setTimeout(() => setShaking(false), 490);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  }, []);

  // Process achievement popup queue sequentially
  const enqueueAchievements = useCallback((list: AchievementDef[]) => {
    if (!list.length) return;
    achQueueRef.current.push(...list);
    setActiveAchievement((current) => {
      if (current) return current;
      const next = achQueueRef.current.shift() || null;
      if (next) soundEngine.playAchievement();
      return next;
    });
  }, []);

  useEffect(() => {
    if (!activeAchievement) return;
    const t = window.setTimeout(() => {
      const next = achQueueRef.current.shift() || null;
      if (next) soundEngine.playAchievement();
      setActiveAchievement(next);
    }, 4200);
    return () => window.clearTimeout(t);
  }, [activeAchievement]);

  // Central progress updater that also checks achievements & rank level-ups!
  const applyProgressUpdate = useCallback(
    (
      updater: (prev: PlayerProgress) => PlayerProgress,
      extra?: { boostedSpeech?: boolean }
    ) => {
      let newlyUnlocked: AchievementDef[] = [];
      let leveledUpTo: RankInfo | null = null;
      let hitSupreme = false;

      setProgress((prev) => {
        const beforeRank = getRankForXp(prev.xp);
        let next = updater(prev);

        // Evaluate newly earned achievements & add bonus XP
        newlyUnlocked = evaluateNewAchievements(next, extra);
        if (newlyUnlocked.length > 0) {
          const bonusXp = newlyUnlocked.reduce((sum, a) => sum + a.xpBonus, 0);
          next = {
            ...next,
            xp: next.xp + bonusXp,
            unlockedAchievements: [
              ...next.unlockedAchievements,
              ...newlyUnlocked.map((a) => a.id),
            ],
          };
        }

        const afterRank = getRankForXp(next.xp);
        if (afterRank.level > beforeRank.level) {
          leveledUpTo = afterRank;
          next = {
            ...next,
            equippedCostume: afterRank.costume,
            equippedBackground: afterRank.background,
          };
          if (afterRank.level === 7 && !next.seenSupremeTransformation) {
            hitSupreme = true;
            next = { ...next, seenSupremeTransformation: true };
          }
        }
        prevRankLevelRef.current = afterRank.level;
        return next;
      });

      window.setTimeout(() => {
        if (newlyUnlocked.length > 0) {
          enqueueAchievements(newlyUnlocked);
        }
        if (hitSupreme) {
          setShowSupremeModal(true);
          soundEngine.playSupremeTransformation();
          triggerBurst('supreme');
        } else if (leveledUpTo) {
          setLevelUpRank(leveledUpTo);
          soundEngine.playLevelUp();
          triggerBurst('supreme');
        }
      }, 280);
    },
    [enqueueAchievements, triggerBurst]
  );

  // Starts the YouTube background soundtrack („Căline, Căline”) when the
  // player enters the Quiz Show. Called from a user gesture (button click).
  const ensureSoundtrack = useCallback(() => {
    startSoundtrack((status, errorCode) => {
      if (status === 'playing') {
        setMusicState('playing');
        setMusicErrorCode(null);
        // The requested song is now the soundtrack — stop the procedural pad
        // so the two never play on top of each other.
        soundEngine.stopAmbient();
        setProgress((prev) => (prev.ambientMusic ? { ...prev, ambientMusic: false } : prev));
      } else if (status === 'restricted') {
        setMusicState('restricted');
        setMusicErrorCode(errorCode ?? null);
      } else if (status === 'unavailable') {
        setMusicState('unavailable');
        setMusicErrorCode(errorCode ?? null);
      } else if (status === 'needs-gesture') {
        setMusicState((prev) => (prev === 'restricted' || prev === 'unavailable' ? prev : 'needs-gesture'));
      } else if (status === 'loading') {
        setMusicState((prev) => (prev === 'playing' ? prev : 'loading'));
      }
    });
  }, []);

  const handleNavigate = useCallback(
    (nextRoute: GameRoute) => {
      soundEngine.stopArenaMusic();
      // The Quiz Show begins the moment the player leaves the intro screen —
      // start the background song then (user gesture = allowed playback).
      if (route === 'home' && nextRoute !== 'home') {
        ensureSoundtrack();
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route, ensureSoundtrack]
  );

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => {
      const nextMuted = !prev.muted;
      soundEngine.setMuted(nextMuted);
      // The same mute/unmute button also controls the background song.
      setSoundtrackMuted(nextMuted);
      if (!nextMuted && prev.ambientMusic && musicState !== 'playing') {
        soundEngine.startAmbient();
      }
      return { ...prev, muted: nextMuted };
    });
  }, [musicState]);

  const handleToggleAmbient = useCallback(() => {
    setProgress((prev) => {
      if (prev.muted) return prev;
      const nextAmb = !prev.ambientMusic;
      if (nextAmb) soundEngine.startAmbient();
      else soundEngine.stopAmbient();
      return { ...prev, ambientMusic: nextAmb };
    });
  }, []);

  const addViewedExpression = (list: ExpressionId[], id: ExpressionId): ExpressionId[] =>
    list.includes(id) ? list : [...list, id];

  const handleViewExpression = useCallback(
    (id: ExpressionId) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        expressionsViewed: addViewedExpression(prev.expressionsViewed, id),
      }));
    },
    [applyProgressUpdate]
  );

  // Funny random event during gameplay (~28% chance, min 16s cooldown)
  const handleMaybeRandomEvent = useCallback(() => {
    const now = Date.now();
    if (now - lastEventTimeRef.current < 16000) return;
    if (Math.random() > 0.28) return;
    lastEventTimeRef.current = now;
    const ev = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
    setActiveEvent(ev);
    soundEngine.playEvent();
    triggerBurst(ev.accent === 'cyan' ? 'cyan' : 'gold');
    applyProgressUpdate((prev) => ({
      ...prev,
      xp: prev.xp + ev.xpReward,
      carpaticEnergy: prev.carpaticEnergy + ev.energyReward,
      expressionsViewed: addViewedExpression(prev.expressionsViewed, ev.expression),
    }));
    if (eventTimerRef.current) window.clearTimeout(eventTimerRef.current);
    eventTimerRef.current = window.setTimeout(() => setActiveEvent(null), 4600);
  }, [applyProgressUpdate, triggerBurst]);

  const handleRecordSatireAnswer = useCallback(
    (opts: {
      correct: boolean;
      xp: number;
      energy: number;
      streak: number;
      tag?: SatireQuestion['tag'];
      expression: ExpressionId;
    }) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + opts.xp,
        carpaticEnergy: prev.carpaticEnergy + opts.energy,
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (opts.correct ? 1 : 0),
        wrongAnswersTotal: prev.wrongAnswersTotal + (opts.correct ? 0 : 1),
        bestStreak: Math.max(prev.bestStreak, opts.streak),
        internetQuestionsCorrect:
          prev.internetQuestionsCorrect + (opts.correct && opts.tag === 'internet' ? 1 : 0),
        expressionsViewed: addViewedExpression(prev.expressionsViewed, opts.expression),
      }));
    },
    [applyProgressUpdate]
  );

  const handleRecordFactualAnswer = useCallback(
    (correct: boolean, xp: number, streak: number, expression: ExpressionId) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + xp,
        carpaticEnergy: prev.carpaticEnergy + (correct ? 55 : 15),
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
        factualCorrectTotal: prev.factualCorrectTotal + (correct ? 1 : 0),
        wrongAnswersTotal: prev.wrongAnswersTotal + (correct ? 0 : 1),
        bestStreak: Math.max(prev.bestStreak, streak),
        expressionsViewed: addViewedExpression(prev.expressionsViewed, expression),
      }));
    },
    [applyProgressUpdate]
  );

  const handleFinishGame = useCallback(
    (bonusXp: number) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + bonusXp,
        gamesPlayed: prev.gamesPlayed + 1,
      }));
    },
    [applyProgressUpdate]
  );

  const handleEnlightenmentPick = useCallback(
    (xp: number, energy: number, expression: ExpressionId, isMaxMystic: boolean) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + xp,
        carpaticEnergy: prev.carpaticEnergy + energy,
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isMaxMystic ? 1 : 0),
        expressionsViewed: addViewedExpression(prev.expressionsViewed, expression),
      }));
    },
    [applyProgressUpdate]
  );

  const handleCompleteEnlightenment = useCallback(
    (bonusXp: number) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + bonusXp,
        gamesPlayed: prev.gamesPlayed + 1,
        enlightenmentCompleted: prev.enlightenmentCompleted + 1,
      }));
    },
    [applyProgressUpdate]
  );

  const handleSpeechGenerated = useCallback(
    (boosted: boolean, xp: number) => {
      applyProgressUpdate(
        (prev) => ({
          ...prev,
          xp: prev.xp + xp,
          carpaticEnergy: prev.carpaticEnergy + (boosted ? 90 : 60),
          speechesGenerated: prev.speechesGenerated + 1,
        }),
        { boostedSpeech: boosted }
      );
    },
    [applyProgressUpdate]
  );

  const handleSaveSpeech = useCallback((speech: SavedSpeech) => {
    setProgress((prev) => ({
      ...prev,
      savedSpeeches: [speech, ...prev.savedSpeeches].slice(0, 15),
    }));
  }, []);

  const handleDeleteSpeech = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedSpeeches: prev.savedSpeeches.filter((s) => s.id !== id),
    }));
  }, []);

  const handleArenaFinish = useCallback(
    (stats: {
      points: number;
      correct: number;
      answered: number;
      bestStreak: number;
      xpEarned: number;
    }) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + stats.xpEarned,
        carpaticEnergy: prev.carpaticEnergy + Math.round(stats.points * 0.25),
        gamesPlayed: prev.gamesPlayed + 1,
        totalCorrect: prev.totalCorrect + stats.correct,
        totalAnswered: prev.totalAnswered + stats.answered,
        bestStreak: Math.max(prev.bestStreak, stats.bestStreak),
        bestArenaScore: Math.max(prev.bestArenaScore, stats.points),
        bestArenaStreak: Math.max(prev.bestArenaStreak, stats.bestStreak),
      }));
    },
    [applyProgressUpdate]
  );

  const handleOracleAsked = useCallback(
    (expression: ExpressionId) => {
      applyProgressUpdate((prev) => ({
        ...prev,
        xp: prev.xp + 15,
        carpaticEnergy: prev.carpaticEnergy + 45,
        oracleQuestionsAsked: prev.oracleQuestionsAsked + 1,
        expressionsViewed: addViewedExpression(prev.expressionsViewed, expression),
      }));
    },
    [applyProgressUpdate]
  );

  const handleRenamePlayer = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, playerName: name }));
  }, []);

  const handleSnapshotLocalProfile = useCallback(() => {
    setProgress((prev) => {
      const rank = getRankForXp(prev.xp);
      const entry = {
        id: `local-${Date.now()}`,
        name: `${prev.playerName} (${new Date().toLocaleDateString('ro-RO', {
          day: '2-digit',
          month: '2-digit',
        })})`,
        xp: prev.xp,
        rankLevel: rank.level,
        gamesPlayed: prev.gamesPlayed,
        bestArenaScore: prev.bestArenaScore,
        achievementsCount: prev.unlockedAchievements.length,
        motto: 'Înscriere salvată local',
      };
      return {
        ...prev,
        localProfiles: [entry, ...prev.localProfiles].slice(0, 12),
      };
    });
  }, []);

  const handleEquipCostume = useCallback((costume: CostumeId) => {
    setProgress((prev) => ({ ...prev, equippedCostume: costume }));
  }, []);

  const handleEquipBackground = useCallback((bg: BackgroundThemeId) => {
    setProgress((prev) => ({ ...prev, equippedBackground: bg }));
  }, []);

  const handlePreviewSupreme = useCallback(() => {
    setShowSupremeModal(true);
    soundEngine.playSupremeTransformation();
    triggerBurst('supreme');
  }, [triggerBurst]);

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    prevRankLevelRef.current = 1;
    setProgress(fresh);
  }, []);

  const handleIntroFinished = useCallback(() => {
    setShowIntroCurtain(false);
  }, []);

  return (
    <div
      className={`relative min-h-screen w-full text-white ${
        shaking ? 'animate-screen-shake' : ''
      }`}
    >
      {/* Dynamic Animated Heavenly Carpathian Stage Backdrop */}
      <HeavenlyBackdrop
        theme={progress.equippedBackground}
        intense={route === 'home' || route === 'arena' || showSupremeModal}
      />

      {/* Full-Screen Golden Confetti, Sparks & Lightning Canvas */}
      <ParticleCanvas burstSignal={burstSignal} />

      {/* Persistent Glossy TV Game Show HUD */}
      <TopHud
        route={route}
        progress={progress}
        onNavigate={handleNavigate}
        onToggleMute={handleToggleMute}
        onToggleAmbient={handleToggleAmbient}
      />

      {/* Main Active Screen */}
      <main className="relative z-10 min-h-[calc(100vh-4.5rem)]">
        {route === 'home' && (
          <HomeView
            progress={progress}
            onNavigate={handleNavigate}
            onTriggerBurst={triggerBurst}
            onViewExpression={handleViewExpression}
            showIntroCurtain={showIntroCurtain}
            onIntroFinished={handleIntroFinished}
          />
        )}

        {route === 'hub' && (
          <HubView progress={progress} onNavigate={handleNavigate} />
        )}

        {route === 'cum-ar-raspunde' && (
          <CumArRaspundeView
            progress={progress}
            onNavigate={handleNavigate}
            onRecordAnswer={handleRecordSatireAnswer}
            onFinishGame={handleFinishGame}
            onMaybeRandomEvent={handleMaybeRandomEvent}
            onTriggerBurst={triggerBurst}
            onScreenShake={triggerShake}
            onShowToast={showToast}
          />
        )}

        {route === 'cat-de-mult-stii' && (
          <FactualQuizView
            progress={progress}
            onNavigate={handleNavigate}
            onRecordFactualAnswer={handleRecordFactualAnswer}
            onFinishGame={handleFinishGame}
            onTriggerBurst={triggerBurst}
            onShowToast={showToast}
          />
        )}

        {route === 'testul-iluminarii' && (
          <TestulIluminariiView
            progress={progress}
            onNavigate={handleNavigate}
            onAddProgress={handleEnlightenmentPick}
            onCompleteEnlightenment={handleCompleteEnlightenment}
            onMaybeRandomEvent={handleMaybeRandomEvent}
            onTriggerBurst={triggerBurst}
            onShowToast={showToast}
          />
        )}

        {route === 'generator' && (
          <GeneratorView
            progress={progress}
            onNavigate={handleNavigate}
            onSpeechGenerated={handleSpeechGenerated}
            onSaveSpeech={handleSaveSpeech}
            onDeleteSpeech={handleDeleteSpeech}
            onTriggerBurst={triggerBurst}
            onShowToast={showToast}
          />
        )}

        {route === 'arena' && (
          <ArenaSupremaView
            progress={progress}
            onNavigate={handleNavigate}
            onArenaFinish={handleArenaFinish}
            onTriggerBurst={triggerBurst}
            onScreenShake={triggerShake}
            onShowToast={showToast}
            soundtrackPlaying={musicState === 'playing'}
          />
        )}

        {route === 'oracol' && (
          <OracolView
            progress={progress}
            onNavigate={handleNavigate}
            onOracleAsked={handleOracleAsked}
            onTriggerBurst={triggerBurst}
            onShowToast={showToast}
          />
        )}

        {route === 'hall-of-fame' && (
          <HallOfFameView
            progress={progress}
            onNavigate={handleNavigate}
            onRenamePlayer={handleRenamePlayer}
            onSnapshotLocalProfile={handleSnapshotLocalProfile}
            onShowToast={showToast}
          />
        )}

        {route === 'profil' && (
          <ProfilView
            progress={progress}
            onNavigate={handleNavigate}
            onRenamePlayer={handleRenamePlayer}
            onEquipCostume={handleEquipCostume}
            onEquipBackground={handleEquipBackground}
            onViewExpression={handleViewExpression}
            onPreviewSupreme={handlePreviewSupreme}
            onResetProgress={handleResetProgress}
            onTriggerBurst={triggerBurst}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Honest background-soundtrack status UI (never pretends playback works) */}
      {(musicState === 'restricted' || musicState === 'unavailable') && (
        <div className="fixed bottom-4 left-4 z-50 w-[92vw] max-w-sm rounded-2xl border-[3px] border-rose-400 bg-[#2b0a22]/95 p-3.5 text-left shadow-[0_5px_0_#140529]">
          <div className="text-[11px] font-black uppercase tracking-wider text-rose-300">
            ⚠️ Coloana sonoră nu a pornit
          </div>
          <p className="mt-1 text-xs font-bold leading-snug text-rose-100">
            {musicState === 'restricted'
              ? `YouTube nu permite redarea melodiei „Căline, Căline” în afara platformei sale (cod eroare ${musicErrorCode ?? 'necunoscut'}). Melodia nu poate fi folosită ca fundal sonor aici — nu o înlocuim cu altă melodie.`
              : 'Playerul YouTube nu a putut fi încărcat (verifică conexiunea la internet sau disponibilitatea clipului). Melodia „Căline, Căline” nu a pornit — nu o înlocuim cu altă melodie.'}
          </p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => {
                setMusicState('off');
                ensureSoundtrack();
              }}
              className="rounded-lg border-2 border-[#140529] bg-amber-400 px-3 py-1 text-[11px] font-black text-[#1f0a00]"
            >
              Reîncearcă
            </button>
            <button
              onClick={() => setMusicState('off')}
              className="rounded-lg border-2 border-[#140529] bg-purple-800 px-3 py-1 text-[11px] font-black text-white"
            >
              Închide
            </button>
          </div>
        </div>
      )}

      {musicState === 'needs-gesture' && (
        <button
          onClick={ensureSoundtrack}
          className="btn-game btn-game-gold fixed bottom-4 left-4 z-50 px-4 py-2.5 text-xs sm:text-sm"
          title="Browserul cere o atingere pentru a porni sunetul"
        >
          ▶ Pornește coloana sonoră „Căline, Căline”
        </button>
      )}

      {/* Modals, Random Events, Achievement Popups & Rank 7 Transformation */}
      <Overlays
        activeEvent={activeEvent}
        onDismissEvent={() => setActiveEvent(null)}
        activeAchievement={activeAchievement}
        onDismissAchievement={() => setActiveAchievement(null)}
        levelUpRank={levelUpRank}
        onCloseLevelUp={() => {
          soundEngine.playClick();
          setLevelUpRank(null);
        }}
        showSupremeModal={showSupremeModal}
        onCloseSupremeModal={() => {
          soundEngine.playClick();
          setShowSupremeModal(false);
        }}
        toastMessage={toastMessage}
      />
    </div>
  );
}

export default App;
