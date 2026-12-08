import { useCallback, useEffect, useState } from "react";
import { LEVEL_ORDER } from "../data/levelsMeta";
import { getStoriesByLevel } from "../data/allStories";
import {
  CEFRLevel,
  Story,
  UserProgress,
  VocabItem,
} from "../types/learning";

const STORAGE_KEY = "lexis_reader_progress_v1";

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DEFAULT_PROGRESS: UserProgress = {
  currentLevel: "A1",
  unlockedLevels: ["A1"],
  freeExploreMode: false,
  completedStories: {},
  savedVocab: {},
  dailyActivity: {},
  xp: 0,
  totalListeningSessions: 0,
  totalExercisesSolved: 0,
  totalCorrectExercises: 0,
  streakDays: 0,
  lastActiveDate: null,
  preferredVoice: "Kore",
  preferredAudioMode: "neural",
  preferredAccent: "en-US",
};

function loadInitialProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const validLevel =
      parsed.currentLevel && LEVEL_ORDER.includes(parsed.currentLevel)
        ? parsed.currentLevel
        : DEFAULT_PROGRESS.currentLevel;
    const validUnlocked = Array.isArray(parsed.unlockedLevels)
      ? parsed.unlockedLevels.filter((l): l is CEFRLevel => LEVEL_ORDER.includes(l))
      : [];

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      currentLevel: validLevel,
      unlockedLevels: validUnlocked.length > 0 ? validUnlocked : ["A1"],
      completedStories:
        parsed.completedStories && typeof parsed.completedStories === "object"
          ? parsed.completedStories
          : {},
      savedVocab:
        parsed.savedVocab && typeof parsed.savedVocab === "object"
          ? parsed.savedVocab
          : {},
      dailyActivity:
        parsed.dailyActivity && typeof parsed.dailyActivity === "object"
          ? parsed.dailyActivity
          : {},
      preferredVoice: parsed.preferredVoice || DEFAULT_PROGRESS.preferredVoice,
      preferredAudioMode:
        parsed.preferredAudioMode === "neural" || parsed.preferredAudioMode === "browser"
          ? parsed.preferredAudioMode
          : DEFAULT_PROGRESS.preferredAudioMode,
      preferredAccent:
        parsed.preferredAccent === "en-US" || parsed.preferredAccent === "en-GB"
          ? parsed.preferredAccent
          : DEFAULT_PROGRESS.preferredAccent,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useProgressStore() {
  const [progress, setProgress] = useState<UserProgress>(loadInitialProgress);
  const [newlyUnlockedLevel, setNewlyUnlockedLevel] = useState<CEFRLevel | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress]);

  const computeNextStreak = (prev: UserProgress, today: string): number => {
    if (prev.lastActiveDate === today) return Math.max(1, prev.streakDays);
    if (prev.lastActiveDate === getYesterdayKey()) return prev.streakDays + 1;
    return 1;
  };

  const setCurrentLevel = useCallback((level: CEFRLevel) => {
    setProgress((prev) => ({ ...prev, currentLevel: level }));
  }, []);

  const setAudioPreferences = useCallback(
    (patch: Partial<Pick<UserProgress, "preferredVoice" | "preferredAudioMode" | "preferredAccent">>) => {
      setProgress((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const toggleFreeExploreMode = useCallback(() => {
    setProgress((prev) => ({ ...prev, freeExploreMode: !prev.freeExploreMode }));
  }, []);

  const recordListeningSession = useCallback((storyId?: string) => {
    const today = getTodayKey();
    setProgress((prev) => {
      const existingDay = prev.dailyActivity[today] ?? {
        date: today,
        storiesCompleted: 0,
        exercisesSolved: 0,
        listeningSessions: 0,
        xpEarned: 0,
      };
      const updatedStories = { ...prev.completedStories };
      if (storyId && updatedStories[storyId]) {
        updatedStories[storyId] = {
          ...updatedStories[storyId],
          listenedCount: updatedStories[storyId].listenedCount + 1,
        };
      }
      return {
        ...prev,
        completedStories: updatedStories,
        totalListeningSessions: prev.totalListeningSessions + 1,
        streakDays: computeNextStreak(prev, today),
        lastActiveDate: today,
        xp: prev.xp + 5,
        dailyActivity: {
          ...prev.dailyActivity,
          [today]: {
            ...existingDay,
            listeningSessions: existingDay.listeningSessions + 1,
            xpEarned: existingDay.xpEarned + 5,
          },
        },
      };
    });
  }, []);

  const completeStory = useCallback(
    (
      story: Story,
      score: number,
      totalExercises: number,
      correctExercises: number,
      writingDraft?: string
    ) => {
      const today = getTodayKey();
      let unlockedNext: CEFRLevel | null = null;

      setProgress((prev) => {
        const prevRecord = prev.completedStories[story.id];
        const isFirstCompletion = !prevRecord || prevRecord.score < 70;
        const passedNow = score >= 70;
        const bestScore = prevRecord ? Math.max(prevRecord.score, score) : score;
        const xpGain = passedNow ? (isFirstCompletion ? 40 + Math.round(score / 5) : 15) : 10;

        const nextCompleted = {
          ...prev.completedStories,
          [story.id]: {
            storyId: story.id,
            level: story.level,
            score: bestScore,
            attempts: (prevRecord?.attempts ?? 0) + 1,
            completedAt: new Date().toISOString(),
            listenedCount: prevRecord?.listenedCount ?? 0,
            writingDraft: writingDraft ?? prevRecord?.writingDraft,
          },
        };

        // Check if all stories of this level are passed (>= 70%)
        const levelStories = getStoriesByLevel(story.level);
        const allLevelDone =
          levelStories.length > 0 &&
          levelStories.every((s) => (nextCompleted[s.id]?.score ?? 0) >= 70);

        const nextUnlocked = [...prev.unlockedLevels];
        if (allLevelDone) {
          const idx = LEVEL_ORDER.indexOf(story.level);
          if (idx >= 0 && idx + 1 < LEVEL_ORDER.length) {
            const candidate = LEVEL_ORDER[idx + 1];
            if (!nextUnlocked.includes(candidate)) {
              nextUnlocked.push(candidate);
              unlockedNext = candidate;
            }
          }
        }

        const existingDay = prev.dailyActivity[today] ?? {
          date: today,
          storiesCompleted: 0,
          exercisesSolved: 0,
          listeningSessions: 0,
          xpEarned: 0,
        };

        return {
          ...prev,
          unlockedLevels: nextUnlocked,
          completedStories: nextCompleted,
          xp: prev.xp + xpGain,
          totalExercisesSolved: prev.totalExercisesSolved + totalExercises,
          totalCorrectExercises: prev.totalCorrectExercises + correctExercises,
          streakDays: computeNextStreak(prev, today),
          lastActiveDate: today,
          dailyActivity: {
            ...prev.dailyActivity,
            [today]: {
              ...existingDay,
              storiesCompleted:
                existingDay.storiesCompleted + (passedNow && isFirstCompletion ? 1 : 0),
              exercisesSolved: existingDay.exercisesSolved + totalExercises,
              xpEarned: existingDay.xpEarned + xpGain,
            },
          },
        };
      });

      if (unlockedNext) {
        setNewlyUnlockedLevel(unlockedNext);
      }
    },
    []
  );

  const toggleSavedVocab = useCallback((item: VocabItem, level: CEFRLevel) => {
    setProgress((prev) => {
      const key = item.word.toLowerCase();
      const next = { ...prev.savedVocab };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = {
          ...item,
          level,
          savedAt: new Date().toISOString(),
          masteryCount: 0,
        };
      }
      return { ...prev, savedVocab: next };
    });
  }, []);

  const incrementVocabMastery = useCallback((word: string) => {
    const key = word.toLowerCase();
    setProgress((prev) => {
      const entry = prev.savedVocab[key];
      if (!entry) return prev;
      return {
        ...prev,
        xp: prev.xp + 5,
        savedVocab: {
          ...prev.savedVocab,
          [key]: { ...entry, masteryCount: entry.masteryCount + 1 },
        },
      };
    });
  }, []);

  const applyPlacementLevel = useCallback((targetLevel: CEFRLevel) => {
    const idx = LEVEL_ORDER.indexOf(targetLevel);
    const levelsToUnlock = LEVEL_ORDER.slice(0, Math.max(1, idx + 1));
    setProgress((prev) => ({
      ...prev,
      currentLevel: targetLevel,
      unlockedLevels: Array.from(new Set([...prev.unlockedLevels, ...levelsToUnlock])),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    setNewlyUnlockedLevel(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const dismissNewlyUnlocked = useCallback(() => {
    setNewlyUnlockedLevel(null);
  }, []);

  return {
    progress,
    newlyUnlockedLevel,
    dismissNewlyUnlocked,
    setCurrentLevel,
    setAudioPreferences,
    toggleFreeExploreMode,
    recordListeningSession,
    completeStory,
    toggleSavedVocab,
    incrementVocabMastery,
    applyPlacementLevel,
    resetProgress,
  };
}
