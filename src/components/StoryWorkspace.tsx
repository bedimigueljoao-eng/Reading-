import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  CompletedStoryRecord,
  SavedVocabEntry,
  Story,
  StoryExercise,
  UserProgress,
  VocabItem,
} from "../types/learning";
import { AccentType, AudioMode, NeuralVoice, useNativeAudio } from "../hooks/useNativeAudio";

interface StoryWorkspaceProps {
  story: Story;
  nextStory?: Story;
  progress: UserProgress;
  completionRecord?: CompletedStoryRecord;
  savedVocab: Record<string, SavedVocabEntry>;
  onBack: () => void;
  onSelectStory: (story: Story) => void;
  onCompleteStory: (
    story: Story,
    score: number,
    totalExercises: number,
    correctExercises: number,
    writingDraft?: string
  ) => void;
  onToggleVocab: (item: VocabItem, level: Story["level"]) => void;
  onRecordListen: (storyId: string) => void;
  onUpdateAudioPrefs: (patch: {
    preferredAudioMode?: AudioMode;
    preferredVoice?: NeuralVoice;
    preferredAccent?: AccentType;
  }) => void;
}

type CompanionTab = "vocab" | "grammar" | "speaking" | "writing";

export function StoryWorkspace({
  story,
  nextStory,
  progress,
  completionRecord,
  savedVocab,
  onBack,
  onSelectStory,
  onCompleteStory,
  onToggleVocab,
  onRecordListen,
  onUpdateAudioPrefs,
}: StoryWorkspaceProps) {
  const [speed, setSpeed] = useState<number>(1.0);
  const [showTranslations, setShowTranslations] = useState<boolean>(true);
  const [blindListeningMode, setBlindListeningMode] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<"base" | "lg">("lg");
  const [activeTab, setActiveTab] = useState<CompanionTab>("vocab");

  // Exercise states keyed per story
  const [choiceAnswers, setChoiceAnswers] = useState<Record<string, number>>({});
  const [fillAnswers, setFillAnswers] = useState<Record<string, string>>({});
  const [orderSelected, setOrderSelected] = useState<Record<string, number[]>>({});
  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<{
    score: number;
    correctCount: number;
    details: Record<string, boolean>;
  } | null>(null);

  // Speaking shadowing voice recorder
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const audio = useNativeAudio({
    mode: progress.preferredAudioMode,
    voice: progress.preferredVoice,
    accent: progress.preferredAccent,
    rate: speed,
    onPlaybackStart: () => onRecordListen(story.id),
  });

  // Reset exercise state when switching story
  useEffect(() => {
    audio.stop();
    setChoiceAnswers({});
    setFillAnswers({});
    setOrderSelected({});
    setWritingAnswers({});
    setSubmitted(false);
    setLastResult(null);
    setBlindListeningMode(false);
    setRecordedAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setMicError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.id]);

  const sentenceTexts = useMemo(() => story.sentences.map((s) => s.en), [story.sentences]);

  const startShadowRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError("Seu navegador não suporta gravação de microfone.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError("Permissão de microfone negada ou dispositivo indisponível.");
    }
  };

  const stopShadowRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const evaluateExercise = (ex: StoryExercise): boolean => {
    if (ex.type === "choice") {
      return choiceAnswers[ex.id] === ex.correctIndex;
    }
    if (ex.type === "fill") {
      const val = (fillAnswers[ex.id] ?? "").trim().toLowerCase();
      const accepted = [ex.answer.toLowerCase(), ...(ex.acceptedAnswers ?? []).map((a) => a.toLowerCase())];
      return accepted.includes(val);
    }
    if (ex.type === "order") {
      const chosenIndices = orderSelected[ex.id] ?? [];
      const assembled = chosenIndices.map((idx) => ex.words[idx]).join(" ").trim();
      return assembled === ex.correctSentence;
    }
    if (ex.type === "writing") {
      const text = (writingAnswers[ex.id] ?? "").trim();
      const wordCount = text.split(/\s+/).filter(Boolean).length;
      const lower = text.toLowerCase();
      const hasKeywords = ex.requiredKeywords.every((kw) => lower.includes(kw.toLowerCase()));
      return wordCount >= ex.minWords && hasKeywords;
    }
    return false;
  };

  const handleSubmitExercises = () => {
    const details: Record<string, boolean> = {};
    let correctCount = 0;
    for (const ex of story.exercises) {
      const ok = evaluateExercise(ex);
      details[ex.id] = ok;
      if (ok) correctCount++;
    }
    const score = Math.round((correctCount / story.exercises.length) * 100);
    setSubmitted(true);
    setLastResult({ score, correctCount, details });

    const writingEx = story.exercises.find((e) => e.type === "writing");
    const draft = writingEx ? writingAnswers[writingEx.id] : undefined;
    onCompleteStory(story, score, story.exercises.length, correctCount, draft);
  };

  const handleRetryExercises = () => {
    setChoiceAnswers({});
    setFillAnswers({});
    setOrderSelected({});
    setWritingAnswers({});
    setSubmitted(false);
    setLastResult(null);
  };

  const allExercisesTouched = story.exercises.every((ex) => {
    if (ex.type === "choice") return choiceAnswers[ex.id] !== undefined;
    if (ex.type === "fill") return (fillAnswers[ex.id] ?? "").trim().length > 0;
    if (ex.type === "order") return (orderSelected[ex.id] ?? []).length === ex.words.length;
    if (ex.type === "writing") return (writingAnswers[ex.id] ?? "").trim().length > 0;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Top Story Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Nível {story.level}
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 tabular-nums">
          <span className="font-semibold text-slate-800">Nível {story.level}</span>
          <span aria-hidden="true">·</span>
          <span>História {String(story.number).padStart(2, "0")}</span>
          <span aria-hidden="true">·</span>
          <span>{story.module}</span>
          <span aria-hidden="true">·</span>
          <span>{story.readMinutes} min</span>
          {completionRecord && completionRecord.score >= 70 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-emerald-700">
                Concluída ({completionRecord.score}%)
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main 2-Zone Editorial Stage */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT STAGE: Audio Player + Reader + Exercises (7 cols on lg -> ~60%) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Story Title */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
              {story.title}
            </h1>
            <p className="mt-1 text-base text-slate-500">{story.titlePt}</p>
          </div>

          {/* Native Audio Studio Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => (audio.isPlaying ? audio.stop() : audio.playStory(sentenceTexts))}
                  disabled={audio.isLoading}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium transition-colors whitespace-nowrap"
                >
                  {audio.isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : audio.isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {audio.isLoading
                    ? "Gerando áudio..."
                    : audio.isPlaying
                      ? "Pausar História"
                      : "Ouvir História Completa"}
                </button>

                {audio.isPlaying && (
                  <button
                    type="button"
                    onClick={audio.stop}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Parar
                  </button>
                )}
              </div>

              {/* Engine Segmented Switch */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    audio.stop();
                    onUpdateAudioPrefs({ preferredAudioMode: "neural" });
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    progress.preferredAudioMode === "neural"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Voz Nativa HD
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audio.stop();
                    onUpdateAudioPrefs({ preferredAudioMode: "browser" });
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    progress.preferredAudioMode === "browser"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Sincronizado
                </button>
              </div>
            </div>

            {/* Secondary Controls: Voice / Accent / Speed / Reading Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                {progress.preferredAudioMode === "neural" ? (
                  <label className="flex items-center gap-2 text-slate-600">
                    <span>Narrador:</span>
                    <select
                      value={progress.preferredVoice}
                      onChange={(e) =>
                        onUpdateAudioPrefs({
                          preferredVoice: e.target.value as NeuralVoice,
                        })
                      }
                      className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="Kore">Claire (Feminina, Clara)</option>
                      <option value="Puck">Liam (Masculino, Jovem)</option>
                      <option value="Charon">Arthur (Masculino, Grave)</option>
                      <option value="Zephyr">Maya (Feminina, Expressiva)</option>
                    </select>
                  </label>
                ) : (
                  <label className="flex items-center gap-2 text-slate-600">
                    <span>Sotaque:</span>
                    <select
                      value={progress.preferredAccent}
                      onChange={(e) =>
                        onUpdateAudioPrefs({
                          preferredAccent: e.target.value as AccentType,
                        })
                      }
                      className="bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="en-US">Inglês Americano (US)</option>
                      <option value="en-GB">Inglês Britânico (UK)</option>
                    </select>
                  </label>
                )}

                <div className="flex items-center gap-1">
                  <span className="text-slate-500 mr-1">Velocidade:</span>
                  {[0.75, 0.85, 1.0, 1.15].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSpeed(r)}
                      className={`px-2 py-1 rounded tabular-nums font-medium transition-colors ${
                        speed === r
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlindListeningMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap ${
                    blindListeningMode
                      ? "bg-amber-50 border-amber-300 text-amber-800 font-medium"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {blindListeningMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {blindListeningMode ? "Mostrar Texto" : "Modo Só Áudio"}
                </button>
              </div>
            </div>

            {audio.errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex flex-wrap items-center justify-between gap-2">
                <span>{audio.errorMsg}</span>
                <button
                  type="button"
                  onClick={() => {
                    audio.clearError();
                    onUpdateAudioPrefs({ preferredAudioMode: "browser" });
                  }}
                  className="px-2.5 py-1 rounded bg-white border border-red-300 text-red-900 font-medium hover:bg-red-100 transition-colors"
                >
                  Usar Modo Sincronizado
                </button>
              </div>
            )}
          </div>

          {/* Interactive Story Reader */}
          <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
              <span className="text-xs text-slate-500">
                Clique em qualquer frase para ouvir a pronúncia isolada
              </span>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowTranslations((v) => !v)}
                  className="text-blue-700 hover:text-blue-900 font-medium transition-colors"
                >
                  {showTranslations ? "Ocultar tradução" : "Mostrar tradução"}
                </button>
                <span className="text-slate-300" aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={() => setFontSize((f) => (f === "base" ? "lg" : "base"))}
                  className="text-slate-600 hover:text-slate-900 font-medium transition-colors"
                >
                  Texto {fontSize === "lg" ? "menor" : "maior"}
                </button>
              </div>
            </div>

            <div className="space-y-5">
              {story.sentences.map((sent, idx) => {
                const isActive = audio.activeSentenceIndex === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => audio.playSentence(sentenceTexts, idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        audio.playSentence(sentenceTexts, idx);
                      }
                    }}
                    className={`group rounded-lg p-3 -mx-3 cursor-pointer transition-colors ${
                      isActive
                        ? "bg-blue-50 ring-1 ring-blue-200"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 shrink-0 p-1.5 rounded-md transition-colors ${
                          isActive
                            ? "bg-blue-700 text-white"
                            : "bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-700"
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-editorial leading-relaxed text-slate-900 transition-all ${
                            fontSize === "lg" ? "text-lg sm:text-[19px]" : "text-base"
                          } ${blindListeningMode ? "blur-sm select-none group-hover:blur-none" : ""}`}
                        >
                          {sent.en}
                        </p>
                        {showTranslations && !blindListeningMode && (
                          <p className="mt-1 text-sm text-slate-500 leading-relaxed">
                            {sent.pt}
                          </p>
                        )}
                        {sent.pronunciationNote && !blindListeningMode && (
                          <p className="mt-1.5 text-xs font-mono text-blue-700">
                            Dica de escuta: {sent.pronunciationNote}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Post-Story Exercises Section */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Exercícios da História
                </h2>
                <p className="text-sm text-slate-500">
                  Resolva os 4 desafios (mínimo 70% de acerto para concluir esta história)
                </p>
              </div>
              {submitted && lastResult && (
                <div className="text-right tabular-nums">
                  <div
                    className={`text-lg font-bold ${
                      lastResult.score >= 70 ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {lastResult.score}% ({lastResult.correctCount}/{story.exercises.length})
                  </div>
                  <div className="text-xs text-slate-500">
                    {lastResult.score >= 70 ? "História concluída" : "Tente novamente para passar"}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {story.exercises.map((ex, exIdx) => {
                const isRight = submitted ? lastResult?.details[ex.id] : undefined;
                return (
                  <div
                    key={ex.id}
                    className="pb-6 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        Exercício {exIdx + 1} ·{" "}
                        {ex.type === "choice"
                          ? "Compreensão"
                          : ex.type === "fill"
                            ? "Gramática & Lacuna"
                            : ex.type === "order"
                              ? "Ordem das Palavras"
                              : "Prática de Escrita"}
                      </span>
                      {submitted && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            isRight ? "text-emerald-700" : "text-red-700"
                          }`}
                        >
                          {isRight ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Correto
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" /> Revisar
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    {ex.type === "choice" && (
                      <div className="space-y-2.5">
                        <p className="text-sm sm:text-base font-medium text-slate-900">
                          {ex.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {ex.options.map((opt, optIdx) => {
                            const selected = choiceAnswers[ex.id] === optIdx;
                            const showCorrect = submitted && optIdx === ex.correctIndex;
                            const showWrong = submitted && selected && optIdx !== ex.correctIndex;
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={submitted}
                                onClick={() =>
                                  setChoiceAnswers((prev) => ({ ...prev, [ex.id]: optIdx }))
                                }
                                className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                                  showCorrect
                                    ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium"
                                    : showWrong
                                      ? "bg-red-50 border-red-400 text-red-900"
                                      : selected
                                        ? "bg-blue-50 border-blue-600 text-blue-900 font-medium"
                                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {ex.type === "fill" && (
                      <div className="space-y-2">
                        <p className="text-sm sm:text-base text-slate-900 leading-relaxed">
                          {ex.promptBefore}{" "}
                          <input
                            type="text"
                            disabled={submitted}
                            value={fillAnswers[ex.id] ?? ""}
                            onChange={(e) =>
                              setFillAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))
                            }
                            placeholder="..."
                            className={`inline-block w-36 px-2.5 py-1 mx-1 rounded-md border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                              submitted
                                ? isRight
                                  ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                                  : "bg-red-50 border-red-400 text-red-900"
                                : "bg-slate-50 border-slate-300 text-slate-900"
                            }`}
                          />{" "}
                          {ex.promptAfter}
                        </p>
                        <p className="text-xs text-slate-500">Dica: {ex.hint}</p>
                        {submitted && !isRight && (
                          <p className="text-xs font-medium text-emerald-800">
                            Resposta esperada: <span className="font-mono">{ex.answer}</span>
                          </p>
                        )}
                      </div>
                    )}

                    {ex.type === "order" && (
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{ex.instruction}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Em português: “{ex.targetPt}”
                          </p>
                        </div>

                        {/* Assembled Zone */}
                        <div className="min-h-12 p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap gap-2 items-center">
                          {(orderSelected[ex.id] ?? []).length === 0 ? (
                            <span className="text-xs text-slate-400">
                              Clique nas palavras abaixo na ordem correta...
                            </span>
                          ) : (
                            (orderSelected[ex.id] ?? []).map((wordIdx, pos) => (
                              <button
                                key={`${wordIdx}-${pos}`}
                                type="button"
                                disabled={submitted}
                                onClick={() =>
                                  setOrderSelected((prev) => ({
                                    ...prev,
                                    [ex.id]: (prev[ex.id] ?? []).filter((_, i) => i !== pos),
                                  }))
                                }
                                className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-sm font-medium text-slate-800 hover:border-red-300 transition-colors"
                              >
                                {ex.words[wordIdx]}
                              </button>
                            ))
                          )}
                        </div>

                        {/* Available Words */}
                        <div className="flex flex-wrap gap-2">
                          {ex.words.map((word, wIdx) => {
                            const used = (orderSelected[ex.id] ?? []).includes(wIdx);
                            return (
                              <button
                                key={wIdx}
                                type="button"
                                disabled={submitted || used}
                                onClick={() =>
                                  setOrderSelected((prev) => ({
                                    ...prev,
                                    [ex.id]: [...(prev[ex.id] ?? []), wIdx],
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-md border text-sm transition-colors ${
                                  used
                                    ? "bg-slate-100 border-slate-100 text-slate-300 cursor-default"
                                    : "bg-white border-slate-200 text-slate-800 hover:bg-blue-50 hover:border-blue-300"
                                }`}
                              >
                                {word}
                              </button>
                            );
                          })}
                        </div>

                        {submitted && !isRight && (
                          <p className="text-xs font-medium text-emerald-800">
                            Frase correta: <span className="font-mono">{ex.correctSentence}</span>
                          </p>
                        )}
                      </div>
                    )}

                    {ex.type === "writing" && (
                      <div className="space-y-2.5">
                        <p className="text-sm font-medium text-slate-900">{ex.instruction}</p>
                        <p className="text-xs text-slate-500">
                          Inclua: <span className="font-mono text-slate-700">{ex.requiredKeywords.join(", ")}</span> · mínimo {ex.minWords} palavras
                        </p>
                        <textarea
                          rows={2}
                          disabled={submitted}
                          value={writingAnswers[ex.id] ?? ""}
                          onChange={(e) =>
                            setWritingAnswers((prev) => ({ ...prev, [ex.id]: e.target.value }))
                          }
                          placeholder="Escreva sua frase em inglês aqui..."
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                        {submitted && (
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                            <p className="font-semibold text-slate-800">
                              Modelo sugerido: <span className="font-normal font-editorial text-sm">{ex.modelAnswer}</span>
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {submitted && (
                      <p className="text-xs text-slate-600 bg-slate-50 rounded-md px-3 py-2">
                        {ex.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              {!submitted ? (
                <button
                  type="button"
                  disabled={!allExercisesTouched}
                  onClick={handleSubmitExercises}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-sm font-medium transition-colors"
                >
                  Verificar Respostas
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRetryExercises}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Refazer Exercícios
                  </button>
                  {nextStory && (
                    <button
                      type="button"
                      onClick={() => onSelectStory(nextStory)}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors"
                    >
                      Próxima História: {nextStory.number}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
              {!submitted && !allExercisesTouched && (
                <span className="text-xs text-slate-500">
                  Responda todos os 4 exercícios para finalizar a história.
                </span>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COMPANION DECK: Vocab / Grammar / Speaking Shadowing / Writing (5 cols on lg) */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5 lg:sticky lg:top-6">
          {/* Segmented Companion Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: "vocab", label: "Vocabulário" },
                { id: "grammar", label: "Gramática" },
                { id: "speaking", label: "Fala" },
                { id: "writing", label: "Escrita" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "vocab" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Palavras-chave desta história
                </h3>
                <span className="text-xs text-slate-500">Clique para ouvir ou salvar</span>
              </div>
              <div className="divide-y divide-slate-100">
                {story.vocabulary.map((item) => {
                  const isSaved = Boolean(savedVocab[item.word.toLowerCase()]);
                  return (
                    <div key={item.word} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-base font-semibold text-slate-900">
                            {item.word}
                          </span>
                          <span className="text-xs font-mono text-blue-700">{item.ipa}</span>
                          <span className="text-xs text-slate-400">{item.pos}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => audio.speakWord(item.word)}
                            title="Ouvir palavra"
                            className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleVocab(item, story.level)}
                            title={isSaved ? "Remover do caderno" : "Salvar no caderno"}
                            className={`p-1.5 rounded-md transition-colors ${
                              isSaved
                                ? "text-emerald-700 bg-emerald-50"
                                : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="w-4 h-4" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-slate-700">{item.pt}</p>
                      <p className="text-xs text-slate-500 italic">“{item.example}”</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "grammar" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {story.grammarFocus.title}
                </h3>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {story.grammarFocus.rule}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 space-y-1">
                <span className="text-xs font-semibold text-amber-900">
                  Atenção — Erro comum para evitar
                </span>
                <p className="text-xs text-amber-800 leading-relaxed">
                  {story.grammarFocus.pitfall}
                </p>
              </div>
            </div>
          )}

          {activeTab === "speaking" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {story.speakingFocus.title}
                </h3>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                  {story.speakingFocus.tip}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    Frase para Shadowing (Ouça e repita)
                  </span>
                  <button
                    type="button"
                    onClick={() => audio.speakWord(story.speakingFocus.shadowSentence)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Ouvir modelo
                  </button>
                </div>
                <p className="font-editorial text-base text-slate-900">
                  “{story.speakingFocus.shadowSentence}”
                </p>
                <p className="text-xs font-mono text-blue-700">
                  {story.speakingFocus.ipaHighlight}
                </p>
              </div>

              {/* Real Microphone Voice Comparison */}
              <div className="pt-2 space-y-2.5">
                <span className="text-xs font-semibold text-slate-700 block">
                  Compare sua pronúncia com o áudio nativo
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startShadowRecording}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      Gravar Minha Voz
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopShadowRecording}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors"
                    >
                      <Square className="w-3.5 h-3.5" />
                      Parar Gravação
                    </button>
                  )}
                </div>
                {micError && <p className="text-xs text-red-700">{micError}</p>}
                {recordedAudioUrl && (
                  <div className="pt-1 space-y-1">
                    <span className="text-xs text-slate-500 block">Sua gravação:</span>
                    <audio controls src={recordedAudioUrl} className="w-full h-9" />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "writing" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Fórmula de Escrita Natural
                </h3>
                <p className="mt-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800">
                  {story.writingFocus.pattern}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500">Exemplo modelo:</span>
                <p className="font-editorial text-base text-slate-900">
                  “{story.writingFocus.example}”
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dica de perfeição: copie este padrão em seu caderno trocando apenas os substantivos e verbos para fixar a ordem sintática natural do inglês.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
