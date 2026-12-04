import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Modality } from '@google/genai';
import {
  UNIFIED_LULA_VOICE_PROFILE,
  UNIFIED_MAX_VOICE_PROFILE,
  UNIFIED_NALA_VOICE_PROFILE,
  UNIFIED_TTS_MODEL,
  buildUnifiedTtsCacheKey,
  buildV7CompatibleCacheKey,
  shouldPurgeLegacyTtsCacheKey,
} from './src/game/voiceConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const TTS_CACHE_FILE = '/tmp/vivero-tts-cache.json';
const ttsCache = new Map<string, string>();
let purgedLegacyCache = false;

try {
  if (fs.existsSync(TTS_CACHE_FILE)) {
    const raw = JSON.parse(fs.readFileSync(TTS_CACHE_FILE, 'utf8')) as Record<string, string>;
    for (const [k, v] of Object.entries(raw)) {
      if (shouldPurgeLegacyTtsCacheKey(k)) {
        purgedLegacyCache = true;
        continue;
      }
      if (typeof v === 'string' && v.length > 0) ttsCache.set(k, v);
    }
  }
} catch {
  // Ignore unreadable temp cache
}

function saveTtsCacheToDisk() {
  try {
    const obj: Record<string, string> = {};
    for (const [k, v] of ttsCache.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(TTS_CACHE_FILE, JSON.stringify(obj));
  } catch {
    // Ignore disk write issues in read-only environments
  }
}

if (purgedLegacyCache) {
  saveTtsCacheToDisk();
}

const VOICE_PROFILES = {
  max: {
    voiceName: UNIFIED_MAX_VOICE_PROFILE.voiceName,
    style: UNIFIED_MAX_VOICE_PROFILE.style,
  },
  nala: {
    voiceName: UNIFIED_NALA_VOICE_PROFILE.voiceName,
    style: UNIFIED_NALA_VOICE_PROFILE.style,
  },
  hunter: {
    voiceName: 'Fenrir',
    style:
      'Young, energetic, fun, naturally happy male beaver builder voice in neutral Latin American Spanish; smiling, warm, lively and completely natural with genuine joyful expression and zero robotic tone.',
  },
  luna: {
    voiceName: 'Kore',
    style:
      'Warm, unhurried, maternal, wise and gently mysterious female owl guide voice in neutral Latin American Spanish; tender storytelling tone, calm and encouraging without any robotic cadence.',
  },
  lula: {
    voiceName: UNIFIED_LULA_VOICE_PROFILE.voiceName,
    style: UNIFIED_LULA_VOICE_PROFILE.style,
  },
  simba: {
    voiceName: 'Fenrir',
    style:
      'Warm, joyful, fun, cheerful and playful male carpenter hedgehog mentor voice in neutral Latin American Spanish; upbeat, smiling storytelling cadence for children without any robotic tone.',
  },
} as const;

type TtsSpeaker = keyof typeof VOICE_PROFILES;

let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Serialize upstream TTS calls so simultaneous dialogue/prefetch triggers never spike RPM
let ttsQueue: Promise<void> = Promise.resolve();
let ttsQueueDepth = 0;
let lastLiveTtsAt = 0;
function enqueueTts<T>(fn: () => Promise<T>): Promise<T> {
  ttsQueueDepth += 1;
  const run = ttsQueue
    .then(async () => {
      const gap = Date.now() - lastLiveTtsAt;
      if (gap > 0 && gap < 120) {
        await new Promise((r) => setTimeout(r, 120 - gap));
      }
      return fn();
    })
    .finally(() => {
      ttsQueueDepth = Math.max(0, ttsQueueDepth - 1);
      lastLiveTtsAt = Date.now();
    });
  ttsQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

let ttsLiteBlockedUntil = 0;
let ttsBlockedUntil = 0;

function ensureWavBase64(base64Data: string): string {
  const buf = Buffer.from(base64Data, 'base64');
  if (buf.length >= 4 && buf.toString('ascii', 0, 4) === 'RIFF') {
    return base64Data;
  }
  // Wrap 24kHz mono 16-bit PCM in standard 44-byte RIFF WAV header
  const header = Buffer.alloc(44);
  const dataSize = buf.length;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(24000, 24); // Sample rate
  header.writeUInt32LE(24000 * 2, 28); // Byte rate
  header.writeUInt16LE(2, 32); // Block align
  header.writeUInt16LE(16, 34); // Bits per sample
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, buf]).toString('base64');
}

async function generateLiveSpeechFallback(
  aiBeta: GoogleGenAI,
  speaker: TtsSpeaker,
  text: string,
): Promise<{ audioBase64: string; model: string } | undefined> {
  const profile = VOICE_PROFILES[speaker];
  const chunks: Buffer[] = [];
  let done = false;
  const sys =
    speaker === 'max'
      ? 'Eres un actor de doblaje infantil. Lee en voz alta ÚNICAMENTE y EXACTAMENTE el texto indicado en español latinoamericano neutro, con voz juvenil, alegre, animada y entusiasta de perrito héroe. No agregues ni quites palabras.'
      : speaker === 'nala'
        ? 'Eres Nala, una ardillita pequeñita, tierna, juguetona y súper feliz de caricatura en español latinoamericano. Habla siempre con voz aguda, chispeante, sonriente, ágil y llena de energía alegre para niños (nunca grave ni seria). Lee ÚNICAMENTE y EXACTAMENTE las palabras pedidas sin agregar ni quitar nada.'
        : speaker === 'lula'
          ? 'Eres Lula, una conejita jardinera súper divertida, traviesa, juguetona, saltarina y alegre de caricatura infantil en español latinoamericano neutro. Habla siempre con sonrisa, entusiasmo contagioso, chispa y energía festiva (jamás triste, lenta ni seria). Lee ÚNICAMENTE y EXACTAMENTE completo el texto indicado sin agregar ni quitar palabras.'
          : `Eres un actor o actriz de doblaje infantil. Lee en voz alta ÚNICAMENTE y EXACTAMENTE el texto indicado en español latinoamericano neutro (${profile.style}). No agregues ni quites palabras.`;

  const session = await aiBeta.live.connect({
    model: 'gemini-3.8-live',
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: profile.voiceName } },
      },
      systemInstruction: sys,
    },
    callbacks: {
      onmessage: (msg) => {
        for (const p of msg.serverContent?.modelTurn?.parts ?? []) {
          if (p.inlineData?.data) {
            chunks.push(Buffer.from(p.inlineData.data, 'base64'));
          }
        }
        if (msg.serverContent?.turnComplete) {
          done = true;
        }
      },
      onerror: () => {
        done = true;
      },
      onclose: () => {
        done = true;
      },
    },
  });

  try {
    const userPrompt =
      speaker === 'nala'
        ? `Di con voz agudita, juguetona, muy feliz y llena de emoción infantil exactamente esto: ${text}`
        : speaker === 'lula'
          ? `Di con voz súper divertida, juguetona, alegre y energética de conejita exactamente completo esto: ${text}`
          : `Di exactamente: "${text}"`;
    session.sendClientContent({
      turns: [{ role: 'user', parts: [{ text: userPrompt }] }],
      turnComplete: true,
    });
    const startedAt = Date.now();
    while (!done && Date.now() - startedAt < 12_000) {
      await new Promise((r) => setTimeout(r, 60));
    }
  } finally {
    try {
      session.close();
    } catch {
      // Ignore close errors
    }
  }

  const pcm = Buffer.concat(chunks);
  if (pcm.length < 4000) return undefined;
  return {
    audioBase64: ensureWavBase64(pcm.toString('base64')),
    model: 'gemini-3.8-live',
  };
}

async function generateUnifiedSpeech(
  aiAlpha: GoogleGenAI,
  speaker: TtsSpeaker,
  text: string,
): Promise<{ audioBase64: string; model: string } | undefined> {
  const profile = VOICE_PROFILES[speaker];
  const models: Array<'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'> =
    Date.now() < ttsBlockedUntil
      ? []
      : speaker === 'max'
        ? Date.now() < ttsLiteBlockedUntil
          ? []
          : [UNIFIED_TTS_MODEL]
        : Date.now() < ttsLiteBlockedUntil
          ? ['gemini-3.8-flash-tts']
          : [UNIFIED_TTS_MODEL, 'gemini-3.8-flash-tts'];

  let lastErr: unknown = null;
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const part = { text, speechMetadata: { style: profile.style } };
        const response = await aiAlpha.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [part],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: profile.voiceName } },
            },
          },
        });
        const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (data) return { audioBase64: ensureWavBase64(data), model };
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[TTS ${model}] attempt ${attempt + 1} error:`, msg.slice(0, 220));
        if (/429|quota|RESOURCE_EXHAUSTED/i.test(msg)) {
          if (model === UNIFIED_TTS_MODEL) {
            const isDaily = /RequestsPerDay|PerDay/i.test(msg);
            ttsLiteBlockedUntil = Date.now() + (isDaily ? 300_000 : 15_000);
          }
          break;
        }
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }

  try {
    const liveResult = await generateLiveSpeechFallback(aiAlpha, speaker, text);
    if (liveResult) return liveResult;
  } catch (liveErr) {
    lastErr = liveErr;
  }

  if (lastErr) throw lastErr;
  return undefined;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      ttsConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      ttsQuotaAvailable: Date.now() >= ttsBlockedUntil,
    });
  });

  app.post('/api/tts', async (req, res) => {
    const body = req.body as {
      speaker?: unknown;
      text?: unknown;
      model?: unknown;
      prefetch?: unknown;
      cacheOnly?: unknown;
    };
    const speaker = body?.speaker;
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const isPrefetch = body?.prefetch === true;
    const isCacheOnly = body?.cacheOnly === true;
    const preferredModel =
      body?.model === 'gemini-3.8-flash-tts' || body?.model === 'gemini-3.8-flash-lite-tts'
        ? body.model
        : undefined;

    if (
      speaker !== 'max' &&
      speaker !== 'nala' &&
      speaker !== 'hunter' &&
      speaker !== 'luna' &&
      speaker !== 'lula' &&
      speaker !== 'simba'
    ) {
      res.status(400).json({
        error: 'Invalid speaker; expected "max", "nala", "hunter", "luna", "lula", or "simba".',
      });
      return;
    }
    if (!text || text.length > 1200) {
      res.status(400).json({ error: 'Invalid text; must be 1..1200 characters.' });
      return;
    }

    const effectiveModel = UNIFIED_TTS_MODEL;
    const cacheKey = buildUnifiedTtsCacheKey(effectiveModel, speaker, text);
    const v7CacheKey =
      speaker !== 'lula' && speaker !== 'max'
        ? buildV7CompatibleCacheKey(effectiveModel, speaker, text)
        : undefined;
    const v6NonMaxCacheKey =
      speaker !== 'max' && speaker !== 'lula'
        ? `unified-v6:${preferredModel || 'auto'}:${speaker}:${text}`
        : undefined;
    const cached =
      ttsCache.get(cacheKey) ??
      (v7CacheKey ? ttsCache.get(v7CacheKey) : undefined) ??
      (v6NonMaxCacheKey ? ttsCache.get(v6NonMaxCacheKey) : undefined);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true, model: effectiveModel });
      return;
    }

    if (isCacheOnly) {
      res.json({ audioBase64: null, cacheMiss: true });
      return;
    }

    if (isPrefetch && (Date.now() < ttsBlockedUntil || ttsQueueDepth > 0)) {
      res.json({ audioBase64: null, skippedPrefetch: true });
      return;
    }

    if (Date.now() < ttsBlockedUntil) {
      res.json({ audioBase64: null, rateLimited: true, unavailable: true });
      return;
    }

    const aiAlpha = getAiClient();
    if (!aiAlpha) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in the server environment.',
      });
      return;
    }

    try {
      const result = await enqueueTts(() =>
        generateUnifiedSpeech(aiAlpha, speaker, text),
      );

      if (!result) {
        res.json({ audioBase64: null, unavailable: true });
        return;
      }

      if (ttsCache.size > 600) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, result.audioBase64);
      saveTtsCacheToDisk();

      res.json({
        audioBase64: result.audioBase64,
        mimeType: 'audio/wav',
        cached: false,
        model: result.model,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      const isRateLimit = /429|quota|RESOURCE_EXHAUSTED/i.test(message);
      const isDailyQuota = /RequestsPerDay|PerDay/i.test(message);
      if (isRateLimit && !isPrefetch) {
        ttsBlockedUntil = Date.now() + (isDailyQuota ? 300_000 : 12_000);
      }
      res.json({
        audioBase64: null,
        rateLimited: isRateLimit,
        dailyQuota: isDailyQuota,
        unavailable: true,
        error: message,
      });
    }
  });

  app.use(
    '/assets',
    express.static(path.resolve(__dirname, isProduction ? 'dist/assets' : 'public/assets'), {
      acceptRanges: true,
      maxAge: '1h',
    }),
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
