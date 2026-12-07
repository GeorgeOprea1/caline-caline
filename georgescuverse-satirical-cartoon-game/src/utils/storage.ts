import { PlayerProgress } from '../types/game';

const STORAGE_KEY = 'georgescuverse_progress_v1';

export const DEFAULT_PROGRESS: PlayerProgress = {
  playerName: 'Călător Astral',
  xp: 0,
  carpaticEnergy: 100,
  gamesPlayed: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  bestStreak: 0,
  bestArenaScore: 0,
  bestArenaStreak: 0,
  factualCorrectTotal: 0,
  enlightenmentCompleted: 0,
  speechesGenerated: 0,
  oracleQuestionsAsked: 0,
  wrongAnswersTotal: 0,
  internetQuestionsCorrect: 0,
  expressionsViewed: ['serious'],
  unlockedAchievements: [],
  equippedCostume: 'classic',
  equippedBackground: 'carpathian-twilight',
  muted: false,
  ambientMusic: false,
  seenSupremeTransformation: false,
  savedSpeeches: [],
  localProfiles: [],
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      expressionsViewed: Array.isArray(parsed.expressionsViewed)
        ? parsed.expressionsViewed
        : ['serious'],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      savedSpeeches: Array.isArray(parsed.savedSpeeches) ? parsed.savedSpeeches : [],
      localProfiles: Array.isArray(parsed.localProfiles) ? parsed.localProfiles : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgressStorage(): PlayerProgress {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_PROGRESS };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function shareTextNativeOrCopy(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({
        title,
        text,
        url: window.location.href,
      });
      return 'shared';
    }
  } catch (err) {
    // If user canceled native share sheet, don't show error
    if ((err as Error)?.name === 'AbortError') return 'shared';
  }
  const copied = await copyTextToClipboard(`${text}\n\n— CĂLINE, CĂLINE! (${window.location.href})`);
  return copied ? 'copied' : 'failed';
}

export function speakRomanian(
  text: string,
  muted: boolean,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    // Strip stage directions in asterisks like *pauză dramatică*
    const clean = text.replace(/\*[^*]+\*/g, '... ');
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'ro-RO';
    utterance.rate = 0.88; // Solemn theatrical cadence
    utterance.pitch = 0.84; // Deeper dramatic baritone
    const voices = window.speechSynthesis.getVoices();
    const roVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ro'));
    if (roVoice) utterance.voice = roVoice;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopRomanianSpeech(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
