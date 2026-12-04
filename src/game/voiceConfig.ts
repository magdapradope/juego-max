import type { SpeakerId } from './types';

export const UNIFIED_TTS_MODEL = 'gemini-3.8-flash-lite-tts' as const;
export const UNIFIED_TTS_CACHE_VERSION = 'unified-v8' as const;

export const UNIFIED_MAX_VOICE_PROFILE = {
  speaker: 'max' as const,
  ttsModel: UNIFIED_TTS_MODEL,
  voiceName: 'Puck' as const,
  style:
    'Consistent joyful, cheerful, happy, playful and energetic young male hero dog voice in neutral Latin American Spanish; bright, upbeat, enthusiastic, friendly and smiling puppy-adventure cadence unified identically across levels 1, 2, 3, 4, and 5, never robotic or flat.',
  webSpeech: {
    pitch: 1.12,
    rate: 1.08,
    volume: 0.96,
    preferredLangOrder: ['es-419', 'es-co', 'es-mx', 'es-us', 'es-ar', 'es-cl', 'es-pe', 'es'],
  },
} as const;

export const NALA_VOICE_CACHE_TAG = 'nala-leda-v9' as const;

export const UNIFIED_NALA_VOICE_PROFILE = {
  speaker: 'nala' as const,
  ttsModel: UNIFIED_TTS_MODEL,
  voiceName: 'Leda' as const,
  style:
    'Consistent cute, bright, playful, fun and very cheerful young female squirrel guide voice in neutral Latin American Spanish; warm, upbeat, smiling, lively and expressive adventure cadence for children, never flat or robotic.',
  webSpeech: {
    pitch: 1.18,
    rate: 1.06,
    volume: 0.96,
    preferredLangOrder: ['es-419', 'es-co', 'es-mx', 'es-us', 'es-ar', 'es-cl', 'es-pe', 'es'],
  },
} as const;

export const LULA_VOICE_CACHE_TAG = 'lula-fun-v10' as const;

export const UNIFIED_LULA_VOICE_PROFILE = {
  speaker: 'lula' as const,
  ttsModel: UNIFIED_TTS_MODEL,
  voiceName: 'Laomedeia' as const,
  style:
    'Super playful, joyful, bouncy, bubbly, giggly and fun young female rabbit gardener voice in neutral Latin American Spanish; bright animated cartoon energy, smiling, warm, enthusiastic and lively for children, never sad, slow, flat or robotic.',
  webSpeech: {
    pitch: 1.28,
    rate: 1.12,
    volume: 0.96,
    preferredLangOrder: ['es-419', 'es-co', 'es-mx', 'es-us', 'es-ar', 'es-cl', 'es-pe', 'es'],
  },
} as const;

export const VERIFIED_UNIFIED_MAX_ASSETS: ReadonlySet<string> = new Set([
  // Level 1 (unified to public/assets/audio/l1-victory-max.wav)
  '/assets/audio/l1-intro-2.mp3',
  '/assets/audio/l1-chat-gate-max.mp3',
  '/assets/audio/l1-chat-ready-max.mp3',
  '/assets/audio/l1-chat-search-max.mp3',
  '/assets/audio/l1-unit-done-max.mp3',
  '/assets/audio/l1-ten-done-max.mp3',
  '/assets/audio/l1-hundred-done-max.mp3',
  '/assets/audio/l1-fused-units-max.mp3',
  '/assets/audio/l1-fused-tens-max.mp3',
  '/assets/audio/l1-place-u-max.mp3',
  '/assets/audio/l1-place-d-max.mp3',
  '/assets/audio/l1-victory-max.mp3',
  // Level 2
  '/assets/audio/l2-intro-2.mp3',
  '/assets/audio/l2-chat-search-max.mp3',
  '/assets/audio/l2-chat-ready-max.mp3',
  '/assets/audio/l2-chat-bridge-max.mp3',
  '/assets/audio/l2-hopper-river-max.mp3',
  '/assets/audio/l2-machine-tied-max.mp3',
  '/assets/audio/l2-machine-hundreds-intro.mp3',
  '/assets/audio/l2-victory-max.mp3',
  // Level 3
  '/assets/audio/l3-intro-2.mp3',
  '/assets/audio/l3-max-unbundle-u.mp3',
  '/assets/audio/l3-victory-2.mp3',
  // Level 4
  '/assets/audio/l4-intro-2.mp3',
  '/assets/audio/l4-victory-2.mp3',
  // Level 5
  '/assets/audio/l5-intro-2.mp3',
  '/assets/audio/l5-intro-4.mp3',
  '/assets/audio/l5-discovery-2.mp3',
  '/assets/audio/l5-all-complete-2.mp3',
  '/assets/audio/l5-victory-2.mp3',
  '/assets/audio/l5-oak-r1-done-2.mp3',
  '/assets/audio/l5-oak-r2-done-2.mp3',
  '/assets/audio/l5-oak-r3-done-2.mp3',
  '/assets/audio/l5-oak-r4-done-2.mp3',
  '/assets/audio/l5-simba-chat-done-q.mp3',
  '/assets/audio/l5-simba-chat-rem-pickup-q.mp3',
  '/assets/audio/l5-simba-chat-rem-pantry-q.mp3',
  '/assets/audio/l5-simba-chat-carry-q.mp3',
  '/assets/audio/l5-remainder-pickup-max.mp3',
]);

export function isVerifiedUnifiedMaxAssetUrl(url?: string | null): boolean {
  return Boolean(url && VERIFIED_UNIFIED_MAX_ASSETS.has(url));
}

// Exclusively for Level 1 Nala (unified to public/assets/audio/l1-collected-all.wav)
export const VERIFIED_UNIFIED_NALA_ASSETS: ReadonlySet<string> = new Set([
  '/assets/audio/l1-intro-1.mp3',
  '/assets/audio/l1-intro-3.mp3',
  '/assets/audio/l1-chat-gate-nala.mp3',
  '/assets/audio/l1-chat-ready-nala.mp3',
  '/assets/audio/l1-chat-search-nala.mp3',
  '/assets/audio/l1-collected-all.mp3',
  '/assets/audio/l1-machine-start.mp3',
  '/assets/audio/l1-err-wrong-u.mp3',
  '/assets/audio/l1-err-wrong-d.mp3',
  '/assets/audio/l1-err-wrong-c.mp3',
  '/assets/audio/l1-hint-1.mp3',
  '/assets/audio/l1-hint-2.mp3',
  '/assets/audio/l1-hint-3.mp3',
  '/assets/audio/l1-machine-fuse-nala.mp3',
  '/assets/audio/l1-machine-missing-nala.mp3',
  '/assets/audio/l1-machine-solved-nala.mp3',
  '/assets/audio/l1-ungroup-nala.mp3',
  '/assets/audio/l1-victory-nala.mp3',
  '/assets/audio/l1-gate-prompt.mp3',
]);

export function isVerifiedUnifiedNalaAssetUrl(url?: string | null): boolean {
  return Boolean(url && VERIFIED_UNIFIED_NALA_ASSETS.has(url));
}

// Level 4 Lula (playful, bubbly Laomedeia bunny voice)
export const VERIFIED_UNIFIED_LULA_ASSETS: ReadonlySet<string> = new Set([
  '/assets/audio/l4-intro-1.mp3',
  '/assets/audio/l4-intro-3.mp3',
  '/assets/audio/l4-victory-1.mp3',
  '/assets/audio/l4-gate-prompt.mp3',
  '/assets/audio/l4-chat-arch.mp3',
  '/assets/audio/l4-near-bridge.mp3',
  '/assets/audio/l4-near-arch.mp3',
  '/assets/audio/l4-basket-prompt.mp3',
  '/assets/audio/l4-meadow-start.mp3',
  '/assets/audio/l4-ready-1.mp3',
  '/assets/audio/l4-ready-2.mp3',
  '/assets/audio/l4-ready-3.mp3',
  '/assets/audio/l4-ready-4.mp3',
  '/assets/audio/l4-station-1-done.mp3',
  '/assets/audio/l4-station-2-done.mp3',
  '/assets/audio/l4-station-3-done.mp3',
  '/assets/audio/l4-station-4-done.mp3',
]);

export function isVerifiedUnifiedLulaAssetUrl(url?: string | null): boolean {
  return Boolean(url && VERIFIED_UNIFIED_LULA_ASSETS.has(url));
}

export function buildUnifiedTtsCacheKey(
  model: string,
  speaker: SpeakerId,
  text: string,
): string {
  const version =
    speaker === 'lula'
      ? LULA_VOICE_CACHE_TAG
      : speaker === 'nala'
        ? NALA_VOICE_CACHE_TAG
        : UNIFIED_TTS_CACHE_VERSION;
  return `${version}:${model}:${speaker}:${text}`;
}

export function buildV7CompatibleCacheKey(
  model: string,
  speaker: SpeakerId,
  text: string,
): string {
  return `unified-v7:${model}:${speaker}:${text}`;
}

/**
 * Legacy v5/v6 entries used mixed models (`auto` / `flash-tts`) and older prompts
 * that produced inconsistent voices for Max across Level 5 vs Levels 1-4.
 * Also purge legacy `:lula:` and `:nala:` entries recorded with older voices.
 */
export function shouldPurgeLegacyTtsCacheKey(key: string): boolean {
  if (key.startsWith('unified-v5:')) return true;
  if (key.startsWith('unified-v6:') && key.includes(':max:')) return true;
  if (key.includes(':lula:') && !key.startsWith(`${LULA_VOICE_CACHE_TAG}:`)) return true;
  if (key.includes(':nala:') && !key.startsWith(`${NALA_VOICE_CACHE_TAG}:`)) return true;
  return false;
}

export function normalizeSpeechTextForFallback(text: string): string {
  return text
    .replace(/\[([A-Za-z0-9]+)\]/g, '$1')
    .replace(/÷/g, ' dividido entre ')
    .replace(/×/g, ' por ')
    .replace(/−/g, ' menos ')
    .replace(/=/g, ' igual a ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export interface SpeechVoiceLike {
  name: string;
  lang: string;
  voiceURI?: string;
  localService?: boolean;
}

const ROBOTIC_ENGINE_RX = /espeak|speech-dispatcher|festival|mbrola|flite|pico|eloquence/i;
const FEMALE_SPANISH_NAME_RX =
  /dalia|salom[eé]|camila|paloma|andrea|sof[ií]a|valeria|valentina|ximena|paola|renata|tania|catalina|luc[ií]a|luciana|sabina|paulina|laura|helena|elena|m[oó]nica|ang[eé]lica|isabela|mar[ií]a|carmen|esperanza|lupe|rosa|conchita|pen[eé]lope|m[ií]a|consuelo|marisol|constanza|victoria|beatriz|juana|clara|triana|elvira|estrella|irene|laia|lola|ver[oó]nica|female/i;
const MALE_SPANISH_NAME_RX =
  /jorge|alonso|rodrigo|tom[aá]s|emilio|gonzalo|sebasti[aá]n|ra[uú]l|diego|carlos|pablo|[aá]lvaro|luciano|mateo|juan|miguel|enrique|antonio|andr[eé]s|pedro|alejandro|sergio|fernando|gerardo|santiago|h[eé]ctor|javier|luis|david|daniel|male/i;

export function pickBestUnifiedMaxSpeechVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  lockedUri?: string | null,
  excludeVoiceName?: string,
): T | null {
  if (voices.length === 0) return null;

  if (lockedUri) {
    const locked = voices.find(
      (v) =>
        (v.voiceURI === lockedUri || v.name === lockedUri) &&
        !ROBOTIC_ENGINE_RX.test(v.name),
    );
    if (locked) return locked;
  }

  const esVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('es') && !ROBOTIC_ENGINE_RX.test(v.name),
  );
  if (esVoices.length === 0) return null;

  const scoreForMax = (v: T): number => {
    const n = v.name.toLowerCase();
    const l = v.lang.toLowerCase();
    let score = 0;

    if (/natural|neural|online|google/i.test(n)) score += 40;
    if (MALE_SPANISH_NAME_RX.test(n)) score += 30;
    else if (!FEMALE_SPANISH_NAME_RX.test(n)) score += 12;
    else score -= 35;

    if (/es-419|es-co|es-mx|es-us|es-ar|es-cl|es-pe/i.test(l)) score += 12;
    else if (/es-es/i.test(l)) score += 4;

    if (v.localService === false) score += 4;
    if (excludeVoiceName && v.name === excludeVoiceName) score -= 8;
    return score;
  };

  const ranked = [...esVoices].sort((a, b) => scoreForMax(b) - scoreForMax(a));
  return ranked[0] ?? null;
}

export function pickBestUnifiedNalaSpeechVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  lockedUri?: string | null,
  excludeVoiceName?: string,
): T | null {
  if (voices.length === 0) return null;

  if (lockedUri) {
    const locked = voices.find(
      (v) =>
        (v.voiceURI === lockedUri || v.name === lockedUri) &&
        !ROBOTIC_ENGINE_RX.test(v.name),
    );
    if (locked) return locked;
  }

  const esVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('es') && !ROBOTIC_ENGINE_RX.test(v.name),
  );
  if (esVoices.length === 0) return null;

  const scoreForNala = (v: T): number => {
    const n = v.name.toLowerCase();
    const l = v.lang.toLowerCase();
    let score = 0;

    if (/natural|neural|online|google/i.test(n)) score += 40;
    if (FEMALE_SPANISH_NAME_RX.test(n)) score += 30;
    else if (!MALE_SPANISH_NAME_RX.test(n)) score += 10;
    else score -= 35;

    if (/es-419|es-co|es-mx|es-us|es-ar|es-cl|es-pe/i.test(l)) score += 12;
    else if (/es-es/i.test(l)) score += 4;

    if (v.localService === false) score += 4;
    if (excludeVoiceName && v.name === excludeVoiceName) score -= 8;
    return score;
  };

  const ranked = [...esVoices].sort((a, b) => scoreForNala(b) - scoreForNala(a));
  return ranked[0] ?? null;
}

export function pickBestUnifiedLulaSpeechVoice<T extends SpeechVoiceLike>(
  voices: readonly T[],
  lockedUri?: string | null,
  excludeVoiceName?: string,
): T | null {
  if (voices.length === 0) return null;

  if (lockedUri) {
    const locked = voices.find(
      (v) =>
        (v.voiceURI === lockedUri || v.name === lockedUri) &&
        !ROBOTIC_ENGINE_RX.test(v.name),
    );
    if (locked) return locked;
  }

  const esVoices = voices.filter(
    (v) => v.lang.toLowerCase().startsWith('es') && !ROBOTIC_ENGINE_RX.test(v.name),
  );
  if (esVoices.length === 0) return null;

  const brightFemaleRx = /dalia|salom[eé]|camila|paloma|andrea|sof[ií]a|valeria|valentina|paulina|google/i;
  const scoreForLula = (v: T): number => {
    const n = v.name.toLowerCase();
    const l = v.lang.toLowerCase();
    let score = 0;

    if (/natural|neural|online|google/i.test(n)) score += 45;
    if (brightFemaleRx.test(n)) score += 24;
    else if (FEMALE_SPANISH_NAME_RX.test(n)) score += 16;
    else if (MALE_SPANISH_NAME_RX.test(n)) score -= 40;
    else score += 6;

    if (/es-419|es-co|es-mx|es-us|es-ar|es-cl|es-pe/i.test(l)) score += 14;
    else if (/es-es/i.test(l)) score += 3;

    if (v.localService === false) score += 4;
    if (excludeVoiceName && v.name === excludeVoiceName) score -= 5;
    return score;
  };

  const ranked = [...esVoices].sort((a, b) => scoreForLula(b) - scoreForLula(a));
  return ranked[0] ?? null;
}
