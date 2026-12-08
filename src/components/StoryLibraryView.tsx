import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Lock,
  Search,
  Unlock,
} from "lucide-react";
import { LEVEL_ORDER, LEVELS_META } from "../data/levelsMeta";
import { ALL_STORIES, getStoriesByLevel } from "../data/allStories";
import { CEFRLevel, Story, UserProgress } from "../types/learning";

interface StoryLibraryViewProps {
  progress: UserProgress;
  selectedLevel: CEFRLevel;
  onSelectLevel: (level: CEFRLevel) => void;
  onOpenStory: (story: Story) => void;
  onOpenPlacement: () => void;
  onGoToProgress: () => void;
}

type StatusFilter = "all" | "pending" | "completed";

export function StoryLibraryView({
  progress,
  selectedLevel,
  onSelectLevel,
  onOpenStory,
  onOpenPlacement,
  onGoToProgress,
}: StoryLibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [heroImgError, setHeroImgError] = useState(false);
  const [levelImgError, setLevelImgError] = useState(false);

  const isLevelUnlocked = (level: CEFRLevel) =>
    progress.freeExploreMode || progress.unlockedLevels.includes(level);

  const levelStories = useMemo(
    () => getStoriesByLevel(selectedLevel),
    [selectedLevel]
  );

  const modules = useMemo(() => {
    const set = new Set<string>();
    for (const s of levelStories) {
      set.add(s.module);
    }
    return Array.from(set);
  }, [levelStories]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return levelStories.filter((story) => {
      const record = progress.completedStories[story.id];
      const isDone = Boolean(record && record.score >= 70);

      if (statusFilter === "completed" && !isDone) return false;
      if (statusFilter === "pending" && isDone) return false;
      if (moduleFilter !== "all" && story.module !== moduleFilter) return false;

      if (q) {
        const matchTitle =
          story.title.toLowerCase().includes(q) ||
          story.titlePt.toLowerCase().includes(q) ||
          story.module.toLowerCase().includes(q) ||
          story.vocabulary.some(
            (v) =>
              v.word.toLowerCase().includes(q) ||
              v.pt.toLowerCase().includes(q)
          );
        if (!matchTitle) return false;
      }
      return true;
    });
  }, [
    levelStories,
    moduleFilter,
    progress.completedStories,
    searchQuery,
    statusFilter,
  ]);

  const handleSelectLevel = (level: CEFRLevel) => {
    setModuleFilter("all");
    setSearchQuery("");
    setStatusFilter("all");
    setLevelImgError(false);
    onSelectLevel(level);
  };

  // Global metrics for the summary strip
  const totalCompletedCount = useMemo(
    () =>
      Object.values(progress.completedStories).filter((r) => r.score >= 70)
        .length,
    [progress.completedStories]
  );

  const accuracyPct =
    progress.totalExercisesSolved > 0
      ? Math.round(
          (progress.totalCorrectExercises / progress.totalExercisesSolved) * 100
        )
      : 0;

  const continueStory = useMemo(() => {
    const activeStories = getStoriesByLevel(progress.currentLevel);
    const firstPending = activeStories.find(
      (s) => (progress.completedStories[s.id]?.score ?? 0) < 70
    );
    return firstPending ?? activeStories[0] ?? ALL_STORIES[0];
  }, [progress.completedStories, progress.currentLevel]);

  const activeMeta = LEVELS_META[selectedLevel];
  const selectedUnlocked = isLevelUnlocked(selectedLevel);
  const selectedCompletedCount = levelStories.filter(
    (s) => (progress.completedStories[s.id]?.score ?? 0) >= 70
  ).length;
  const selectedProgressPct =
    levelStories.length > 0
      ? Math.round((selectedCompletedCount / levelStories.length) * 100)
      : 0;

  const prevLevelIndex = LEVEL_ORDER.indexOf(selectedLevel) - 1;
  const requiredPrevLevel =
    prevLevelIndex >= 0 ? LEVEL_ORDER[prevLevelIndex] : null;
  const requiredPrevStories = requiredPrevLevel
    ? getStoriesByLevel(requiredPrevLevel)
    : [];
  const requiredPrevDone = requiredPrevStories.filter(
    (s) => (progress.completedStories[s.id]?.score ?? 0) >= 70
  ).length;
  const requiredPrevRemaining = Math.max(
    0,
    requiredPrevStories.length - requiredPrevDone
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5 py-2">
          <div className="space-y-3">
            <span className="text-xs font-semibold text-blue-700">
              Trilha Completa CEFR · A1 ao C2
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-semibold tracking-tight text-slate-900 leading-[1.15] text-balance">
              Domine o Inglês Lendo, Ouvindo e Praticando Todos os Dias
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Avance por 122 histórias graduadas — incluindo 50 narrativas essenciais no nível A1 — com áudio nativo HD, tradução linha a linha, exercícios de fixação e guias completos de fala e escrita.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {continueStory && (
              <button
                type="button"
                onClick={() => onOpenStory(continueStory)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Continuar Nível {progress.currentLevel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenPlacement}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-slate-500" />
              <span>Teste de Nivelamento (A1–C2)</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-64 lg:h-full min-h-[250px] rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
            {!heroImgError ? (
              <img
                src={`${import.meta.env?.BASE_URL || "/"}src/assets/images/hero_reading_atelier_1796746294983.jpg`}
                alt="Mesa de estudos editorial com livros de inglês e fones de ouvido para leitura e escuta"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 text-slate-500">
                <span className="text-sm font-medium text-slate-700">
                  Atelier de Leitura & Escuta Ativa
                </span>
                <span className="text-xs mt-1">122 histórias · Áudio nativo · Níveis A1–C2</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Summary Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">
            Histórias Concluídas
          </div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {totalCompletedCount}
            <span className="text-sm font-normal text-slate-400">
              {" "}
              / {ALL_STORIES.length}
            </span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Nível Atual</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900">
            {progress.currentLevel} ·{" "}
            <span className="text-base font-medium text-slate-600">
              {LEVELS_META[progress.currentLevel].name}
            </span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">
            Precisão Média
          </div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {progress.totalExercisesSolved > 0 ? `${accuracyPct}%` : "—"}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">
            Sequência de Dias
          </div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {progress.streakDays}{" "}
            <span className="text-sm font-normal text-slate-500">
              {progress.streakDays === 1 ? "dia" : "dias"}
            </span>
          </div>
        </div>
      </section>

      {/* CEFR Level Selector */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Progressão por Nível CEFR
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Conclua as histórias de um nível com pelo menos 70% nos exercícios para liberar o próximo estágio.
            </p>
          </div>
          {progress.freeExploreMode && (
            <span className="text-xs font-medium text-blue-700">
              Modo Livre Ativo · Todos os níveis acessíveis
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {LEVEL_ORDER.map((lvl) => {
            const meta = LEVELS_META[lvl];
            const stories = getStoriesByLevel(lvl);
            const done = stories.filter(
              (s) => (progress.completedStories[s.id]?.score ?? 0) >= 70
            ).length;
            const unlocked = isLevelUnlocked(lvl);
            const isSelected = selectedLevel === lvl;

            return (
              <button
                key={lvl}
                type="button"
                onClick={() => handleSelectLevel(lvl)}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 border-slate-900 text-white"
                    : unlocked
                    ? "bg-white border-slate-200 text-slate-900 hover:border-slate-300"
                    : "bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold tracking-tight">
                    {lvl}
                  </span>
                  {unlocked ? (
                    <Unlock
                      className={`w-3.5 h-3.5 ${
                        isSelected ? "text-emerald-300" : "text-emerald-600"
                      }`}
                    />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
                <div
                  className={`text-xs font-medium mt-1 truncate ${
                    isSelected ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  {meta.name}
                </div>
                <div
                  className={`text-[11px] mt-2 tabular-nums ${
                    isSelected ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {done}/{stories.length} ·{" "}
                  {unlocked ? "Desbloqueado" : "Bloqueado"}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Level Overview Banner */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-4 bg-slate-100 min-h-[190px]">
          {!levelImgError ? (
            <img
              src={activeMeta.coverImage}
              alt={`Cenário de aprendizado do nível ${activeMeta.code} - ${activeMeta.name}`}
              referrerPolicy="no-referrer"
              onError={() => setLevelImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-slate-500">
              Nível {activeMeta.code} · {activeMeta.name}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-blue-700">
                Nível {activeMeta.code} · {activeMeta.name} ·{" "}
                {activeMeta.subtitle}
              </div>
              <div className="text-xs font-medium text-slate-600 tabular-nums">
                {selectedCompletedCount} de {levelStories.length} histórias concluídas ({selectedProgressPct}%)
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {activeMeta.description}
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {activeMeta.skillsSummary.map((skill) => (
                <li
                  key={skill}
                  className="text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 leading-snug"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-slate-900 transition-all duration-300"
                style={{ width: `${selectedProgressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Locked Level Notice (if applicable) */}
      {!selectedUnlocked && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
              <Lock className="w-4 h-4 text-amber-700" />
              <span>Nível {selectedLevel} bloqueado no modo sequencial</span>
            </div>
            <p className="text-sm text-amber-900">
              {requiredPrevLevel
                ? `Faltam ${requiredPrevRemaining} histórias do nível ${requiredPrevLevel} para desbloquear automaticamente o ${selectedLevel}. Você também pode fazer o teste de nivelamento ou ativar o Modo Livre em Progresso.`
                : "Complete as histórias anteriores ou faça o teste de nivelamento para liberar este nível."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPlacement}
              className="px-3.5 py-2 rounded-lg bg-amber-900 text-white text-xs font-semibold hover:bg-amber-800 whitespace-nowrap cursor-pointer"
            >
              Fazer Teste de Nivelamento
            </button>
            <button
              type="button"
              onClick={onGoToProgress}
              className="px-3.5 py-2 rounded-lg bg-white border border-amber-300 text-amber-950 text-xs font-semibold hover:bg-amber-50 whitespace-nowrap cursor-pointer"
            >
              Ativar Modo Livre
            </button>
          </div>
        </section>
      )}

      {/* Filter Bar + Story Cards */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por título, tema ou palavra..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              aria-label="Filtrar por módulo"
              className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-slate-400"
            >
              <option value="all">Todos os módulos ({levelStories.length})</option>
              {modules.map((mod) => (
                <option key={mod} value={mod}>
                  {mod}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              {(
                [
                  { id: "all", label: "Todas" },
                  { id: "pending", label: "Pendentes" },
                  { id: "completed", label: "Concluídas" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === tab.id
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredStories.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Nenhuma história encontrada com esses filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setModuleFilter("all");
                setStatusFilter("all");
              }}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStories.map((story) => {
              const record = progress.completedStories[story.id];
              const isDone = Boolean(record && record.score >= 70);
              const numLabel = String(story.number).padStart(2, "0");

              return (
                <article
                  key={story.id}
                  className={`bg-white border rounded-xl p-5 flex flex-col justify-between transition-colors ${
                    selectedUnlocked
                      ? "border-slate-200 hover:border-slate-400"
                      : "border-slate-200/70 opacity-75"
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-500 flex items-center justify-between gap-2">
                      <span className="truncate">
                        {story.module} · {story.readMinutes} min
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold tabular-nums shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {record.score}%
                        </span>
                      ) : (
                        <span className="text-slate-400 shrink-0">Pendente</span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-slate-900 leading-snug">
                        <span className="text-slate-400 font-normal tabular-nums mr-1.5">
                          #{numLabel}
                        </span>
                        {story.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {story.titlePt}
                      </p>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed pt-0.5">
                      {story.sentences[0]?.en}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 tabular-nums">
                      {story.exercises.length} exercícios ·{" "}
                      {story.vocabulary.length} termos
                    </span>
                    {selectedUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onOpenStory(story)}
                        className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                      >
                        <span>{isDone ? "Revisar" : "Ler e Praticar"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Lock className="w-3 h-3" />
                        <span>Bloqueado</span>
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
