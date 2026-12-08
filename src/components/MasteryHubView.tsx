import { useState } from "react";
import { Check, Volume2, X } from "lucide-react";
import {
  CONNECTED_SPEECH_RULES,
  LINKING_WORDS_TABLE,
  PHONEME_GUIDE,
  WRITING_MASTERY_RULES,
} from "../data/masteryGuides";
import { UserProgress } from "../types/learning";
import { useNativeAudio } from "../hooks/useNativeAudio";

interface MasteryHubViewProps {
  progress: UserProgress;
}

type HubSection = "pronunciation" | "connected" | "writing" | "connectors";

export function MasteryHubView({ progress }: MasteryHubViewProps) {
  const [section, setSection] = useState<HubSection>("pronunciation");
  const audio = useNativeAudio({
    mode: progress.preferredAudioMode,
    voice: progress.preferredVoice,
    accent: progress.preferredAccent,
    rate: 0.95,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-8 border-b border-slate-200">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
          <span className="text-xs font-semibold text-blue-700">
            Manual Técnico de Fluência
          </span>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
            Como Falar e Escrever Inglês com Perfeição
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
            Domine os sons que não existem em português, entenda como nativos ligam palavras na fala rápida e elimine os erros clássicos de gramática, preposições e falsos cognatos na escrita.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="relative h-56 lg:h-full min-h-[210px] rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
            <img
              src={`${import.meta.env?.BASE_URL || "/"}src/assets/images/module_library_mastery_1796746294795.jpg`}
              alt="Livros clássicos e caderno de estudos em mesa de biblioteca"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(
          [
            { id: "pronunciation", label: "Sons Difíceis & IPA" },
            { id: "connected", label: "Fala Nativa Conectada" },
            { id: "writing", label: "Escrita Sem Erros" },
            { id: "connectors", label: "Conectivos A1–C2" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              section === tab.id
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {audio.errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between">
          <span>{audio.errorMsg}</span>
          <button
            type="button"
            onClick={audio.clearError}
            className="text-red-900 font-medium underline ml-4"
          >
            Fechar
          </button>
        </div>
      )}

      {/* 1. PRONUNCIATION & IPA */}
      {section === "pronunciation" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PHONEME_GUIDE.map((card) => (
            <div
              key={card.symbol}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">{card.name}</h2>
                <span className="font-mono text-lg font-medium text-blue-700 shrink-0">
                  {card.symbol}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <p className="text-slate-600">
                  <span className="font-semibold text-slate-800">Por que é difícil: </span>
                  {card.difficultyNote}
                </p>
                <p className="text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Como articular: </span>
                  {card.howToArticulate}
                </p>
              </div>

              {/* Clickable Examples */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {card.examples.map((ex) => (
                  <button
                    key={ex.word}
                    type="button"
                    onClick={() => audio.speakWord(ex.word)}
                    className="text-left p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-colors group"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-800">
                        {ex.word}
                      </span>
                      <Volume2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0" />
                    </div>
                    <div className="text-[11px] font-mono text-blue-700 mt-0.5">{ex.ipa}</div>
                    <div className="text-[11px] text-slate-500 truncate">{ex.pt}</div>
                  </button>
                ))}
              </div>

              {/* Minimal Contrast Pair */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-semibold text-slate-800">
                  Par de contraste: <span className="font-mono">{card.contrastPair.left}</span> vs.{" "}
                  <span className="font-mono">{card.contrastPair.right}</span>
                </div>
                <p className="text-slate-600">{card.contrastPair.tip}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. CONNECTED SPEECH */}
      {section === "connected" && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
            <h2 className="text-xl font-semibold text-slate-900">
              Por que o inglês falado parece tão rápido?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
              Nativos não falam palavra por palavra. Eles conectam consoantes a vogais, suavizam sons entre sílabas e reduzem palavras pequenas (to, of, for, and) para manter o ritmo constante entre sílabas tônicas. Clique nos exemplos para ouvir na velocidade natural.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CONNECTED_SPEECH_RULES.map((rule) => (
              <div
                key={rule.title}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{rule.title}</h3>
                  <span className="text-xs font-mono text-blue-700">{rule.pattern}</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{rule.explanation}</p>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">Escrita:</span>
                    <button
                      type="button"
                      onClick={() => audio.speakWord(rule.written.replace(/\//g, ","))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Ouvir
                    </button>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{rule.written}</p>
                  <p className="text-xs font-mono text-blue-700">
                    Como soa: {rule.spoken}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. WRITING PERFECTION */}
      {section === "writing" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WRITING_MASTERY_RULES.map((item) => (
            <div
              key={item.title}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3"
            >
              <div className="text-xs font-medium text-slate-500">{item.category}</div>
              <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.explanation}</p>

              <div className="space-y-2 pt-1 text-sm">
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-900">
                  <X className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-semibold">Evite: </strong>
                    {item.badExample}
                  </span>
                </div>
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                  <Check className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-semibold">Correto: </strong>
                    {item.goodExample}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. LINKING WORDS TABLE */}
      {section === "connectors" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">
              Mapa de Conectivos por Nível (A1 → C2)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Evolua seus textos substituindo conectores repetitivos por expressões mais precisas conforme avança nos níveis.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Função Lógica</th>
                  <th className="py-3 px-5">A1 – A2 (Essencial)</th>
                  <th className="py-3 px-5">B1 – B2 (Intermediário)</th>
                  <th className="py-3 px-5">C1 – C2 (Sofisticado)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {LINKING_WORDS_TABLE.map((row) => (
                  <tr key={row.purpose} className="hover:bg-slate-50/60">
                    <td className="py-4 px-5 font-semibold text-slate-900">{row.purpose}</td>
                    <td className="py-4 px-5 text-slate-700">{row.basic.join(" · ")}</td>
                    <td className="py-4 px-5 text-blue-800 font-medium">
                      {row.intermediate.join(" · ")}
                    </td>
                    <td className="py-4 px-5 text-slate-900 font-medium">
                      {row.advanced.join(" · ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
