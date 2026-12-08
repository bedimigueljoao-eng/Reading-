import { useCallback, useEffect, useRef, useState } from "react";

export type AudioMode = "neural" | "browser";
export type NeuralVoice = "Kore" | "Puck" | "Charon" | "Zephyr";
export type AccentType = "en-US" | "en-GB";

interface UseNativeAudioOptions {
  mode: AudioMode;
  voice: NeuralVoice;
  accent: AccentType;
  rate: number;
  onPlaybackStart?: () => void;
}

export function useNativeAudio({
  mode,
  voice,
  accent,
  rate,
  onPlaybackStart,
}: UseNativeAudioOptions) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const clientCacheRef = useRef<Map<string, string>>(new Map());
  const cancelledRef = useRef(false);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsLoading(false);
    setActiveSentenceIndex(null);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const pickBrowserVoice = useCallback(
    (targetAccent: AccentType): SpeechSynthesisVoice | null => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices();
      const exact = voices.filter((v) =>
        v.lang.toLowerCase().startsWith(targetAccent.toLowerCase())
      );
      if (exact.length > 0) {
        const preferred = exact.find(
          (v) =>
            v.name.includes("Natural") ||
            v.name.includes("Google") ||
            v.name.includes("Samantha") ||
            v.name.includes("Daniel")
        );
        return preferred ?? exact[0];
      }
      const anyEnglish = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
      return anyEnglish ?? null;
    },
    []
  );

  const playWithBrowser = useCallback(
    (sentences: string[], startIndex = 0, singleOnly = false) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setErrorMsg("Seu navegador não suporta síntese de voz integrada.");
        return;
      }
      stop();
      cancelledRef.current = false;
      setErrorMsg(null);
      onPlaybackStart?.();

      const speakAt = (idx: number) => {
        if (cancelledRef.current || idx >= sentences.length) {
          setIsPlaying(false);
          setActiveSentenceIndex(null);
          return;
        }
        setIsPlaying(true);
        setActiveSentenceIndex(idx);

        const utterance = new SpeechSynthesisUtterance(sentences[idx]);
        utterance.lang = accent;
        utterance.rate = rate;
        const chosen = pickBrowserVoice(accent);
        if (chosen) utterance.voice = chosen;

        utterance.onend = () => {
          if (cancelledRef.current || singleOnly) {
            setIsPlaying(false);
            setActiveSentenceIndex(null);
            return;
          }
          speakAt(idx + 1);
        };
        utterance.onerror = () => {
          setIsPlaying(false);
          setActiveSentenceIndex(null);
        };

        window.speechSynthesis.speak(utterance);
      };

      speakAt(startIndex);
    },
    [accent, onPlaybackStart, pickBrowserVoice, rate, stop]
  );

  const playWithNeural = useCallback(
    async (text: string, sentenceIndex: number | null = null) => {
      stop();
      cancelledRef.current = false;
      setErrorMsg(null);
      setIsLoading(true);
      if (sentenceIndex !== null) {
        setActiveSentenceIndex(sentenceIndex);
      }

      const style =
        accent === "en-GB"
          ? "Clear, warm British English storyteller at a steady learner-friendly pace"
          : "Clear, warm American English storyteller at a steady learner-friendly pace";

      const cacheKey = `${voice}:${accent}:${text}`;

      try {
        let dataUrl = clientCacheRef.current.get(cacheKey);
        if (!dataUrl) {
          const res = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, voice, style }),
          });
          const payload = await res.json();
          if (!res.ok || !payload.audioBase64) {
            throw new Error(
              payload.error || "Não foi possível gerar o áudio nativo neural."
            );
          }
          dataUrl = `data:${payload.mimeType || "audio/wav"};base64,${payload.audioBase64}`;
          clientCacheRef.current.set(cacheKey, dataUrl);
        }

        if (cancelledRef.current) return;

        const audio = new Audio(dataUrl);
        audio.playbackRate = rate;
        audioRef.current = audio;

        audio.onended = () => {
          setIsPlaying(false);
          setActiveSentenceIndex(null);
        };
        audio.onerror = () => {
          setIsPlaying(false);
          setIsLoading(false);
          setActiveSentenceIndex(null);
          setErrorMsg("Erro ao reproduzir o arquivo de áudio.");
        };

        setIsLoading(false);
        setIsPlaying(true);
        onPlaybackStart?.();
        await audio.play();
      } catch (err: unknown) {
        if (cancelledRef.current) return;
        setIsLoading(false);
        setIsPlaying(false);
        setActiveSentenceIndex(null);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Erro desconhecido ao acessar voz nativa HD."
        );
      }
    },
    [accent, onPlaybackStart, rate, stop, voice]
  );

  const playStory = useCallback(
    (sentences: string[]) => {
      if (mode === "neural") {
        void playWithNeural(sentences.join(" "), null);
      } else {
        playWithBrowser(sentences, 0, false);
      }
    },
    [mode, playWithBrowser, playWithNeural]
  );

  const playSentence = useCallback(
    (sentences: string[], index: number) => {
      if (mode === "neural") {
        void playWithNeural(sentences[index], index);
      } else {
        playWithBrowser(sentences, index, true);
      }
    },
    [mode, playWithBrowser, playWithNeural]
  );

  const speakWord = useCallback(
    (wordText: string) => {
      if (mode === "neural") {
        void playWithNeural(wordText, null);
      } else {
        playWithBrowser([wordText], 0, true);
      }
    },
    [mode, playWithBrowser, playWithNeural]
  );

  return {
    isPlaying,
    isLoading,
    activeSentenceIndex,
    errorMsg,
    clearError: () => setErrorMsg(null),
    playStory,
    playSentence,
    speakWord,
    stop,
  };
}
