import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { LEVEL_ORDER, PLACEMENT_QUESTIONS } from "../data/levelsMeta";
import { CEFRLevel } from "../types/learning";

interface PlacementModalProps {
  onClose: () => void;
  onApplyLevel: (level: CEFRLevel) => void;
}

export function PlacementModal({ onClose, onApplyLevel }: PlacementModalProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [evaluated, setEvaluated] = useState<CEFRLevel | null>(null);

  const handleCheck = () => {
    let highest: CEFRLevel = "A1";
    for (const q of PLACEMENT_QUESTIONS) {
      if (answers[q.id] === q.correctIndex) {
        highest = q.level;
      } else {
        break;
      }
    }
    setEvaluated(highest);
    onApplyLevel(highest);
  };

  const allAnswered = PLACEMENT_QUESTIONS.every((q) => answers[q.id] !== undefined);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Teste Rápido de Nivelamento (A1 → C2)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Responda às 6 perguntas graduadas para desbloquear diretamente o nível adequado ao seu conhecimento atual.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          {PLACEMENT_QUESTIONS.map((q, idx) => (
            <div key={q.id} className="space-y-2">
              <div className="text-xs font-semibold text-blue-700">
                Questão {idx + 1} · Nível {q.level}
              </div>
              <p className="text-sm font-medium text-slate-900">{q.prompt}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={evaluated !== null}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`text-left px-3 py-2 rounded-lg border text-sm transition-colors ${
                        selected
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
          ))}
        </div>

        {evaluated ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-emerald-900">
                  Nível recomendado: {evaluated}
                </div>
                <p className="text-xs text-emerald-800">
                  Desbloqueamos de A1 até {evaluated} (
                  {LEVEL_ORDER.indexOf(evaluated) + 1} níveis disponíveis).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium"
            >
              Começar Agora
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleCheck}
              className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-sm font-medium transition-colors"
            >
              Avaliar e Desbloquear
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
