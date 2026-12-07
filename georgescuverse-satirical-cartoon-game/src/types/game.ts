export type GameRoute =
  | 'home'
  | 'hub'
  | 'cum-ar-raspunde'
  | 'cat-de-mult-stii'
  | 'testul-iluminarii'
  | 'generator'
  | 'arena'
  | 'oracol'
  | 'hall-of-fame'
  | 'profil';

export type ExpressionId =
  | 'serious'
  | 'smile'
  | 'disappointed'
  | 'shocked'
  | 'eyes-closed'
  | 'heavens'
  | 'eyebrow'
  | 'laugh'
  | 'offended'
  | 'revelation';

export type CharacterReaction =
  | 'idle'
  | 'speaking'
  | 'joy'
  | 'shake'
  | 'levitate'
  | 'enter';

export type CostumeId =
  | 'classic'
  | 'spring-medal'
  | 'carpathian-wreath'
  | 'cosmic-shades'
  | 'truth-scepter'
  | 'cloud-wings'
  | 'supreme-crown';

export type BackgroundThemeId =
  | 'carpathian-twilight'
  | 'golden-bucegi'
  | 'omu-clouds'
  | 'cyan-nebula'
  | 'truth-temple'
  | 'carpathian-galaxy'
  | 'divine-supernova';

export interface ExpressionMeta {
  id: ExpressionId;
  label: string;
  image: string;
  sampleLine: string;
  unlockRank: number;
}

export interface RankInfo {
  level: number;
  title: string;
  subtitle: string;
  minXp: number;
  costume: CostumeId;
  costumeName: string;
  background: BackgroundThemeId;
  backgroundName: string;
  soundNote: string;
  unlockExpressionLabel: string;
  badgeColor: string;
  haloRings: number;
  glowColor: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  badgeType:
    | 'revelation'
    | 'universe'
    | 'energy'
    | 'router'
    | 'carpathians'
    | 'accidental'
    | 'halo'
    | 'architect'
    | 'facts'
    | 'orator'
    | 'arena'
    | 'expressions';
  xpBonus: number;
  secret?: boolean;
}

export interface SatireQuestion {
  id: number;
  category: string;
  question: string;
  options: string[];
  correctIndex: number; // Always tracks correct index inside `options` before runtime shuffle
  correctReaction: string;
  wrongReaction: string;
  correctExpression: ExpressionId;
  wrongExpression: ExpressionId;
  tag?: 'internet' | 'carpathians' | 'water' | 'everyday';
}

export type FactClassification =
  | 'Fapt verificat'
  | 'Document oficial'
  | 'Acuzație / Dosar în curs'
  | 'Dezbatere publică';

export interface FactualQuestion {
  id: number;
  topic: 'Biografie & Carieră' | 'Alegeri 2024–2025' | 'Program & Cărți' | 'Controverse & Dosare';
  question: string;
  options: string[];
  correctIndex: number;
  classification: FactClassification;
  source: string;
  explanation: string;
}

export interface EnlightenmentOption {
  text: string;
  mysticismScore: number; // 10, 40, 75, or 100 (most hilariously cosmic)
  comment: string;
}

export interface EnlightenmentQuestion {
  id: number;
  tier: 1 | 2 | 3;
  tierLabel: string;
  situation: string;
  question: string;
  options: EnlightenmentOption[];
}

export type SpeechTopicId =
  | 'dragoste'
  | 'bani'
  | 'politica'
  | 'mancare'
  | 'scoala'
  | 'relatii'
  | 'internet'
  | 'vecini'
  | 'trafic'
  | 'vreme'
  | 'sport'
  | 'cotidian';

export interface SpeechTopic {
  id: SpeechTopicId;
  label: string;
  emoji: string;
  accent: string;
}

export interface RandomEventDef {
  id: string;
  title: string;
  message: string;
  xpReward: number;
  energyReward: number;
  expression: ExpressionId;
  accent: 'gold' | 'cyan' | 'purple';
}

export interface SavedSpeech {
  id: string;
  topicLabel: string;
  customDetail?: string;
  text: string;
  divinity: number;
  absurdity: number;
  createdAt: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  rankLevel: number;
  gamesPlayed: number;
  bestArenaScore: number;
  achievementsCount: number;
  isPlayer?: boolean;
  isBot?: boolean;
  motto?: string;
}

export interface PlayerProgress {
  playerName: string;
  xp: number;
  carpaticEnergy: number;
  gamesPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
  bestStreak: number;
  bestArenaScore: number;
  bestArenaStreak: number;
  factualCorrectTotal: number;
  enlightenmentCompleted: number;
  speechesGenerated: number;
  oracleQuestionsAsked: number;
  wrongAnswersTotal: number;
  internetQuestionsCorrect: number;
  expressionsViewed: ExpressionId[];
  unlockedAchievements: string[];
  equippedCostume: CostumeId;
  equippedBackground: BackgroundThemeId;
  muted: boolean;
  ambientMusic: boolean;
  seenSupremeTransformation: boolean;
  savedSpeeches: SavedSpeech[];
  localProfiles: LeaderboardEntry[];
}

export type BurstKind = 'gold' | 'cyan' | 'supreme' | 'thunder';
