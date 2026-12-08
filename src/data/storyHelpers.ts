import { OrderExercise } from "../types/learning";

export function makeOrder(
  id: string,
  targetPt: string,
  correctSentence: string,
  explanation: string,
  instruction = "Ordene as palavras para formar a frase correta em inglês:"
): OrderExercise {
  const tokens = correctSentence.split(" ");
  // Deterministic non-identity shuffle so words are always scrambled cleanly
  const words = [...tokens];
  if (words.length >= 2) {
    for (let i = words.length - 1; i > 0; i--) {
      const j = (i * 3 + 1) % (i + 1);
      [words[i], words[j]] = [words[j], words[i]];
    }
    if (words.join(" ") === correctSentence && words.length > 1) {
      [words[0], words[words.length - 1]] = [words[words.length - 1], words[0]];
    }
  }
  return {
    id,
    type: "order",
    instruction,
    targetPt,
    words,
    correctSentence,
    explanation,
  };
}
