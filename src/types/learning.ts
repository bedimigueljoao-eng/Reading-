export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface StorySentence {
  en: string;
  pt: string;
  pronunciationNote?: string;
}

export interface VocabItem {
  word: string;
  ipa: string;
  pos: string;
  pt: string;
  example: string;
}

export type ExerciseType = "choice" | "fill" | "order" | "writing";

export interface ChoiceExercise {
  id: string;
  type: "choice";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FillExercise {
  id: string;
  type: "fill";
  promptBefore: string;
  promptAfter: string;
  hint: string;
  answer: string;
  acceptedAnswers?: string[];
  explanation: string;
}

export interface OrderExercise {
  id: string;
  type: "order";
  instruction: string;
  targetPt: string;
  words: string[];
  correctSentence: string;
  explanation: string;
}

export interface WritingExercise {
  id: string;
  type: "writing";
  instruction: string;
  requiredKeywords: string[];
  minWords: number;
  modelAnswer: string;
  explanation: string;
}

export type StoryExercise =
  | ChoiceExercise
  | FillExercise
  | OrderExercise
  | WritingExercise;

export interface Story {
  id: string;
  level: CEFRLevel;
  number: number;
  module: string;
  title: string;
  titlePt: string;
  readMinutes: number;
  sentences: StorySentence[];
  vocabulary: VocabItem[];
  grammarFocus: {
    title: string;
    rule: string;
    pitfall: string;
  };
  speakingFocus: {
    title: string;
    tip: string;
    shadowSentence: string;
    ipaHighlight: string;
  };
  writingFocus: {
    pattern: string;
    example: string;
  };
  exercises: StoryExercise[];
}

export interface LevelInfo {
  code: CEFRLevel;
  name: string;
  subtitle: string;
  description: string;
  targetStories: number;
  skillsSummary: string[];
  coverImage: string;
}

export interface CompletedStoryRecord {
  storyId: string;
  level: CEFRLevel;
  score: number; // 0 to 100
  attempts: number;
  completedAt: string; // ISO
  listenedCount: number;
  writingDraft?: string;
}

export interface SavedVocabEntry {
  word: string;
  ipa: string;
  pos: string;
  pt: string;
  example: string;
  level: CEFRLevel;
  savedAt: string;
  masteryCount: number;
}

export interface DailyActivityEntry {
  date: string; // YYYY-MM-DD
  storiesCompleted: number;
  exercisesSolved: number;
  listeningSessions: number;
  xpEarned: number;
}

export interface UserProgress {
  currentLevel: CEFRLevel;
  unlockedLevels: CEFRLevel[];
  freeExploreMode: boolean;
  completedStories: Record<string, CompletedStoryRecord>;
  savedVocab: Record<string, SavedVocabEntry>;
  dailyActivity: Record<string, DailyActivityEntry>;
  xp: number;
  totalListeningSessions: number;
  totalExercisesSolved: number;
  totalCorrectExercises: number;
  streakDays: number;
  lastActiveDate: string | null;
  preferredVoice: "Kore" | "Puck" | "Charon" | "Zephyr";
  preferredAudioMode: "neural" | "browser";
  preferredAccent: "en-US" | "en-GB";
}
