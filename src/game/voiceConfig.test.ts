import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_DIALOGUES,
  L1_AUDIO,
  VICTORY_DIALOGUE_LINES,
} from './mathRules';
import { INITIAL_LEVEL2_DIALOGUES, VICTORY_LEVEL2_DIALOGUES } from './level2Rules';
import { INITIAL_LEVEL3_DIALOGUES, VICTORY_LEVEL3_DIALOGUES } from './level3Rules';
import { INITIAL_LEVEL4_DIALOGUES, VICTORY_LEVEL4_DIALOGUES } from './level4Rules';
import {
  INITIAL_LEVEL5_DIALOGUES,
  SIMBA_ALL_MISSIONS_COMPLETE_DIALOGUE,
  SIMBA_REMAINDER_DISCOVERY_DIALOGUE,
  VICTORY_LEVEL5_DIALOGUES,
  buildSimbaChatDialogue,
  createOakState,
  getOakCelebrationDialogue,
} from './level5Rules';
import {
  UNIFIED_MAX_VOICE_PROFILE,
  UNIFIED_TTS_MODEL,
  buildUnifiedTtsCacheKey,
  isVerifiedUnifiedMaxAssetUrl,
  normalizeSpeechTextForFallback,
  pickBestUnifiedMaxSpeechVoice,
  shouldPurgeLegacyTtsCacheKey,
} from './voiceConfig';

test('UNIFIED_MAX_VOICE_PROFILE pins one consistent joyful young male dog voice across Levels 1 to 5', async () => {
  const { L2_AUDIO } = await import('./level2Rules');
  const { L3_AUDIO } = await import('./level3Rules');
  const { L4_AUDIO } = await import('./level4Rules');
  const { L5_AUDIO } = await import('./level5Rules');

  assert.equal(UNIFIED_MAX_VOICE_PROFILE.speaker, 'max');
  assert.equal(UNIFIED_MAX_VOICE_PROFILE.ttsModel, UNIFIED_TTS_MODEL);
  assert.equal(UNIFIED_MAX_VOICE_PROFILE.voiceName, 'Puck');
  assert.match(UNIFIED_MAX_VOICE_PROFILE.style, /1, 2, 3, 4, and 5/);
  assert.match(UNIFIED_MAX_VOICE_PROFILE.style, /joyful|cheerful|happy|playful/i);
  assert.ok(UNIFIED_MAX_VOICE_PROFILE.webSpeech.pitch >= 1.08);
  assert.ok(UNIFIED_MAX_VOICE_PROFILE.webSpeech.rate >= 1.05);
  assert.equal(L1_AUDIO.intro2, '/assets/audio/l1-intro-2.mp3');
  assert.equal(L1_AUDIO.victoryMax, '/assets/audio/l1-victory-max.mp3');
  assert.equal(isVerifiedUnifiedMaxAssetUrl('/assets/aistudio/voz_max_def8c72e.mp3'), false);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L1_AUDIO.intro2), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L1_AUDIO.victoryMax), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L2_AUDIO.intro2), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L2_AUDIO.victoryMax), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L3_AUDIO.intro2), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L3_AUDIO.victory2), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L4_AUDIO.introMax), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L4_AUDIO.victoryMax), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L5_AUDIO.intro2), true);
  assert.equal(isVerifiedUnifiedMaxAssetUrl(L5_AUDIO.victory2), true);
});

test('legacy v5 and v6 Max TTS cache keys are purged while v7/v8 unified lite-tts keys are preserved', () => {
  assert.equal(
    shouldPurgeLegacyTtsCacheKey('unified-v5:auto:max:¡Hola! ¡Vamos a construir los refugios del Gran Roble!'),
    true,
  );
  assert.equal(
    shouldPurgeLegacyTtsCacheKey('unified-v6:auto:max:Hola'),
    true,
  );
  assert.equal(
    shouldPurgeLegacyTtsCacheKey('unified-v6:auto:simba:Hola'),
    false,
  );
  assert.equal(
    shouldPurgeLegacyTtsCacheKey('unified-v7:gemini-3.8-flash-lite-tts:max:Hola'),
    false,
  );
  assert.equal(
    shouldPurgeLegacyTtsCacheKey(buildUnifiedTtsCacheKey(UNIFIED_TTS_MODEL, 'max', 'Hola')),
    false,
  );
});

test('pickBestUnifiedMaxSpeechVoice selects natural LatAm male voice, avoids robotic/female voices, and locks URI', () => {
  const voices = [
    { name: 'eSpeak Spanish', lang: 'es-419', voiceURI: 'espeak-es', localService: true },
    { name: 'Microsoft Dalia Online (Natural) - Spanish (Mexico)', lang: 'es-MX', voiceURI: 'dalia', localService: false },
    { name: 'Microsoft Alvaro Online (Natural) - Spanish (Spain)', lang: 'es-ES', voiceURI: 'alvaro', localService: false },
    { name: 'Microsoft Gonzalo Online (Natural) - Spanish (Colombia)', lang: 'es-CO', voiceURI: 'gonzalo', localService: false },
  ];

  const picked = pickBestUnifiedMaxSpeechVoice(voices, null, 'Microsoft Dalia Online (Natural) - Spanish (Mexico)');
  assert.equal(picked?.voiceURI, 'gonzalo');

  // Locked URI remains pinned on subsequent levels
  const lockedAgain = pickBestUnifiedMaxSpeechVoice(voices, 'gonzalo');
  assert.equal(lockedAgain?.voiceURI, 'gonzalo');

  // Robotic engine alone returns null
  assert.equal(
    pickBestUnifiedMaxSpeechVoice([{ name: 'espeak-ng', lang: 'es-419', voiceURI: 'espeak' }]),
    null,
  );
});

test('normalizeSpeechTextForFallback expands keys and math operators cleanly', () => {
  assert.equal(
    normalizeSpeechTextForFallback('Pulsa [E] para calcular 14 ÷ 4 = 3 y 5 − 2 × 1'),
    'Pulsa E para calcular 14 dividido entre 4 igual a 3 y 5 menos 2 por 1',
  );
});

test('all Max dialogue lines across Levels 1 to 5 have non-empty spoken text and speaker="max"', () => {
  const allLevelLines = [
    ...INITIAL_DIALOGUES,
    ...VICTORY_DIALOGUE_LINES,
    ...INITIAL_LEVEL2_DIALOGUES,
    ...VICTORY_LEVEL2_DIALOGUES,
    ...INITIAL_LEVEL3_DIALOGUES,
    ...VICTORY_LEVEL3_DIALOGUES,
    ...INITIAL_LEVEL4_DIALOGUES,
    ...VICTORY_LEVEL4_DIALOGUES,
    ...INITIAL_LEVEL5_DIALOGUES,
    ...SIMBA_REMAINDER_DISCOVERY_DIALOGUE,
    ...SIMBA_ALL_MISSIONS_COMPLETE_DIALOGUE,
    ...VICTORY_LEVEL5_DIALOGUES,
    ...getOakCelebrationDialogue(1),
    ...getOakCelebrationDialogue(2),
    ...getOakCelebrationDialogue(3),
    ...getOakCelebrationDialogue(4),
    ...buildSimbaChatDialogue(createOakState(), 1),
  ];

  const maxLines = allLevelLines.filter((d) => d.speaker === 'max');
  assert.ok(maxLines.length >= 16);
  for (const line of maxLines) {
    const spoken = (line.voiceText || line.text).trim();
    assert.ok(spoken.length > 5, `Empty Max voice line on ${line.id}`);
  }
});

test('Nala voice profile uses unified Leda Level 1 assets matching l1-collected-all.wav across intro and sorting machine with lively fallback', async () => {
  const {
    NALA_VOICE_CACHE_TAG,
    UNIFIED_NALA_VOICE_PROFILE,
    isVerifiedUnifiedNalaAssetUrl,
    pickBestUnifiedNalaSpeechVoice,
  } = await import('./voiceConfig');

  assert.equal(UNIFIED_NALA_VOICE_PROFILE.speaker, 'nala');
  assert.equal(UNIFIED_NALA_VOICE_PROFILE.voiceName, 'Leda');
  assert.match(UNIFIED_NALA_VOICE_PROFILE.style, /cheerful|playful|fun/i);
  assert.ok(UNIFIED_NALA_VOICE_PROFILE.webSpeech.pitch >= 1.15);
  assert.equal(shouldPurgeLegacyTtsCacheKey('unified-v8:gemini-3.8-flash-lite-tts:nala:Hola'), true);
  assert.ok(buildUnifiedTtsCacheKey(UNIFIED_TTS_MODEL, 'nala', 'Hola').startsWith(`${NALA_VOICE_CACHE_TAG}:`));
  assert.equal(L1_AUDIO.intro1, '/assets/audio/l1-intro-1.mp3');
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.intro1), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.intro3), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.machineStart), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.errWrongU), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.errWrongD), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.errWrongC), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.hint1), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.hint2), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.hint3), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.collectedAll), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.chatGateNala), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.chatReadyNala), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.machineFuseReminderNala), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.machineMissingNala), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.machineSolvedNala), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.ungroupNala), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.victoryNala), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl(L1_AUDIO.gatePrompt), true);
  assert.equal(isVerifiedUnifiedNalaAssetUrl('/assets/aistudio/voz_nala_b3b767c3.mp3'), false);

  const picked = pickBestUnifiedNalaSpeechVoice([
    { name: 'eSpeak Spanish', lang: 'es-419', voiceURI: 'espeak', localService: true },
    { name: 'Microsoft Gonzalo Online (Natural) - Spanish (Colombia)', lang: 'es-CO', voiceURI: 'gonzalo', localService: false },
    { name: 'Microsoft Dalia Online (Natural) - Spanish (Mexico)', lang: 'es-MX', voiceURI: 'dalia', localService: false },
  ]);
  assert.equal(picked?.voiceURI, 'dalia');
});

test('Max Level 1 victory dialogue keeps Max speaker/voice without Cuerda Mágica de Arrastre line', () => {
  const maxVictory = VICTORY_DIALOGUE_LINES.find((d) => d.id === 'victory-max');
  assert.ok(maxVictory);
  assert.equal(maxVictory.speaker, 'max');
  assert.doesNotMatch(maxVictory.text, /cuerda|arrastre/i);
  assert.doesNotMatch(maxVictory.voiceText || '', /cuerda|arrastre/i);
});

test('Level 4 Lula bunny voice profile uses fun playful Laomedeia, purges legacy cache entries, and registers static WAVs', async () => {
  const {
    UNIFIED_LULA_VOICE_PROFILE,
    LULA_VOICE_CACHE_TAG,
    isVerifiedUnifiedLulaAssetUrl,
  } = await import('./voiceConfig');
  const { L4_AUDIO } = await import('./level4Rules');

  assert.equal(UNIFIED_LULA_VOICE_PROFILE.speaker, 'lula');
  assert.equal(UNIFIED_LULA_VOICE_PROFILE.voiceName, 'Laomedeia');
  assert.match(UNIFIED_LULA_VOICE_PROFILE.style, /playful|joyful|bubbly|fun/i);
  assert.ok(UNIFIED_LULA_VOICE_PROFILE.webSpeech.pitch >= 1.25);
  assert.ok(UNIFIED_LULA_VOICE_PROFILE.webSpeech.rate >= 1.1);

  assert.equal(
    shouldPurgeLegacyTtsCacheKey('unified-v8:gemini-3.8-flash-lite-tts:lula:¡Hola Max!'),
    true,
  );
  assert.equal(
    shouldPurgeLegacyTtsCacheKey('lula-joy-v9:gemini-3.8-flash-lite-tts:lula:¡Hola Max!'),
    true,
  );
  const freshLulaKey = buildUnifiedTtsCacheKey(UNIFIED_TTS_MODEL, 'lula', '¡Hola Max!');
  assert.ok(freshLulaKey.startsWith(`${LULA_VOICE_CACHE_TAG}:`));
  assert.equal(shouldPurgeLegacyTtsCacheKey(freshLulaKey), false);

  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.introLula1), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.introLula3), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.victoryLula), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.gatePrompt), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.chatArch), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.nearBridge), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.nearArch), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.basketPrompt), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.meadowStart), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.ready1), true);
  assert.equal(isVerifiedUnifiedLulaAssetUrl(L4_AUDIO.station4Done), true);
});

test('resolveAssetUrl converts leading-slash /assets/* to relative ./assets/* for subpath hosting like GitHub Pages', async () => {
  const { resolveAssetUrl } = await import('./assetUrl');
  assert.equal(resolveAssetUrl('/assets/audio/l1-intro-1.mp3'), './assets/audio/l1-intro-1.mp3');
  assert.equal(resolveAssetUrl('/assets/aistudio/presentacion_juego_157f1a04.mp4'), './assets/aistudio/presentacion_juego_157f1a04.mp4');
  assert.equal(resolveAssetUrl('https://example.com/foo.mp4'), 'https://example.com/foo.mp4');
  assert.equal(resolveAssetUrl('data:image/png;base64,abc'), 'data:image/png;base64,abc');
});

