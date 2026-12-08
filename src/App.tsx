/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from "react";
import { Award, ArrowRight, X } from "lucide-react";
import { ALL_STORIES, getStoriesByLevel } from "./data/allStories";
import { LEVELS_META } from "./data/levelsMeta";
import { useProgressStore } from "./hooks/useProgressStore";
import { CEFRLevel, Story } from "./types/learning";
import { StoryLibraryView } from "./components/StoryLibraryView";
import { StoryWorkspace } from "./components/StoryWorkspace";
import { MasteryHubView } from "./components/MasteryHubView";
import { VocabularyDeckView } from "./components/VocabularyDeckView";
import { ProgressDashboardView } from "./components/ProgressDashboardView";
import { PlacementModal } from "./components/PlacementModal";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { OfflineIndicator } from "./components/OfflineIndicator";

type ActiveView = "library" | "story" | "mastery" | "vocab" | "progress";

export function App() {
  const {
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
  } = useProgressStore();

  const [view, setView] = useState<ActiveView>("library");
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(
    progress.currentLevel
  );
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [showPlacement, setShowPlacement] = useState(false);

  const nextRecommendedStory = useMemo(() => {
    const levelList = getStoriesByLevel(progress.currentLevel);
    const pending = levelList.find(
      (s) => (progress.completedStories[s.id]?.score ?? 0) < 70
    );
    return pending ?? levelList[0] ?? ALL_STORIES[0];
  }, [progress.completedStories, progress.currentLevel]);

  const nextStoryInSequence = useMemo(() => {
    if (!activeStory) return undefined;
    const sameLevel = getStoriesByLevel(activeStory.level);
    const idx = sameLevel.findIndex((s) => s.id === activeStory.id);
    if (idx >= 0 && idx + 1 < sameLevel.length) {
      return sameLevel[idx + 1];
    }
    return undefined;
  }, [activeStory]);

  const handleOpenStory = (story: Story) => {
    setActiveStory(story);
    setView("story");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectLevel = (level: CEFRLevel) => {
    setSelectedLevel(level);
    if (progress.freeExploreMode || progress.unlockedLevels.includes(level)) {
      setCurrentLevel(level);
    }
  };

  const handleContinuePrimary = () => {
    if (nextRecommendedStory) {
      handleOpenStory(nextRecommendedStory);
    }
  };

  const handleExploreNewLevel = (level: CEFRLevel) => {
    setCurrentLevel(level);
    setSelectedLevel(level);
    dismissNewlyUnlocked();
    setView("library");
  };

  const navItems: { id: Exclude<ActiveView, "story">; label: string }[] = [
    { id: "library", label: "Histórias" },
    { id: "mastery", label: "Fala & Escrita" },
    { id: "vocab", label: "Vocabulário" },
    { id: "progress", label: "Progresso" },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      {/* 3-zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView("library")}
            className="text-lg font-bold tracking-tight text-slate-900 font-editorial whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lexis Reader
          </button>

          {/* Zone 2: Primary Navigation Links (Desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const active =
                view === item.id || (view === "story" && item.id === "library");
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? "border-slate-900 text-slate-900"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install + Primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleContinuePrimary}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continuar Leitura
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <nav
          aria-label="Navegação móvel"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-between gap-3 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active =
              view === item.id || (view === "story" && item.id === "library");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`text-xs font-semibold whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-md cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Level Unlocked Celebratory Banner */}
      {newlyUnlockedLevel && (
        <div className="bg-emerald-900 text-white border-b border-emerald-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm">
              <Award className="w-5 h-5 text-emerald-300 shrink-0" />
              <span>
                <strong>Parabéns!</strong> Você concluiu todas as histórias anteriores e desbloqueou o{" "}
                <strong>
                  Nível {newlyUnlockedLevel} ({LEVELS_META[newlyUnlockedLevel].name})
                </strong>
                .
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleExploreNewLevel(newlyUnlockedLevel)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-emerald-950 text-xs font-semibold hover:bg-emerald-50 whitespace-nowrap cursor-pointer"
              >
                <span>Explorar Nível {newlyUnlockedLevel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={dismissNewlyUnlocked}
                aria-label="Fechar aviso"
                className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {view === "library" && (
          <StoryLibraryView
            progress={progress}
            selectedLevel={selectedLevel}
            onSelectLevel={handleSelectLevel}
            onOpenStory={handleOpenStory}
            onOpenPlacement={() => setShowPlacement(true)}
            onGoToProgress={() => setView("progress")}
          />
        )}

        {view === "story" && activeStory && (
          <StoryWorkspace
            story={activeStory}
            nextStory={nextStoryInSequence}
            progress={progress}
            completionRecord={progress.completedStories[activeStory.id]}
            savedVocab={progress.savedVocab}
            onBack={() => setView("library")}
            onSelectStory={handleOpenStory}
            onCompleteStory={completeStory}
            onToggleVocab={toggleSavedVocab}
            onRecordListen={recordListeningSession}
            onUpdateAudioPrefs={setAudioPreferences}
          />
        )}

        {view === "mastery" && <MasteryHubView progress={progress} />}

        {view === "vocab" && (
          <VocabularyDeckView
            progress={progress}
            onToggleVocab={toggleSavedVocab}
            onMasterWord={incrementVocabMastery}
          />
        )}

        {view === "progress" && (
          <ProgressDashboardView
            progress={progress}
            onOpenStory={handleOpenStory}
            onToggleFreeExplore={toggleFreeExploreMode}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      {showPlacement && (
        <PlacementModal
          onClose={() => setShowPlacement(false)}
          onApplyLevel={(lvl) => {
            applyPlacementLevel(lvl);
            setSelectedLevel(lvl);
          }}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}

export default App;
