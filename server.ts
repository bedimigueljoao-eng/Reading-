import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_VOICES = new Set(["Kore", "Puck", "Charon", "Zephyr", "Fenrir"]);

// Module-scope Gemini TTS client configured with v1beta for speechMetadata/speechConfig
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Bounded in-memory LRU cache to avoid redundant TTS calls for replayed stories
const audioCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 80;

function setCachedAudio(key: string, base64: string) {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
  audioCache.set(key, base64);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, ttsConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error:
            "A chave GEMINI_API_KEY não está configurada. Use o áudio do navegador ou configure a chave nas definições do projeto.",
          code: "MISSING_API_KEY",
        });
      }

      const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
      if (!rawText) {
        return res.status(400).json({ error: "Texto para narração não pode estar vazio." });
      }
      if (rawText.length > 4500) {
        return res.status(400).json({ error: "Texto excede o limite de 4500 caracteres." });
      }

      const requestedVoice = typeof req.body?.voice === "string" ? req.body.voice : "Kore";
      const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : "Kore";
      const style =
        typeof req.body?.style === "string" && req.body.style.trim().length > 0
          ? req.body.style.trim().slice(0, 140)
          : "Clear, expressive, natural native English storyteller at a steady learner-friendly pace";

      const cacheKey = `${voiceName}:${style}:${rawText}`;
      const cached = audioCache.get(cacheKey);
      if (cached) {
        return res.json({ audioBase64: cached, mimeType: "audio/wav", cached: true });
      }

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: rawText,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        return res.status(502).json({
          error: "O serviço de voz nativa não devolveu dados de áudio para este trecho.",
        });
      }

      setCachedAudio(cacheKey, base64Audio);
      return res.json({ audioBase64: base64Audio, mimeType: "audio/wav", cached: false });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Erro ao gerar áudio nativo.";
      const lower = message.toLowerCase();
      const status =
        lower.includes("429") || lower.includes("quota") || lower.includes("resource_exhausted")
          ? 429
          : lower.includes("403") || lower.includes("permission") || lower.includes("api_key")
            ? 403
            : 500;
      return res.status(status).json({
        error: `Falha ao gerar áudio nativo: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lexis Reader server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
