import { useMemo, useState } from "react";
import { Bookmark, RotateCw, Trash2, Volume2 } from "lucide-react";
import { ALL_STORIES } from "../data/allStories";
import { CEFRLevel, SavedVocabEntry, UserProgress, VocabItem } from "../types/learning";
import { useNativeAudio } from "../hooks/useNativeAudio";

interface VocabularyDeckViewProps {
  progress: UserProgress;
  onToggleVocab: (item: VocabItem, level: CEFRLevel) => void;
  onMasterWord: (word: string) => void;
}

export function VocabularyDeckView({
  progress,
  onToggleVocab,
  onMasterWord,
}: VocabularyDeckViewProps) {
  const [studyIndex, setStudyIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [studyMode, setStudyMode] = useState(false);

  const audio = useNativeAudio({
    mode: progress.preferredAudioMode,
    voice: progress.preferredVoice,
    accent: progress.preferredAccent,
    rate: 0.95,
  });

  const entries: SavedVocabEntry[] = useMemo(
    () =>
      Object.values(progress.savedVocab).sort(
        (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
      ),
    [progress.savedVocab]
  );

  const seedStarterVocab = () => {
    const starterStories = ALL_STORIES.filter((s) => s.level === "A1").slice(0, 2);
    for (const st of starterStories) {
      for (const v of st.vocabulary.slice(0, 3)) {
        if (!progress.savedVocab[v.word.toLowerCase()]) {
          onToggleVocab(v, "A1");
        }
      }
    }
  };

  const currentCard = entries[studyIndex % Math.max(1, entries.length)];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900">
            Caderno de Vocabulário
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {entries.length} {entries.length === 1 ? "palavra salva" : "palavras salvas"} das suas leituras para revisão ativa.
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setStudyMode((v) => !v);
              setFlipped(false);
              setStudyIndex(0);
            }}
            className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            {studyMode ? "Ver Lista Completa" : "Modo Flashcards"}
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <div className="mx-auto w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
            <Bookmark className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-slate-900">
              Seu caderno ainda está vazio
            </h2>
            <p className="text-sm text-slate-600">
              Enquanto lê qualquer história, clique no ícone de marcador ao lado das palavras-chave para salvá-las aqui e revisar com áudio.
            </p>
          </div>
          <button
            type="button"
            onClick={seedStarterVocab}
            className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-medium text-slate-800 transition-colors"
          >
            Carregar 6 palavras essenciais do Nível A1
          </button>
        </div>
      ) : studyMode && currentCard ? (
        <div className="max-w-xl mx-auto space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>
              Cartão {(studyIndex % entries.length) + 1} de {entries.length}
            </span>
            <span>Nível {currentCard.level} · Revisado {currentCard.masteryCount}x</span>
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            className="bg-white border border-slate-200 rounded-xl p-8 min-h-[250px] flex flex-col justify-between cursor-pointer hover:border-blue-300 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {flipped ? "Significado e Exemplo" : "Inglês & Fonética"}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  audio.speakWord(currentCard.word);
                }}
                className="p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition-colors"
                title="Ouvir pronúncia"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {!flipped ? (
              <div className="text-center py-6 space-y-2">
                <h2 className="text-3xl font-semibold text-slate-900">{currentCard.word}</h2>
                <p className="font-mono text-sm text-blue-700">{currentCard.ipa}</p>
                <p className="text-xs text-slate-400 pt-2">Clique para revelar a tradução</p>
              </div>
            ) : (
              <div className="text-center py-6 space-y-3">
                <h2 className="text-2xl font-semibold text-emerald-800">{currentCard.pt}</h2>
                <p className="text-xs text-slate-500">{currentCard.pos}</p>
                <p className="font-editorial text-base text-slate-700 italic">
                  “{currentCard.example}”
                </p>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <RotateCw className="w-3.5 h-3.5" />
              Toque para virar
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setStudyIndex((i) => (i + 1) % entries.length);
              }}
              className="flex-1 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
            >
              Revisar Depois
            </button>
            <button
              type="button"
              onClick={() => {
                onMasterWord(currentCard.word);
                setFlipped(false);
                setStudyIndex((i) => (i + 1) % entries.length);
              }}
              className="flex-1 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
            >
              Dominei (+5 XP)
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {entries.map((entry) => (
            <div
              key={entry.word}
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-base font-semibold text-slate-900">{entry.word}</span>
                  <span className="text-xs font-mono text-blue-700">{entry.ipa}</span>
                  <span className="text-xs text-slate-400">· Nível {entry.level}</span>
                </div>
                <p className="text-sm font-medium text-slate-700">{entry.pt}</p>
                <p className="text-xs text-slate-500 italic">“{entry.example}”</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => audio.speakWord(entry.word)}
                  className="p-2 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                  title="Ouvir palavra"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleVocab(entry, entry.level)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                  title="Remover"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
