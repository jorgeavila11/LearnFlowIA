import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_DISCIPLINES,
  INITIAL_FLASHCARDS,
  INITIAL_HISTORY,
  INITIAL_LESSONS,
  INITIAL_MEDALS,
  INITIAL_MINDMAPS,
  INITIAL_SCHEDULE,
  INITIAL_STATS,
} from '../data/initialData';
import type {
  AchievementMedal,
  AppRoute,
  Discipline,
  EvolutionEvent,
  FlashcardItem,
  LessonItem,
  MindMapData,
  ScheduleDay,
  StudentStats,
} from '../types/learning';

interface LearningState {
  stats: StudentStats;
  flashcards: FlashcardItem[];
  mindmaps: MindMapData[];
  activeMindMapId: string;
  lessons: LessonItem[];
  activeLessonId: string;
  schedule: ScheduleDay[];
  disciplines: Discipline[];
  medals: AchievementMedal[];
  history: EvolutionEvent[];
  dueBadgeCount: number;
}

interface LearningContextValue extends LearningState {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  awardXp: (amount: number, eventTitle: string, eventSubtitle: string, icon?: string, iconTone?: string) => void;
  rateFlashcard: (cardId: string, xp: number, intervalLabel: string) => void;
  addManualFlashcard: (q: string, a: string, tag?: string, lessonId?: string) => void;
  addGeneratedFlashcards: (cards: Array<{ tag: string; q: string; a: string }>, lessonId?: string) => void;
  updateMindMapNode: (
    mindmapId: string,
    nodeId: string,
    title: string,
    description: string,
    isCentral?: boolean,
  ) => void;
  addMindMap: (mindmap: MindMapData) => void;
  setActiveMindMapId: (id: string) => void;
  setActiveLessonId: (id: string) => void;
  completeScheduleDay: (dayNumber: number) => void;
  addDiscipline: (disc: Omit<Discipline, 'id' | 'activeLessons' | 'flashcardCount' | 'status'>) => void;
  publishLesson: (lesson: LessonItem, newCards?: FlashcardItem[], newMap?: MindMapData) => void;
  updateLessonQuizResult: (lessonId: string, correct: number, total: number) => void;
  addCustomQuizToLesson: (lessonId: string, questions: LessonItem['quizQuestions']) => void;
  openSummaryModal: boolean;
  setOpenSummaryModal: (open: boolean) => void;
}

const STORAGE_KEY = 'learnflow_ai_state_v1';

const defaultState: LearningState = {
  stats: INITIAL_STATS,
  flashcards: INITIAL_FLASHCARDS,
  mindmaps: INITIAL_MINDMAPS,
  activeMindMapId: INITIAL_MINDMAPS[0].id,
  lessons: INITIAL_LESSONS,
  activeLessonId: INITIAL_LESSONS[0].id,
  schedule: INITIAL_SCHEDULE,
  disciplines: INITIAL_DISCIPLINES,
  medals: INITIAL_MEDALS,
  history: INITIAL_HISTORY,
  dueBadgeCount: 12,
};

function loadInitialState(): LearningState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<LearningState>;
    return {
      ...defaultState,
      ...parsed,
      stats: { ...INITIAL_STATS, ...(parsed.stats || {}) },
    };
  } catch {
    return defaultState;
  }
}

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [state, setState] = useState<LearningState>(loadInitialState);
  const [openSummaryModal, setOpenSummaryModal] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const applyXpToStats = (prevStats: StudentStats, amount: number): StudentStats => {
    const nextXp = prevStats.xp + amount;
    let level = prevStats.level;
    let nextLevelXp = prevStats.nextLevelXp;
    while (nextXp >= nextLevelXp) {
      level += 1;
      nextLevelXp += 400;
    }
    return {
      ...prevStats,
      xp: nextXp,
      level,
      nextLevelXp,
      weeklyXp: prevStats.weeklyXp + amount,
    };
  };

  const awardXp = (
    amount: number,
    eventTitle: string,
    eventSubtitle: string,
    icon = 'bolt',
    iconTone = 'text-light-secondary',
  ) => {
    setState((prev) => {
      const nextStats = applyXpToStats(prev.stats, amount);
      const newEvent: EvolutionEvent = {
        id: `ev-${Date.now()}`,
        title: eventTitle,
        subtitle: eventSubtitle,
        xpDelta: amount,
        icon,
        iconTone,
      };
      return {
        ...prev,
        stats: nextStats,
        history: [newEvent, ...prev.history].slice(0, 20),
      };
    });
  };

  const rateFlashcard = (cardId: string, xp: number, intervalLabel: string) => {
    setState((prev) => {
      const nextStats = applyXpToStats(prev.stats, xp);
      nextStats.dailyFlashcardsDone = prev.stats.dailyFlashcardsDone + 1;
      nextStats.weeklyChallengeDone = Math.min(
        prev.stats.weeklyChallengeGoal,
        prev.stats.weeklyChallengeDone + (xp >= 20 ? 1 : 0),
      );
      nextStats.osiChallengeDone = Math.min(
        prev.stats.osiChallengeGoal,
        prev.stats.osiChallengeDone + (xp >= 20 ? 1 : 0),
      );
      if (xp >= 20) {
        nextStats.masteredCards = prev.stats.masteredCards + 1;
      }

      const updatedCards = prev.flashcards.map((c) =>
        c.id === cardId ? { ...c, intervalLabel } : c,
      );

      const newEvent: EvolutionEvent = {
        id: `ev-${Date.now()}`,
        title: 'Revisão de Flashcard',
        subtitle: `Agora • Agendado para ${intervalLabel}`,
        xpDelta: xp,
        icon: 'style',
        iconTone: 'text-light-secondary',
      };

      return {
        ...prev,
        stats: nextStats,
        flashcards: updatedCards,
        dueBadgeCount: Math.max(0, prev.dueBadgeCount - 1),
        history: [newEvent, ...prev.history].slice(0, 20),
      };
    });
  };

  const addManualFlashcard = (q: string, a: string, tag = 'Criado manualmente', lessonId?: string) => {
    setState((prev) => {
      const card: FlashcardItem = {
        id: `fc-${Date.now()}`,
        lessonId: lessonId || prev.activeLessonId,
        tag,
        q,
        a,
      };
      const isFromMap = tag.toLowerCase().includes('mapa');
      return {
        ...prev,
        flashcards: [...prev.flashcards, card],
        dueBadgeCount: prev.dueBadgeCount + 1,
        stats: isFromMap
          ? {
              ...prev.stats,
              mapCardChallengeDone: Math.min(
                prev.stats.mapCardChallengeGoal,
                prev.stats.mapCardChallengeDone + 1,
              ),
            }
          : prev.stats,
      };
    });
  };

  const addGeneratedFlashcards = (
    cards: Array<{ tag: string; q: string; a: string }>,
    lessonId?: string,
  ) => {
    setState((prev) => {
      const created: FlashcardItem[] = cards.map((c, idx) => ({
        id: `fc-ai-${Date.now()}-${idx}`,
        lessonId: lessonId || prev.activeLessonId,
        tag: c.tag,
        q: c.q,
        a: c.a,
      }));
      return {
        ...prev,
        flashcards: [...prev.flashcards, ...created],
        dueBadgeCount: prev.dueBadgeCount + created.length,
      };
    });
  };

  const updateMindMapNode = (
    mindmapId: string,
    nodeId: string,
    title: string,
    description: string,
    isCentral = false,
  ) => {
    setState((prev) => {
      const nextMaps = prev.mindmaps.map((m) => {
        if (m.id !== mindmapId) return m;
        if (isCentral) {
          return { ...m, centralTitle: title, centralDesc: description };
        }
        return {
          ...m,
          branches: m.branches.map((b) => {
            if (b.id === nodeId) {
              return { ...b, title, description };
            }
            return {
              ...b,
              nodes: b.nodes.map((n) => (n.id === nodeId ? { ...n, title, description } : n)),
            };
          }),
        };
      });
      const nextStats = applyXpToStats(prev.stats, 10);
      return {
        ...prev,
        mindmaps: nextMaps,
        stats: nextStats,
      };
    });
  };

  const addMindMap = (mindmap: MindMapData) => {
    setState((prev) => ({
      ...prev,
      mindmaps: [mindmap, ...prev.mindmaps],
      activeMindMapId: mindmap.id,
    }));
  };

  const setActiveMindMapId = (id: string) => {
    setState((prev) => ({ ...prev, activeMindMapId: id }));
  };

  const setActiveLessonId = (id: string) => {
    setState((prev) => {
      const lesson = prev.lessons.find((l) => l.id === id);
      return {
        ...prev,
        activeLessonId: id,
        activeMindMapId: lesson?.mindmapId || prev.activeMindMapId,
      };
    });
  };

  const completeScheduleDay = (dayNumber: number) => {
    setState((prev) => {
      const target = prev.schedule.find((d) => d.day === dayNumber);
      if (!target || target.done) return prev;
      const nextSchedule = prev.schedule.map((d) =>
        d.day === dayNumber ? { ...d, done: true } : d,
      );
      const nextStats = applyXpToStats(prev.stats, 25);
      nextStats.dailyMinutes = Math.min(nextStats.dailyGoalMinutes, nextStats.dailyMinutes + 15);
      const newEvent: EvolutionEvent = {
        id: `ev-${Date.now()}`,
        title: `Dia ${String(dayNumber).padStart(2, '0')} concluído`,
        subtitle: `Agora • ${target.subject} (${target.code})`,
        xpDelta: 25,
        icon: 'calendar_month',
        iconTone: 'text-success',
      };
      return {
        ...prev,
        schedule: nextSchedule,
        stats: nextStats,
        history: [newEvent, ...prev.history].slice(0, 20),
      };
    });
  };

  const addDiscipline = (
    disc: Omit<Discipline, 'id' | 'activeLessons' | 'flashcardCount' | 'status'>,
  ) => {
    setState((prev) => {
      const created: Discipline = {
        id: `disc-${Date.now()}`,
        ...disc,
        activeLessons: 0,
        flashcardCount: 0,
        status: 'Ativa',
      };
      return {
        ...prev,
        disciplines: [created, ...prev.disciplines],
      };
    });
  };

  const publishLesson = (
    lesson: LessonItem,
    newCards: FlashcardItem[] = [],
    newMap?: MindMapData,
  ) => {
    setState((prev) => {
      const nextMaps = newMap ? [newMap, ...prev.mindmaps] : prev.mindmaps;
      const nextCards = newCards.length > 0 ? [...prev.flashcards, ...newCards] : prev.flashcards;
      const nextDisciplines = prev.disciplines.map((d) =>
        d.name === lesson.subject
          ? {
              ...d,
              activeLessons: d.activeLessons + 1,
              flashcardCount: d.flashcardCount + newCards.length,
            }
          : d,
      );
      // Sync day in 35-day calendar if matching day number
      const dayMatch = lesson.dayLabel.match(/\d+/);
      const dayNum = dayMatch ? Number(dayMatch[0]) : null;
      const nextSchedule = dayNum
        ? prev.schedule.map((s) =>
            s.day === dayNum
              ? { ...s, subject: lesson.subject, lessonTitle: lesson.title }
              : s,
          )
        : prev.schedule;

      return {
        ...prev,
        lessons: [lesson, ...prev.lessons],
        activeLessonId: lesson.status === 'Publicado' ? lesson.id : prev.activeLessonId,
        mindmaps: nextMaps,
        activeMindMapId: newMap ? newMap.id : prev.activeMindMapId,
        flashcards: nextCards,
        dueBadgeCount: prev.dueBadgeCount + newCards.length,
        disciplines: nextDisciplines,
        schedule: nextSchedule,
      };
    });
  };

  const updateLessonQuizResult = (lessonId: string, correct: number, total: number) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l) =>
        l.id === lessonId ? { ...l, quizScore: { correct, total } } : l,
      ),
    }));
  };

  const addCustomQuizToLesson = (
    lessonId: string,
    questions: LessonItem['quizQuestions'],
  ) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l) =>
        l.id === lessonId ? { ...l, quizQuestions: questions } : l,
      ),
    }));
  };

  return (
    <LearningContext.Provider
      value={{
        ...state,
        route,
        setRoute,
        awardXp,
        rateFlashcard,
        addManualFlashcard,
        addGeneratedFlashcards,
        updateMindMapNode,
        addMindMap,
        setActiveMindMapId,
        setActiveLessonId,
        completeScheduleDay,
        addDiscipline,
        publishLesson,
        updateLessonQuizResult,
        addCustomQuizToLesson,
        openSummaryModal,
        setOpenSummaryModal,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
}
