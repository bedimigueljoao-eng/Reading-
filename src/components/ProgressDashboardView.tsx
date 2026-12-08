import { useMemo, useState } from "react";
import { Download, RotateCcw, Unlock } from "lucide-react";
import { LEVEL_ORDER, LEVELS_META } from "../data/levelsMeta";
import { ALL_STORIES, getStoriesByLevel, getStoryById } from "../data/allStories";
import { Story, UserProgress } from "../types/learning";

interface ProgressDashboardViewProps {
  progress: UserProgress;
  onOpenStory: (story: Story) => void;
  onToggleFreeExplore: () => void;
  onResetProgress: () => void;
}

export function ProgressDashboardView({
  progress,
  onOpenStory,
  onToggleFreeExplore,
  onResetProgress,
}: ProgressDashboardViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const completedList = useMemo(
    () =>
      Object.values(progress.completedStories)
        .filter((r) => r.score >= 70)
        .sort(
          (a, b) =>
            new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        ),
    [progress.completedStories]
  );

  const totalStoriesCount = ALL_STORIES.length;
  const accuracyPct =
    progress.totalExercisesSolved > 0
      ? Math.round(
          (progress.totalCorrectExercises / progress.totalExercisesSolved) * 100
        )
      : 0;

  const avgStoryScore =
    completedList.length > 0
      ? Math.round(
          completedList.reduce((acc, item) => acc + item.score, 0) /
            completedList.length
        )
      : 0;

  // Build last 7 days activity array
  const last7Days = useMemo(() => {
    const days: { label: string; stories: number; exercises: number; xp: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const key = `${y}-${m}-${day}`;
      const entry = progress.dailyActivity[key];
      const weekday = d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
      days.push({
        label: weekday,
        stories: entry?.storiesCompleted ?? 0,
        exercises: entry?.exercisesSolved ?? 0,
        xp: entry?.xpEarned ?? 0,
      });
    }
    return days;
  }, [progress.dailyActivity]);

  const maxDailyXp = Math.max(20, ...last7Days.map((d) => d.xp));

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lexis-reader-progresso.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900">
            Progresso e Estatísticas de Desempenho
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Acompanhe sua evolução do nível A1 ao C2, precisão nos exercícios e prática auditiva.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Backup
          </button>
        </div>
      </div>

      {/* 4 Primary KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Histórias Concluídas</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {completedList.length}{" "}
            <span className="text-sm font-normal text-slate-400">/ {totalStoriesCount}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Média de acerto: <span className="font-medium text-slate-800">{avgStoryScore}%</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Precisão nos Exercícios</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {accuracyPct}%
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {progress.totalCorrectExercises} de {progress.totalExercisesSolved} resolvidos
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Sessões de Escuta Nativa</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {progress.totalListeningSessions}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {Object.keys(progress.savedVocab).length} palavras salvas
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Sequência & Experiência</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {progress.streakDays} {progress.streakDays === 1 ? "dia" : "dias"}
          </div>
          <div className="mt-1 text-xs text-blue-700 font-medium tabular-nums">
            {progress.xp} XP acumulados
          </div>
        </div>
      </div>

      {/* Level Progression & 7-Day Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CEFR Mastery Matrix */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              Trilha de Níveis CEFR (A1 → C2)
            </h2>
            <span className="text-xs text-slate-500">
              Conclua 100% do nível para desbloquear o próximo
            </span>
          </div>

          <div className="space-y-4">
            {LEVEL_ORDER.map((lvl) => {
              const stories = getStoriesByLevel(lvl);
              const done = stories.filter(
                (s) => (progress.completedStories[s.id]?.score ?? 0) >= 70
              ).length;
              const pct = stories.length > 0 ? Math.round((done / stories.length) * 100) : 0;
              const unlocked =
                progress.unlockedLevels.includes(lvl) || progress.freeExploreMode;
              const meta = LEVELS_META[lvl];

              return (
                <div key={lvl} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {lvl} · {meta.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        ({unlocked ? "Desbloqueado" : "Bloqueado"})
                      </span>
                    </div>
                    <span className="text-xs font-mono text-slate-700 tabular-nums">
                      {done}/{stories.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        pct === 100 ? "bg-emerald-600" : "bg-blue-700"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Explorer Mode Switch */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-slate-900">
                Modo Pré-visualização Livre
              </div>
              <p className="text-xs text-slate-500">
                Permite abrir histórias de A2–C2 sem concluir todas as 50 histórias de A1 antes.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleFreeExplore}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                progress.freeExploreMode
                  ? "bg-blue-50 border-blue-300 text-blue-800"
                  : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Unlock className="w-3.5 h-3.5" />
              {progress.freeExploreMode ? "Livre Ativado" : "Desbloquear Todos"}
            </button>
          </div>
        </div>

        {/* 7-Day Activity Bar Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Atividade dos Últimos 7 Dias
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              XP diário obtido em escuta, leitura e exercícios
            </p>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-4 border-b border-slate-200 pb-2">
            {last7Days.map((day, idx) => {
              const heightPct = Math.max(4, Math.round((day.xp / maxDailyXp) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {day.xp > 0 ? day.xp : ""}
                  </span>
                  <div
                    className={`w-full max-w-[34px] rounded-t-md transition-all ${
                      day.xp > 0 ? "bg-blue-700" : "bg-slate-100"
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${day.label}: ${day.xp} XP, ${day.stories} histórias`}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            {last7Days.map((day, idx) => (
              <span key={idx} className="flex-1 text-center capitalize">
                {day.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Completed Stories History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Histórico Recente de Leituras
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {completedList.length} registradas
          </span>
        </div>

        {completedList.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Você ainda não concluiu nenhuma história. Abra uma história do Nível A1 e resolva os 4 exercícios para iniciar seu histórico.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {completedList.slice(0, 12).map((rec) => {
              const st = getStoryById(rec.storyId);
              if (!st) return null;
              return (
                <div
                  key={rec.storyId}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {st.level} · #{String(st.number).padStart(2, "0")} {st.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {st.titlePt} · {rec.attempts} {rec.attempts === 1 ? "tentativa" : "tentativas"}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        rec.score >= 90 ? "text-emerald-700" : "text-blue-700"
                      }`}
                    >
                      {rec.score}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenStory(st)}
                      className="text-xs font-medium text-slate-700 hover:text-blue-700 underline"
                    >
                      Revisar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reset Danger Zone */}
      <div className="flex items-center justify-end">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Zerar todo o progresso
          </button>
        ) : (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-200 text-xs">
            <span className="text-red-900 font-medium">
              Tem certeza? Isso apaga todas as estatísticas locais.
            </span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1 rounded bg-red-700 text-white font-medium hover:bg-red-800"
            >
              Confirmar
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
