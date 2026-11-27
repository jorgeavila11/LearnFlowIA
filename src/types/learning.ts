export type AppRoute =
  | 'dashboard'
  | 'gamificacao'
  | 'mapas-mentais'
  | 'flashcards'
  | 'trilhas'
  | 'quizzes'
  | 'admin-conteudos'
  | 'admin-disciplinas';

export interface FlashcardItem {
  id: string;
  lessonId: string;
  tag: string;
  q: string;
  a: string;
  intervalLabel?: string;
  isCritical?: boolean;
}

export interface MindMapNode {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
}

export interface MindMapBranch {
  id: string;
  title: string;
  category: string;
  description: string;
  tone: 'blue' | 'amber' | 'green';
  badge?: string;
  nodes: MindMapNode[];
}

export interface MindMapData {
  id: string;
  lessonId: string;
  lessonLabel: string;
  title: string;
  centralTitle: string;
  centralCategory: string;
  centralDesc: string;
  branches: MindMapBranch[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topicTag: string;
}

export interface LessonSummary {
  headline: string;
  overview: string;
  readTime: string;
  keyPoints: string[];
}

export interface LessonItem {
  id: string;
  dayLabel: string;
  lessonLabel: string;
  subject: string;
  title: string;
  format: string;
  content: string;
  status: 'Publicado' | 'Agendado' | 'Rascunho';
  summary: LessonSummary;
  mindmapId: string;
  flashcardCount: number;
  quizScore?: { correct: number; total: number };
  quizQuestions: QuizQuestion[];
}

export interface ScheduleDay {
  day: number;
  subject: string;
  code: string;
  type: 'regular' | 'revision' | 'simulado';
  done: boolean;
  today?: boolean;
  lessonTitle?: string;
}

export interface Discipline {
  id: string;
  name: string;
  colorClass: string;
  plannedLessons: number;
  activeLessons: number;
  flashcardCount: number;
  description: string;
  status: 'Ativa' | 'Planejada';
}

export interface AchievementMedal {
  id: string;
  title: string;
  description: string;
  icon: string;
  tone: 'warning' | 'secondary' | 'success' | 'primary' | 'locked';
  unlocked: boolean;
  statusLabel: string;
}

export interface EvolutionEvent {
  id: string;
  title: string;
  subtitle: string;
  xpDelta: number;
  icon: string;
  iconTone: string;
}

export interface StudentStats {
  name: string;
  initials: string;
  xp: number;
  level: number;
  levelTitle: string;
  nextLevelXp: number;
  streakDays: number;
  recordStreak: number;
  weeklyXp: number;
  weeklyGoalXp: number;
  weeklyActiveDays: number;
  dailyMinutes: number;
  dailyGoalMinutes: number;
  dailyFlashcardsDone: number;
  dailyFlashcardsGoal: number;
  retentionRate: number;
  masteredCards: number;
  weeklyChallengeDone: number;
  weeklyChallengeGoal: number;
  osiChallengeDone: number;
  osiChallengeGoal: number;
  mapCardChallengeDone: number;
  mapCardChallengeGoal: number;
}
