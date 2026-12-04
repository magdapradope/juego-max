import type {
  CaveCheckpoint,
  CaveLeverItem,
  CaveMovingPlatform,
  CaveRamp,
  CaveSecretAlcove,
  CaveStalactite,
  CaveStationId,
  CaveStationSpot,
  CaveZoneId,
  DialogueLine,
  ExtractionTankState,
  LunaContextEventType,
  SolidBox,
  StaticPlatform,
} from './types';

export const L3_START_TOTAL = 523;
export const L3_SUBTRACT_TARGET = 275;
export const L3_EXPECTED_REMAINING = 248; // 523 - 275 = 248 (hidden until discovered!)

export const L3_COLLECT_U = 5;
export const L3_COLLECT_D = 7;
export const L3_COLLECT_C = 2;
export const L3_COLLECT_TOTAL_GOAL = 275; // 5*1 + 7*10 + 2*100 = 275 luces encendidas

export const L3_LIGHTS_U = 8;
export const L3_LIGHTS_D = 40; // 4 clusters × 10
export const L3_LIGHTS_C = 200; // 2 Great Cores × 100
export const L3_LIGHTS_TOTAL_GOAL = 248;

export const L3_SPAWN_POS = { x: 0, y: 0, z: 9.8, yaw: Math.PI } as const;
export const L3_LUNA_INITIAL_POS = { x: -2.6, y: 0.85, z: 9.2 } as const;
export const L3_CENTRAL_TANK_POS = { x: 0, y: 0, z: 2.5 } as const;
export const L3_BRONZE_DOOR_POS = { x: 0, y: 0, z: -20.85 } as const;

// Use empty audioUrl on rewritten Level 3 narrative lines so runtime TTS speaks
// the exact text using Max's preserved Level 1 voice ('Puck') and Luna's ('Kore').
export const L3_AUDIO = {
  intro1: '',
  intro2: '/assets/audio/l3-intro-2.mp3',
  intro3: '',
  crystalHit: '',
  crystalAll: '',
  tankFrost: '',
  tankReveal: '',
  tankShatter: '',
  tankHint: '',
  tankSolved: '',
  maxUnbundleU: '/assets/audio/l3-max-unbundle-u.mp3',
  doorPrompt: '',
  chatExplore: '',
  chatTank: '',
  chatDoor: '',
  victory1: '',
  victory2: '/assets/audio/l3-victory-2.mp3',
} as const;

export const LEVEL3_FAREWELL_POST_VOICE_DELAY_MS = 900;
export const LEVEL3_VICTORY_VOICE_ESTIMATED_MS = 15_500;

export function getLevel3FarewellFallbackDelayMs(muted: boolean): number {
  return muted ? 7200 : LEVEL3_VICTORY_VOICE_ESTIMATED_MS + 9000;
}

export function shouldWaitForLevel3VictoryVoice(params: {
  muted: boolean;
  voiceEnded: boolean;
  isVoiceSpeaking: boolean;
}): boolean {
  if (params.muted || params.voiceEnded) return false;
  return params.isVoiceSpeaking;
}

export const INITIAL_LEVEL3_DIALOGUES: DialogueLine[] = [
  {
    id: 'l3-intro-1',
    speaker: 'luna',
    speakerName: 'Luna',
    expression: 'sabia',
    text: 'Uuu, uuu... Bienvenido a la Cueva de los Enigmas, Max. En total había 523 luces en el Gran Tanque, pero solo 275 siguen encendidas en los túneles. Recoge todas las Unidades, Decenas y Centenas en la misma misión.',
    audioUrl: L3_AUDIO.intro1,
  },
  {
    id: 'l3-intro-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Entendido, Luna! Con mi Linterna de Cristal [F] iluminaré y recogeré 5 Unidades azules (×1), 7 Decenas verdes (×10) y 2 Centenas doradas (×100) por toda la cueva.',
    audioUrl: L3_AUDIO.intro2,
  },
  {
    id: 'l3-intro-3',
    speaker: 'luna',
    speakerName: 'Luna',
    expression: 'alegre',
    text: '¡Te esperaré tranquila junto a la Máquina Central! Cuando reúnas las 275 luces, vuelve aquí para resolver completo el enigma 523 − 275 y abrir la Puerta de Bronce.',
    voiceText:
      '¡Te esperaré tranquila junto a la Máquina Central! Cuando reúnas las doscientas setenta y cinco luces, vuelve aquí para resolver completo el enigma quinientos veintitrés menos doscientos setenta y cinco y abrir la Puerta de Bronce.',
    audioUrl: L3_AUDIO.intro3,
  },
];

export const VICTORY_LEVEL3_DIALOGUES: DialogueLine[] = [
  {
    id: 'l3-victory-1',
    speaker: 'luna',
    speakerName: 'Luna',
    expression: 'feliz',
    text: '¡Uuu, qué brillante detective eres, Max! Reuniste 275 luces y resolviste el gran enigma: 523 − 275 = 248 luces restauradas. Toma estos Guantes de Recolección para seguir hacia la pradera.',
    voiceText:
      '¡Uuu, qué brillante detective eres, Max! Reuniste doscientas setenta y cinco luces y resolviste el gran enigma: quinientos veintitrés menos doscientos setenta y cinco es igual a doscientas cuarenta y ocho luces restauradas. Toma estos Guantes de Recolección para seguir hacia la pradera.',
    audioUrl: L3_AUDIO.victory1,
  },
  {
    id: 'l3-victory-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Lo logramos, Luna! ¡Toda la cueva brilla con las 248 luces y la Puerta de Bronce está abierta! ¡Sigamos nuestra aventura!',
    audioUrl: L3_AUDIO.victory2,
  },
];

export function computeTankTotals(
  state: Pick<
    ExtractionTankState,
    'tankC' | 'tankD' | 'tankU' | 'extractedC' | 'extractedD' | 'extractedU'
  >,
) {
  const tankTotal = state.tankC * 100 + state.tankD * 10 + state.tankU;
  const extractedTotal = state.extractedC * 100 + state.extractedD * 10 + state.extractedU;
  return {
    tankTotal,
    extractedTotal,
    conservedTotal: tankTotal + extractedTotal,
  };
}

// 14 collectible lights across open West, East, and North wings:
// 5 Unidades (5 × 1 = 5) + 7 Decenas (7 × 10 = 70) + 2 Centenas (2 × 100 = 200) = 275
export const CAVE_LEVERS_INITIAL: CaveLeverItem[] = [
  {
    id: 'crys-u-1',
    kind: 'unit',
    value: 1,
    label: 'Unidad · Galería Oeste',
    zoneLabel: 'Galería Oeste (U)',
    x: -7.6,
    y: 0,
    z: 9.8,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-u-2',
    kind: 'unit',
    value: 1,
    label: 'Unidad · Terraza Oeste',
    zoneLabel: 'Terraza Oeste (U)',
    x: -13.0,
    y: 0.85,
    z: 9.2,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-u-3',
    kind: 'unit',
    value: 1,
    label: 'Unidad · Roca Luminosa',
    zoneLabel: 'Salto Oeste (U)',
    x: -12.4,
    y: 0.95,
    z: 4.5,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-u-4',
    kind: 'unit',
    value: 1,
    label: 'Unidad · Balcón Azul',
    zoneLabel: 'Mirador Oeste (U)',
    x: -12.2,
    y: 1.4,
    z: -0.4,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-u-5',
    kind: 'unit',
    value: 1,
    label: 'Unidad · Rampa Oeste',
    zoneLabel: 'Balcón Oeste (U)',
    x: -7.8,
    y: 1.4,
    z: 0.2,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-d-1',
    kind: 'ten',
    value: 10,
    label: 'Decena · Pasaje Este',
    zoneLabel: 'Pasaje Este (D)',
    x: 7.4,
    y: 0,
    z: 11.4,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-d-2',
    kind: 'ten',
    value: 10,
    label: 'Decena · Terraza Este',
    zoneLabel: 'Terraza Este (D)',
    x: 10.2,
    y: 1.0,
    z: 4.8,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-d-3',
    kind: 'ten',
    value: 10,
    label: 'Decena · Puente Verde',
    zoneLabel: 'Puente Este (D)',
    x: 7.5,
    y: 1.05,
    z: 0.0,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-d-4',
    kind: 'ten',
    value: 10,
    label: 'Decena · Isla Este',
    zoneLabel: 'Isla Este (D)',
    x: 12.6,
    y: 1.65,
    z: -3.2,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-d-5',
    kind: 'ten',
    value: 10,
    label: 'Decena · Balcón Este Norte',
    zoneLabel: 'Balcón Este (D)',
    x: 7.8,
    y: 2.15,
    z: -7.0,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-d-6',
    kind: 'ten',
    value: 10,
    label: 'Decena · Altar Este',
    zoneLabel: 'Cumbre Este (D)',
    x: 12.0,
    y: 2.15,
    z: -7.2,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-d-7',
    kind: 'ten',
    value: 10,
    label: 'Decena · Mirador Noreste',
    zoneLabel: 'Cámara Noreste (D)',
    x: 9.5,
    y: 1.35,
    z: -13.2,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-c-1',
    kind: 'hundred',
    value: 100,
    label: 'Centena · Santuario Noroeste',
    zoneLabel: 'Santuario Norte (C)',
    x: -10.4,
    y: 2.45,
    z: -19.1,
    activated: false,
    fogCleared: false,
    collected: false,
  },
  {
    id: 'crys-c-2',
    kind: 'hundred',
    value: 100,
    label: 'Centena · Mirador Noreste Alto',
    zoneLabel: 'Mirador Norte (C)',
    x: 9.6,
    y: 1.9,
    z: -17.6,
    activated: false,
    fogCleared: false,
    collected: false,
  },
];

export const L3_CRYSTAL_TARGET = CAVE_LEVERS_INITIAL.length;

export function createCaveLevers(): CaveLeverItem[] {
  return CAVE_LEVERS_INITIAL.map((l) => ({ ...l }));
}

export const CAVE_STATIONS: CaveStationSpot[] = [
  {
    id: 'central',
    zone: 'hub',
    x: 0,
    y: 0,
    z: 2.5,
    perchX: -2.35,
    perchY: 0.85,
    perchZ: 3.1,
    label: 'Máquina Central',
    subtitle: 'Resuelve 523 − 275 y forja la Llave del Destello',
  },
];

export const CAVE_SECRETS_INITIAL: CaveSecretAlcove[] = [
  {
    id: 'secret-1',
    zone: 'stage1',
    x: -14.0,
    y: 0.85,
    z: 11.6,
    label: 'Gruta Secreta de Cristal Azul',
    discovered: false,
  },
  {
    id: 'secret-2',
    zone: 'stage3',
    x: 10.6,
    y: 1.9,
    z: -18.2,
    label: 'Mirador Secreto de los Núcleos',
    discovered: false,
  },
];

export function createCaveSecrets(): CaveSecretAlcove[] {
  return CAVE_SECRETS_INITIAL.map((s) => ({ ...s }));
}

export const CAVE_CHECKPOINTS: CaveCheckpoint[] = [
  { id: 'cp-hub', zone: 'hub', x: 0, y: 0, z: 9.8, label: 'Entrada de la Cueva' },
  { id: 'cp-e1-entry', zone: 'stage1', x: -6.2, y: 0, z: 8.6, label: 'Galería Oeste' },
  { id: 'cp-e1-ledge', zone: 'stage1', x: -12.6, y: 0.85, z: 8.4, label: 'Terraza Oeste' },
  { id: 'cp-e1-station', zone: 'stage1', x: -10.4, y: 1.4, z: 0.4, label: 'Balcón Oeste' },
  { id: 'cp-e2-entry', zone: 'stage2', x: 6.8, y: 0, z: 11.0, label: 'Pasaje Este' },
  { id: 'cp-e2-plat', zone: 'stage2', x: 7.5, y: 1.0, z: 4.8, label: 'Antes del Puente' },
  { id: 'cp-e2-station', zone: 'stage2', x: 10.2, y: 2.15, z: -7.4, label: 'Cumbre Este' },
  { id: 'cp-e3-entry', zone: 'stage3', x: 0, y: 0, z: -11.5, label: 'Cámara Norte' },
  { id: 'cp-e3-station', zone: 'stage3', x: -8.6, y: 2.45, z: -19.1, label: 'Santuario Norte' },
];

// Smooth walkable sloped ramps rendered 1:1 in caveWorldBuilder.ts
export const CAVE_RAMPS: CaveRamp[] = [
  {
    id: 'ramp-e1-a',
    zone: 'stage1',
    axis: 'x',
    minX: -11.4,
    maxX: -8.2,
    minZ: 7.2,
    maxZ: 10.2,
    axisStart: -8.2,
    axisEnd: -11.4,
    yStart: 0,
    yEnd: 0.85,
    label: 'Rampa Galería Oeste',
  },
  {
    id: 'ramp-e1-b',
    zone: 'stage1',
    axis: 'z',
    minX: -8.8,
    maxX: -6.2,
    minZ: 1.2,
    maxZ: 6.2,
    axisStart: 6.2,
    axisEnd: 1.2,
    yStart: 0,
    yEnd: 1.4,
    label: 'Rampa Este de Unidades',
  },
  {
    id: 'ramp-e2-a',
    zone: 'stage2',
    axis: 'z',
    minX: 6.2,
    maxX: 8.8,
    minZ: 6.6,
    maxZ: 10.6,
    axisStart: 10.6,
    axisEnd: 6.6,
    yStart: 0,
    yEnd: 1.0,
    label: 'Rampa Entrada Este',
  },
  {
    id: 'ramp-e2-b',
    zone: 'stage2',
    axis: 'z',
    minX: 6.2,
    maxX: 9.0,
    minZ: -5.8,
    maxZ: -3.2,
    axisStart: -3.2,
    axisEnd: -5.8,
    yStart: 1.05,
    yEnd: 2.15,
    label: 'Rampa Norte de Decenas',
  },
  {
    id: 'ramp-e2-c',
    zone: 'stage2',
    axis: 'z',
    minX: 11.2,
    maxX: 14.0,
    minZ: -6.0,
    maxZ: -4.2,
    axisStart: -4.2,
    axisEnd: -6.0,
    yStart: 1.65,
    yEnd: 2.15,
    label: 'Rampa Cristal Móvil',
  },
  {
    id: 'ramp-e3-w',
    zone: 'stage3',
    axis: 'x',
    minX: -8.4,
    maxX: -4.4,
    minZ: -14.2,
    maxZ: -11.4,
    axisStart: -4.4,
    axisEnd: -8.4,
    yStart: 0,
    yEnd: 1.35,
    label: 'Rampa Cámara Norte Oeste',
  },
  {
    id: 'ramp-e3-n',
    zone: 'stage3',
    axis: 'z',
    minX: -11.4,
    maxX: -8.4,
    minZ: -18.0,
    maxZ: -14.8,
    axisStart: -14.8,
    axisEnd: -18.0,
    yStart: 1.35,
    yEnd: 2.45,
    label: 'Rampa Santuario Centenas',
  },
  {
    id: 'ramp-e3-e',
    zone: 'stage3',
    axis: 'x',
    minX: 4.4,
    maxX: 7.4,
    minZ: -14.4,
    maxZ: -11.6,
    axisStart: 4.4,
    axisEnd: 7.4,
    yStart: 0,
    yEnd: 1.35,
    label: 'Rampa Mirador Este',
  },
];

// Flat platforms, bridges, stepping stones, and station terraces
export const CAVE_PLATFORMS: StaticPlatform[] = [
  // Stage 1 platforms & stepping stone
  {
    id: 'plat-e1-a',
    minX: -15.2,
    maxX: -11.4,
    minZ: 6.6,
    maxZ: 12.8,
    topY: 0.85,
    bottomY: 0,
    kind: 'ledge',
  },
  {
    id: 'rock-e1-1',
    minX: -13.7,
    maxX: -11.1,
    minZ: 3.5,
    maxZ: 5.5,
    topY: 0.95,
    bottomY: -1.8,
    kind: 'rock',
  },
  {
    id: 'plat-station1',
    minX: -15.2,
    maxX: -6.2,
    minZ: -3.2,
    maxZ: 2.2,
    topY: 1.4,
    bottomY: 0,
    kind: 'ledge',
  },
  // Stage 2 platforms, bridge & stepping stone
  {
    id: 'plat-e2-a',
    minX: 5.8,
    maxX: 13.8,
    minZ: 3.2,
    maxZ: 6.6,
    topY: 1.0,
    bottomY: 0,
    kind: 'ledge',
  },
  {
    id: 'bridge-e2',
    minX: 6.2,
    maxX: 8.8,
    minZ: -3.2,
    maxZ: 3.2,
    topY: 1.05,
    bottomY: 0.72,
    kind: 'ledge',
  },
  {
    id: 'plat-e2-land',
    minX: 10.6,
    maxX: 14.6,
    minZ: -4.2,
    maxZ: -2.3,
    topY: 1.65,
    bottomY: -1.8,
    kind: 'ledge',
  },
  {
    id: 'plat-station2',
    minX: 5.8,
    maxX: 14.8,
    minZ: -8.3,
    maxZ: -5.5,
    topY: 2.15,
    bottomY: 0,
    kind: 'ledge',
  },
  // Stage 3 platforms & descent steps
  {
    id: 'plat-e3-w1',
    minX: -12.0,
    maxX: -8.4,
    minZ: -14.8,
    maxZ: -11.2,
    topY: 1.35,
    bottomY: 0,
    kind: 'ledge',
  },
  {
    id: 'plat-station3',
    minX: -14.8,
    maxX: -6.0,
    minZ: -20.4,
    maxZ: -18.0,
    topY: 2.45,
    bottomY: 0,
    kind: 'ledge',
  },
  {
    id: 'plat-e3-step-down',
    minX: -6.0,
    maxX: -3.8,
    minZ: -18.6,
    maxZ: -15.6,
    topY: 1.2,
    bottomY: 0,
    kind: 'rock',
  },
  {
    id: 'plat-e3-e1',
    minX: 7.4,
    maxX: 11.6,
    minZ: -15.2,
    maxZ: -11.4,
    topY: 1.35,
    bottomY: 0,
    kind: 'ledge',
  },
  {
    id: 'plat-e3-e2',
    minX: 8.4,
    maxX: 12.6,
    minZ: -19.6,
    maxZ: -16.4,
    topY: 1.9,
    bottomY: 0,
    kind: 'ledge',
  },
  // Hub Luna initial perch
  {
    id: 'luna-perch',
    minX: -3.3,
    maxX: -1.9,
    minZ: 8.5,
    maxZ: 9.9,
    topY: 0.85,
    bottomY: 0,
    kind: 'pedestal',
  },
];

export const CAVE_MOVING_PLATFORMS: CaveMovingPlatform[] = [
  {
    id: 'moving-e2',
    zone: 'stage2',
    baseX: 12.4,
    baseY: 1.35,
    baseZ: 0.45,
    halfWidth: 1.45,
    halfDepth: 1.35,
    thickness: 0.34,
    ampX: 0,
    ampZ: 1.55,
    speed: 1.05,
    phase: 0,
  },
];

// Mist Chasm abyss areas where Max safely respawns at checkpoint if he steps off bridges/stones
export const CAVE_CHASMS: SolidBox[] = [
  { id: 'chasm-e1', minX: -15.2, maxX: -9.8, minZ: 2.2, maxZ: 6.6, topY: 0, bottomY: -2.4 },
  { id: 'chasm-e2', minX: 5.4, maxX: 15.2, minZ: -5.8, maxZ: 3.2, topY: 0, bottomY: -2.4 },
  { id: 'chasm-e3-w', minX: -15.2, maxX: -6.2, minZ: -18.0, maxZ: -14.8, topY: 0, bottomY: -2.4 },
];

export const CAVE_STALACTITES: CaveStalactite[] = [
  // Boulder & crystal stalactite columns clear of ramps and doorways
  { id: 'stal-e1-boulder', x: -7.1, z: 7.4, radius: 0.85 },
  { id: 'stal-e1-n', x: -12.6, z: -5.6, radius: 0.68 },
  { id: 'stal-e2-s', x: 11.8, z: 9.6, radius: 0.72 },
  { id: 'stal-e3-pl', x: -3.5, z: -15.6, radius: 0.6 },
  { id: 'stal-e3-pr', x: 3.5, z: -15.6, radius: 0.6 },
  { id: 'stal-e3-nl', x: -3.5, z: -18.8, radius: 0.6 },
  { id: 'stal-e3-nr', x: 3.5, z: -18.8, radius: 0.6 },
  // Great Energy Cores in Stage 3 (solid plinths!)
  { id: 'core-1', x: -5.6, z: -19.2, radius: 0.82 },
  { id: 'core-2', x: 5.6, z: -19.2, radius: 0.82 },
  // Icy dripping hazard stalactites (clear of main paths, easily dodgeable)
  { id: 'hazard-hub', x: 2.3, z: 6.4, radius: 0.52, isHazard: true },
  { id: 'hazard-e1', x: -7.8, z: -5.2, radius: 0.52, isHazard: true },
  { id: 'hazard-e2', x: 10.6, z: 11.8, radius: 0.52, isHazard: true },
];

export const CAVE_PERIMETER_WALLS: SolidBox[] = [
  { id: 'perim-west', minX: -18.5, maxX: -15.5, minZ: -23.0, maxZ: 15.0, topY: 6.0, bottomY: 0 },
  { id: 'perim-east', minX: 15.5, maxX: 18.5, minZ: -23.0, maxZ: 15.0, topY: 6.0, bottomY: 0 },
  { id: 'perim-south', minX: -18.5, maxX: 18.5, minZ: 13.8, maxZ: 16.5, topY: 6.0, bottomY: 0 },
  { id: 'perim-nw', minX: -18.5, maxX: -2.2, minZ: -23.0, maxZ: -20.8, topY: 6.0, bottomY: 0 },
  { id: 'perim-ne', minX: 2.2, maxX: 18.5, minZ: -23.0, maxZ: -20.8, topY: 6.0, bottomY: 0 },
  { id: 'door-pillar-l', minX: -3.0, maxX: -2.0, minZ: -21.5, maxZ: -20.3, topY: 6.0, bottomY: 0 },
  { id: 'door-pillar-r', minX: 2.0, maxX: 3.0, minZ: -21.5, maxZ: -20.3, topY: 6.0, bottomY: 0 },
];

export const CAVE_LABYRINTH_WALLS: SolidBox[] = [
  // Hub -> West Wing (Stage 1 open archway at Z ∈ [5.2, 11.2])
  { id: 'wall-hub-west-n', minX: -5.0, maxX: -4.0, minZ: -9.2, maxZ: 5.2, topY: 3.6, bottomY: 0 },
  { id: 'wall-hub-west-s', minX: -5.0, maxX: -4.0, minZ: 11.2, maxZ: 13.8, topY: 3.6, bottomY: 0 },
  // Hub -> East Wing (Stage 2 archway at Z ∈ [4.8, 10.2])
  { id: 'wall-hub-east-n', minX: 4.0, maxX: 5.0, minZ: -9.2, maxZ: 4.8, topY: 3.6, bottomY: 0 },
  { id: 'wall-hub-east-s', minX: 4.0, maxX: 5.0, minZ: 10.2, maxZ: 13.8, topY: 3.6, bottomY: 0 },
  // North Wing divider (Stage 3 archway at X ∈ [-3.2, 3.2])
  { id: 'wall-north-w', minX: -15.5, maxX: -3.2, minZ: -10.2, maxZ: -9.2, topY: 3.6, bottomY: 0 },
  { id: 'wall-north-e', minX: 3.2, maxX: 15.5, minZ: -10.2, maxZ: -9.2, topY: 3.6, bottomY: 0 },
];

// Open cavern mission: no barriers block wings so U, D, and C can all be collected freely
export const CAVE_STAGE_BARRIERS: Array<{ id: string; stageRequired: 1 | 2; box: SolidBox }> = [];

export const CAVE_SOLID_BOXES: SolidBox[] = [
  // Central Extraction Tank & Forging Console at (0, 2.5)
  {
    id: 'cave-tank-console',
    minX: -1.85,
    maxX: 1.85,
    minZ: 1.55,
    maxZ: 3.45,
    topY: 3.4,
    bottomY: 0,
  },
];

const CLOSED_DOOR_BOX: SolidBox = {
  id: 'closed-bronze-door',
  minX: -2.2,
  maxX: 2.2,
  minZ: -21.4,
  maxZ: -20.3,
  topY: 6.0,
  bottomY: 0,
};

export function computeLeversSummary(levers: readonly CaveLeverItem[]) {
  let units = 0;
  let tens = 0;
  let hundreds = 0;
  let collectedCount = 0;
  let activeCount = 0;

  for (const l of levers) {
    if (l.activated) activeCount += 1;
    if (l.collected) {
      collectedCount += 1;
      if (l.kind === 'unit') units += 1;
      else if (l.kind === 'ten') tens += 1;
      else if (l.kind === 'hundred') hundreds += 1;
    }
  }

  const collectedTotal = units + tens * 10 + hundreds * 100;
  const totalCount = levers.length;
  const allCollected = collectedCount >= totalCount;

  return {
    units,
    tens,
    hundreds,
    collectedTotal,
    collectedCount,
    activeCount,
    totalCount,
    allLit: activeCount >= totalCount,
    allCollected,
    readyToSolve: collectedTotal >= L3_COLLECT_TOTAL_GOAL || allCollected,
  };
}

export function findCaveLanternTargets(
  levers: readonly CaveLeverItem[],
  playerX: number,
  playerZ: number,
  maxRange = 4.6,
): Array<{ lever: CaveLeverItem; distance: number }> {
  return levers
    .filter((l) => !l.activated)
    .map((lever) => ({
      lever,
      distance: Math.hypot(lever.x - playerX, lever.z - playerZ),
    }))
    .filter((entry) => entry.distance <= maxRange)
    .sort((a, b) => a.distance - b.distance);
}

export function getCaveMovingPlatformPosition(
  platform: CaveMovingPlatform,
  elapsedSec: number,
): { x: number; y: number; z: number } {
  const s = Math.sin(elapsedSec * platform.speed + platform.phase);
  return {
    x: platform.baseX + s * platform.ampX,
    y: platform.baseY,
    z: platform.baseZ + s * platform.ampZ,
  };
}

export function getCaveRampY(ramp: CaveRamp, x: number, z: number): number {
  const coord = ramp.axis === 'x' ? x : z;
  const span = ramp.axisEnd - ramp.axisStart;
  const rawT = Math.abs(span) < 1e-5 ? 0 : (coord - ramp.axisStart) / span;
  const t = Math.max(0, Math.min(1, rawT));
  return ramp.yStart + (ramp.yEnd - ramp.yStart) * t;
}

export function getCaveFloorY(
  x: number,
  z: number,
  prevY: number,
  elapsedSec = 0,
  prevElapsedSec = 0,
): {
  floorY: number;
  platformId: string | null;
  onRamp: boolean;
  onMovingPlatform: boolean;
  deltaX: number;
  deltaZ: number;
  inChasm: boolean;
} {
  let floorY = 0;
  let platformId: string | null = null;
  let onRamp = false;
  let onMovingPlatform = false;
  let deltaX = 0;
  let deltaZ = 0;

  let insideChasm = false;
  for (const ch of CAVE_CHASMS) {
    if (x >= ch.minX && x <= ch.maxX && z >= ch.minZ && z <= ch.maxZ) {
      insideChasm = true;
      break;
    }
  }
  if (insideChasm) {
    floorY = -2.4;
  }

  for (const r of CAVE_RAMPS) {
    if (x >= r.minX - 0.14 && x <= r.maxX + 0.14 && z >= r.minZ - 0.14 && z <= r.maxZ + 0.14) {
      const ry = getCaveRampY(r, x, z);
      // Generous step-up allowance along ramps so walking onto or up a slope never hits an invisible wall
      if (prevY >= ry - 0.52 && (ry > floorY || (ry === 0 && floorY === 0 && !onRamp))) {
        floorY = ry;
        platformId = r.id;
        onRamp = true;
      }
    }
  }

  for (const p of CAVE_PLATFORMS) {
    if (x >= p.minX - 0.18 && x <= p.maxX + 0.18 && z >= p.minZ - 0.18 && z <= p.maxZ + 0.18) {
      if (prevY >= p.topY - 0.52 && p.topY > floorY) {
        floorY = p.topY;
        platformId = p.id;
        onRamp = false;
      }
    }
  }

  for (const mp of CAVE_MOVING_PLATFORMS) {
    const cur = getCaveMovingPlatformPosition(mp, elapsedSec);
    if (
      Math.abs(x - cur.x) <= mp.halfWidth + 0.16 &&
      Math.abs(z - cur.z) <= mp.halfDepth + 0.16 &&
      prevY >= cur.y - 0.52 &&
      cur.y > floorY
    ) {
      const prev = getCaveMovingPlatformPosition(mp, prevElapsedSec);
      floorY = cur.y;
      platformId = mp.id;
      onRamp = false;
      onMovingPlatform = true;
      deltaX = cur.x - prev.x;
      deltaZ = cur.z - prev.z;
    }
  }

  return {
    floorY,
    platformId,
    onRamp,
    onMovingPlatform,
    deltaX,
    deltaZ,
    inChasm: insideChasm && platformId === null,
  };
}

function pushOutOfBox(
  nx: number,
  nz: number,
  box: SolidBox,
  radius: number,
): { x: number; z: number } {
  const cx = Math.max(box.minX, Math.min(box.maxX, nx));
  const cz = Math.max(box.minZ, Math.min(box.maxZ, nz));
  const dx = nx - cx;
  const dz = nz - cz;
  const d = Math.hypot(dx, dz);

  if (d >= radius) {
    return { x: nx, z: nz };
  }
  if (d > 0.0001) {
    return {
      x: cx + (dx / d) * radius,
      z: cz + (dz / d) * radius,
    };
  }
  const distLeft = Math.abs(nx - box.minX);
  const distRight = Math.abs(box.maxX - nx);
  const distBack = Math.abs(nz - box.minZ);
  const distFront = Math.abs(box.maxZ - nz);
  const m = Math.min(distLeft, distRight, distBack, distFront);
  if (m === distLeft) return { x: box.minX - radius, z: nz };
  if (m === distRight) return { x: box.maxX + radius, z: nz };
  if (m === distBack) return { x: nx, z: box.minZ - radius };
  return { x: nx, z: box.maxZ + radius };
}

function pointOnRampAtOrNear(x: number, z: number, playerY: number): boolean {
  for (const r of CAVE_RAMPS) {
    if (x >= r.minX - 0.25 && x <= r.maxX + 0.25 && z >= r.minZ - 0.25 && z <= r.maxZ + 0.25) {
      const ry = getCaveRampY(r, x, z);
      if (Math.abs(playerY - ry) < 0.7) return true;
    }
  }
  return false;
}

export function getActiveCaveSolidBoxes(
  doorOpen: boolean,
  stage1Done = true,
  stage2Done = true,
): SolidBox[] {
  const list: SolidBox[] = [
    ...CAVE_PERIMETER_WALLS,
    ...CAVE_LABYRINTH_WALLS,
    ...CAVE_SOLID_BOXES,
  ];
  if (!doorOpen) list.push(CLOSED_DOOR_BOX);
  for (const b of CAVE_STAGE_BARRIERS) {
    if ((b.stageRequired === 1 && !stage1Done) || (b.stageRequired === 2 && !stage2Done)) {
      list.push(b.box);
    }
  }
  return list;
}

export function resolveCaveCollisions(
  x: number,
  z: number,
  playerRadius: number,
  doorOpen: boolean,
  playerY: number,
  stage1Done = true,
  stage2Done = true,
): { x: number; z: number; hitHazard: boolean; hitBarrierStage: 1 | 2 | null } {
  let nx = Math.max(-15.5 + playerRadius, Math.min(15.5 - playerRadius, x));
  const minZ = doorOpen ? -26.5 : -20.8 + playerRadius;
  let nz = Math.max(minZ, Math.min(13.8 - playerRadius, z));
  let hitHazard = false;
  let hitBarrierStage: 1 | 2 | null = null;

  const onRampNow = pointOnRampAtOrNear(nx, nz, playerY);

  for (let pass = 0; pass < 4; pass++) {
    for (const wall of CAVE_PERIMETER_WALLS) {
      if (doorOpen && nz < -20.2 && (wall.id === 'perim-nw' || wall.id === 'perim-ne')) {
        continue;
      }
      if (playerY < wall.topY - 0.25) {
        const res = pushOutOfBox(nx, nz, wall, playerRadius);
        nx = res.x;
        nz = res.z;
      }
    }

    if (!doorOpen) {
      const doorRes = pushOutOfBox(nx, nz, CLOSED_DOOR_BOX, playerRadius);
      nx = doorRes.x;
      nz = doorRes.z;
    } else if (nz < -19.8 && Math.abs(nx) > 1.85 - playerRadius) {
      nx = Math.sign(nx) * (1.85 - playerRadius);
    }

    for (const wall of CAVE_LABYRINTH_WALLS) {
      if (playerY < wall.topY - 0.25) {
        const res = pushOutOfBox(nx, nz, wall, playerRadius);
        nx = res.x;
        nz = res.z;
      }
    }

    for (const barrier of CAVE_STAGE_BARRIERS) {
      const locked =
        (barrier.stageRequired === 1 && !stage1Done) ||
        (barrier.stageRequired === 2 && !stage2Done);
      if (locked && playerY < barrier.box.topY - 0.25) {
        const res = pushOutOfBox(nx, nz, barrier.box, playerRadius);
        if (res.x !== nx || res.z !== nz) {
          hitBarrierStage = barrier.stageRequired;
        }
        nx = res.x;
        nz = res.z;
      }
    }

    for (const box of CAVE_SOLID_BOXES) {
      if (playerY < box.topY - 0.25 && playerY >= box.bottomY - 0.4) {
        const res = pushOutOfBox(nx, nz, box, playerRadius);
        nx = res.x;
        nz = res.z;
      }
    }

    for (const s of CAVE_STALACTITES) {
      const dx = nx - s.x;
      const dz = nz - s.z;
      const d = Math.hypot(dx, dz);
      const minDist = s.radius + playerRadius;
      if (d < minDist) {
        const push = s.isHazard && pass === 0 ? minDist + 0.35 : minDist;
        if (s.isHazard) hitHazard = true;
        if (d > 0.0001) {
          nx = s.x + (dx / d) * push;
          nz = s.z + (dz / d) * push;
        } else {
          nz = s.z + push;
        }
      }
    }

    for (const p of CAVE_PLATFORMS) {
      // Allow stepping cleanly off a connected ramp onto the top surface without side-push
      if (!onRampNow && playerY < p.topY - 0.46) {
        const res = pushOutOfBox(nx, nz, p, playerRadius);
        nx = res.x;
        nz = res.z;
      }
    }
  }

  return { x: nx, z: nz, hitHazard, hitBarrierStage };
}

// Segment vs AABB intersection helper (returns earliest hit t in [0, 1] or null)
export function intersectSegmentAABB(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  box: SolidBox,
  pad = 0.22,
): number | null {
  const minX = box.minX - pad;
  const maxX = box.maxX + pad;
  const minY = box.bottomY - pad;
  const maxY = box.topY + pad;
  const minZ = box.minZ - pad;
  const maxZ = box.maxZ + pad;

  let tMin = 0;
  let tMax = 1;

  const checkAxis = (p: number, q: number, mn: number, mx: number): boolean => {
    const d = q - p;
    if (Math.abs(d) < 1e-6) {
      return p >= mn && p <= mx;
    }
    let t1 = (mn - p) / d;
    let t2 = (mx - p) / d;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    return tMin <= tMax;
  };

  if (!checkAxis(ax, bx, minX, maxX)) return null;
  if (!checkAxis(ay, by, minY, maxY)) return null;
  if (!checkAxis(az, bz, minZ, maxZ)) return null;

  return tMin >= 0 && tMin <= 1 ? tMin : null;
}

export function computeSmartCaveCamera(params: {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerVx: number;
  playerVz: number;
  playerYaw: number;
  camYaw: number;
  grounded: boolean;
  onRamp: boolean;
  doorOpen: boolean;
  stage1Done: boolean;
  stage2Done: boolean;
}): {
  posX: number;
  posY: number;
  posZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  occludedPulledIn: boolean;
} {
  const {
    playerX,
    playerY,
    playerZ,
    playerVx,
    playerVz,
    camYaw,
    grounded,
    onRamp,
    doorOpen,
    stage1Done,
    stage2Done,
  } = params;

  // Slightly closer camera in side corridors, wider in central/north chamber
  const inCorridor = Math.abs(playerX) > 4.2 && playerZ > -10;
  const desiredDist = inCorridor ? 4.8 : 5.75;
  const rampBoost = onRamp ? 0.45 : 0;
  const jumpBoost = !grounded ? 0.35 : 0;
  const desiredHeight = 2.85 + rampBoost + jumpBoost;

  // Dynamic look-ahead in Max's travel direction
  const speed = Math.hypot(playerVx, playerVz);
  const aheadFactor = Math.min(0.85, speed * 0.14);
  const dirAheadX = speed > 0.25 ? playerVx / speed : -Math.sin(camYaw);
  const dirAheadZ = speed > 0.25 ? playerVz / speed : -Math.cos(camYaw);

  const lookX = playerX + dirAheadX * aheadFactor;
  const lookY = Math.max(0, playerY) + 1.05;
  const lookZ = playerZ + dirAheadZ * aheadFactor;

  const anchorX = playerX;
  const anchorY = Math.max(0, playerY) + 1.15;
  const anchorZ = playerZ;

  let rawCamX = playerX + Math.sin(camYaw) * desiredDist;
  let rawCamY = Math.max(1.2, playerY + desiredHeight);
  let rawCamZ = playerZ + Math.cos(camYaw) * desiredDist;

  // Keep camera inside cavern ceiling/perimeter bounds gently
  rawCamX = Math.max(-15.1, Math.min(15.1, rawCamX));
  rawCamZ = Math.max(doorOpen ? -24.5 : -20.3, Math.min(14.6, rawCamZ));
  rawCamY = Math.min(6.4, rawCamY);

  // Occlusion pull-in against walls/pillars/barriers so Max is never hidden
  const occluders = getActiveCaveSolidBoxes(doorOpen, stage1Done, stage2Done);
  let bestT = 1.0;
  for (const box of occluders) {
    const t = intersectSegmentAABB(anchorX, anchorY, anchorZ, rawCamX, rawCamY, rawCamZ, box, 0.26);
    if (t !== null && t > 0.05 && t < bestT) {
      bestT = t;
    }
  }

  let occludedPulledIn = false;
  if (bestT < 0.98) {
    occludedPulledIn = true;
    const safeT = Math.max(0.32, bestT - 0.08);
    rawCamX = anchorX + (rawCamX - anchorX) * safeT;
    rawCamY = Math.max(anchorY + 0.55, anchorY + (rawCamY - anchorY) * safeT);
    rawCamZ = anchorZ + (rawCamZ - anchorZ) * safeT;
  }

  return {
    posX: rawCamX,
    posY: rawCamY,
    posZ: rawCamZ,
    lookX,
    lookY,
    lookZ,
    occludedPulledIn,
  };
}

export function getActiveCaveObjective(tank: ExtractionTankState): {
  stage: 1 | 2 | 3 | 4;
  stationId: CaveStationId | 'bronzeDoor';
  x: number;
  y: number;
  z: number;
  label: string;
} {
  if (tank.unlocked) {
    return {
      stage: 4,
      stationId: 'bronzeDoor',
      x: L3_BRONZE_DOOR_POS.x,
      y: L3_BRONZE_DOOR_POS.y,
      z: L3_BRONZE_DOOR_POS.z,
      label: 'Puerta de Bronce',
    };
  }
  const c = CAVE_STATIONS[0];
  return {
    stage: tank.readyToSolve ? 4 : 1,
    stationId: 'central',
    x: c.x,
    y: c.y,
    z: c.z,
    label: c.label,
  };
}

export function getZoneOfPoint(x: number, z: number): CaveZoneId {
  if (z < -10.2) return 'stage3';
  if (x <= -4.5) return 'stage1';
  if (x >= 4.5) return 'stage2';
  return 'hub';
}

export function computeLunaCompanionTarget(params: {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  objectiveX: number;
  objectiveY: number;
  objectiveZ: number;
  doorOpen: boolean;
  stage1Done: boolean;
  stage2Done: boolean;
  stage3Done?: boolean;
  unlocked?: boolean;
}): { x: number; y: number; z: number } {
  const { unlocked = false } = params;

  // Luna waits calmly on her fixed overlook perch beside the Central Machine (or Bronze Door when unlocked)
  if (unlocked) {
    return {
      x: -2.2,
      y: 1.55,
      z: L3_BRONZE_DOOR_POS.z + 2.8,
    };
  }

  const centralSpot = CAVE_STATIONS[0];
  return {
    x: centralSpot.perchX,
    y: centralSpot.perchY + 0.65,
    z: centralSpot.perchZ,
  };
}

export function evaluateLunaContextEvent(params: {
  playerX: number;
  playerY: number;
  playerZ: number;
  idleSeconds: number;
  lanternOn: boolean;
  tank: ExtractionTankState;
  lastEventType?: LunaContextEventType | null;
  requestedByPlayer?: boolean;
}): {
  type: LunaContextEventType;
  text: string;
  suggestMap?: boolean;
} | null {
  if (!params.requestedByPlayer) {
    return null;
  }
  const { playerX, playerY, playerZ, idleSeconds, lanternOn, tank } = params;
  const obj = getActiveCaveObjective(tank);
  const distToObj = Math.hypot(obj.x - playerX, obj.z - playerZ);

  // 1. Near Bronze Door when unlocked, or near Central Machine once all 275 lights are collected
  if (distToObj < 3.6 && (tank.unlocked || tank.readyToSolve)) {
    return {
      type: 'near_station',
      text: tank.unlocked
        ? '¡Llegamos a la Puerta de Bronce! Pulsa [E] para colocar tu Insignia y la Llave del Destello.'
        : '¡Ya reuniste las 275 luces! Pulsa [E] frente a la Máquina Central para resolver 523 − 275.',
    };
  }

  // 2. Physically near a Ramp entry -> contextual ramp advice
  for (const r of CAVE_RAMPS) {
    const cx = (r.minX + r.maxX) / 2;
    const cz = (r.minZ + r.maxZ) / 2;
    if (Math.hypot(cx - playerX, cz - playerZ) < 2.9 && playerY < r.yEnd - 0.15) {
      return {
        type: 'near_ramp',
        text: `¡Sube por la ${r.label} caminando hacia adelante! Te llevará a la plataforma alta.`,
      };
    }
  }

  // 3. Physically near a Mist Chasm edge -> contextual jump advice
  for (const ch of CAVE_CHASMS) {
    const cx = Math.max(ch.minX, Math.min(ch.maxX, playerX));
    const cz = Math.max(ch.minZ, Math.min(ch.maxZ, playerZ));
    if (Math.hypot(cx - playerX, cz - playerZ) < 1.8) {
      return {
        type: 'near_jump',
        text: '¡Hay una grieta con niebla adelante! Salta con [Espacio] entre las piedras brillantes o cruza por el puente.',
      };
    }
  }

  // 4. Idle encouragement
  if (idleSeconds >= 13) {
    return {
      type: 'idle',
      text: tank.readyToSolve
        ? '¡Ya reuniste las 275 luces! Regresa a la Máquina Central [E] o abre el Mapa [Tab].'
        : !lanternOn
          ? 'Pulsa [F] para encender tu Linterna de Cristal y recoger las Unidades, Decenas y Centenas (o abre el Mapa [Tab]).'
          : '¡Sigue explorando la cueva para reunir las 5 Unidades, 7 Decenas y 2 Centenas!',
      suggestMap: true,
    };
  }

  return null;
}

export function createExtractionTankState(): ExtractionTankState {
  return {
    activeStation: 'central',
    step: 'illuminate',
    frostRevealed: false,
    collectedU: 0,
    collectedD: 0,
    collectedC: 0,
    collectedTotal: 0,
    readyToSolve: false,
    tankC: 5,
    tankD: 2,
    tankU: 3,
    unbundledDToU: false,
    unbundledCToD: false,
    extractedU: 0,
    extractedD: 0,
    extractedC: 0,
    lightsU: 0,
    lightsD: 0,
    lightsC: 0,
    recoveredLightsTotal: 0,
    stage1Done: false,
    stage2Done: false,
    stage3Done: false,
    resultU: null,
    resultD: null,
    resultC: null,
    activeResultCol: 'U',
    inputBuffer: '',
    hintStep: 0,
    wrongAttempts: 0,
    isShaking: false,
    blinkDecena: false,
    blinkCentena: false,
    blinkAnvil: false,
    blinkFunnel: false,
    demoAnimation: 'none',
    demoSeq: 0,
    feedbackSpeaker: 'luna',
    feedbackExpression: 'sabia',
    feedbackText:
      'Reúne primero las 5 Unidades (1), 7 Decenas (10) y 2 Centenas (100) en la cueva para resolver 523 − 275.',
    feedbackAudioUrl: L3_AUDIO.tankFrost,
    lastEvent: 'none',
    unlocked: false,
  };
}

export function syncTankCollection(
  state: ExtractionTankState,
  levers: readonly CaveLeverItem[],
): ExtractionTankState {
  const summary = computeLeversSummary(levers);
  const becameReady = !state.readyToSolve && summary.readyToSolve;
  return {
    ...state,
    collectedU: summary.units,
    collectedD: summary.tens,
    collectedC: summary.hundreds,
    collectedTotal: summary.collectedTotal,
    readyToSolve: summary.readyToSolve,
    feedbackText:
      becameReady && !state.frostRevealed
        ? '¡Reuniste las 275 luces (5 U, 7 D, 2 C)! Ilumina la escarcha del Gran Tanque para resolver 523 − 275.'
        : state.feedbackText,
  };
}

export function openCaveStation(
  state: ExtractionTankState,
  _station: CaveStationId = 'central',
): ExtractionTankState {
  if (!state.readyToSolve && !state.unlocked) {
    const missU = Math.max(0, L3_COLLECT_U - state.collectedU);
    const missD = Math.max(0, L3_COLLECT_D - state.collectedD);
    const missC = Math.max(0, L3_COLLECT_C - state.collectedC);
    return {
      ...state,
      activeStation: 'central',
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText: `Llevas ${state.collectedTotal} de 275 luces. Aún te faltan ${missU} U, ${missD} D y ${missC} C por recoger en la cueva antes de resolver el enigma.`,
      lastEvent: 'hint',
    };
  }

  return {
    ...state,
    activeStation: 'central',
    isShaking: false,
    feedbackSpeaker: 'luna',
    feedbackExpression: state.unlocked ? 'feliz' : 'alegre',
    feedbackText: state.unlocked
      ? '¡Ya forjamos la Llave del Destello! Camina hacia la Puerta de Bronce al norte.'
      : !state.frostRevealed
        ? '¡Reuniste las 275 luces (5 U, 7 D, 2 C)! Ilumina el cristal congelado para resolver completo el enigma 523 − 275.'
        : state.step === 'understand_u'
          ? 'Tenemos 523 luces y trajiste 275 encendidas. En las Unidades hay 3 y debemos quitar 5. ¿Alcanzan?'
          : state.step === 'unbundle_d'
            ? 'Arrastra 1 Barra verde de Decena al Yunque Mágico para convertirla en 10 Unidades.'
            : state.step === 'extract_u'
              ? 'Ahora retira las Unidades hacia el Embudo de Extracción.'
              : state.step === 'unbundle_c'
                ? 'Solo queda 1 Decena y necesitamos retirar 7. ¿Qué paquete grande puedes abrir en el Yunque Mágico?'
                : state.step === 'extract_d'
                  ? 'Ya tenemos 11 Decenas. Extrae las Decenas necesarias al Embudo.'
                  : state.step === 'extract_c'
                    ? 'Ahora pasa las Centenas necesarias hacia el Embudo de Extracción.'
                    : '¡Extracción completa! Cuenta cuántas Centenas, Decenas y Unidades quedaron en el tanque y forja la Llave.',
    lastEvent: 'none',
  };
}

export function revealTankFrostWithLantern(state: ExtractionTankState): ExtractionTankState {
  if (state.frostRevealed || !state.readyToSolve) return state;
  return {
    ...state,
    frostRevealed: true,
    step: 'understand_u',
    isShaking: false,
    hintStep: 0,
    blinkDecena: false,
    blinkCentena: false,
    blinkAnvil: false,
    blinkFunnel: false,
    demoAnimation: 'none',
    feedbackSpeaker: 'luna',
    feedbackExpression: 'sabia',
    feedbackText:
      'Uuu, uuu... De 523 luces, reuniste las 275 que siguen encendidas. Empecemos por las Unidades: en el tanque hay 3 cristales y debemos retirar 5. ¿Alcanzan?',
    feedbackAudioUrl: L3_AUDIO.tankReveal,
    lastEvent: 'illuminated',
  };
}

export function answerUnderstandUnits(
  state: ExtractionTankState,
  canSubtractWithoutRegrouping: boolean,
): ExtractionTankState {
  if (state.step !== 'understand_u') return state;

  if (canSubtractWithoutRegrouping) {
    const nextWrong = state.wrongAttempts + 1;
    return {
      ...state,
      wrongAttempts: nextWrong,
      isShaking: true,
      blinkDecena: nextWrong >= 2,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sorprendida',
      feedbackText:
        'Uuu... Mira con calma las Unidades: solo tienes 3 cristales sueltos en el tanque y debemos retirar 5. ¿Alcanzan 3 para quitar 5?',
      feedbackAudioUrl: L3_AUDIO.tankHint,
      lastEvent: 'hint',
    };
  }

  return {
    ...state,
    step: 'unbundle_d',
    isShaking: false,
    wrongAttempts: 0,
    hintStep: 0,
    blinkDecena: true,
    blinkAnvil: true,
    blinkFunnel: false,
    demoAnimation: 'none',
    feedbackSpeaker: 'max',
    feedbackExpression: 'feliz',
    feedbackText: '¡No alcanzan! Pero tal vez podamos transformar una barra de diez en el Yunque.',
    feedbackAudioUrl: L3_AUDIO.maxUnbundleU,
    lastEvent: 'phase_advance',
  };
}

export function shatterTenBarOnAnvil(state: ExtractionTankState): ExtractionTankState {
  if (state.step === 'understand_u') {
    return {
      ...state,
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        'Primero responde la pregunta sobre los cristales pequeños: ¿alcanzan 3 para retirar 5?',
      lastEvent: 'hint',
    };
  }
  if (state.step !== 'unbundle_d' || state.tankD < 1) {
    return {
      ...state,
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        state.step === 'unbundle_c'
          ? '¡Ojo! En este paso necesitamos transformar una Caja de Centena en el Yunque para conseguir más decenas.'
          : 'Por ahora no necesitas romper más barras de decena en el Yunque.',
      lastEvent: 'hint',
    };
  }

  return {
    ...state,
    step: 'extract_u',
    unbundledDToU: true,
    tankD: state.tankD - 1,
    tankU: state.tankU + 10,
    isShaking: false,
    wrongAttempts: 0,
    hintStep: 0,
    blinkDecena: false,
    blinkAnvil: false,
    blinkFunnel: true,
    demoAnimation: 'none',
    feedbackSpeaker: 'luna',
    feedbackExpression: 'alegre',
    feedbackText:
      '¡Exactamente! Cambiamos 1 Decena por 10 Unidades. Ahora tenemos 13 cristales sueltos para restar 5.',
    feedbackAudioUrl: L3_AUDIO.tankShatter,
    lastEvent: 'shatter',
  };
}

export function shatterHundredBoxOnAnvil(state: ExtractionTankState): ExtractionTankState {
  if (state.step !== 'unbundle_c' || state.tankC < 1) {
    return {
      ...state,
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        state.step === 'unbundle_d'
          ? 'Empecemos por las Unidades: rompe primero una Barra de Decena en el Yunque.'
          : 'Por ahora no necesitas abrir otra Caja de Centena en el Yunque.',
      lastEvent: 'hint',
    };
  }

  return {
    ...state,
    step: 'extract_d',
    unbundledCToD: true,
    tankC: state.tankC - 1,
    tankD: state.tankD + 10,
    isShaking: false,
    wrongAttempts: 0,
    hintStep: 0,
    blinkCentena: false,
    blinkAnvil: false,
    blinkFunnel: true,
    demoAnimation: 'none',
    feedbackSpeaker: 'luna',
    feedbackExpression: 'alegre',
    feedbackText:
      '¡Muy bien! Una Centena vale 10 Decenas. Ahora tenemos 11 barras para retirar 7.',
    feedbackAudioUrl: L3_AUDIO.tankShatter,
    lastEvent: 'shatter',
  };
}

export function extractFromTank(
  state: ExtractionTankState,
  kind: 'U' | 'D' | 'C',
  amount = 1,
): ExtractionTankState {
  const take = Math.max(1, Math.floor(amount));

  if (state.step === 'understand_u') {
    return {
      ...state,
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        'Observa primero las Unidades de 523 − 275 y responde si nos alcanzan 3 cristales para quitar 5.',
      lastEvent: 'hint',
    };
  }

  if (state.step === 'unbundle_d') {
    const nextWrong = state.wrongAttempts + 1;
    const isDemo = nextWrong >= 3;
    return {
      ...state,
      wrongAttempts: nextWrong,
      isShaking: true,
      blinkDecena: true,
      blinkAnvil: true,
      demoAnimation: isDemo ? 'unbundle_d' : state.demoAnimation,
      demoSeq: isDemo ? state.demoSeq + 1 : state.demoSeq,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sorprendida',
      feedbackText:
        nextWrong >= 2
          ? 'Toma una de las barras verdes de 10 y llévala al Yunque Mágico para transformarla en diez cristales sueltos.'
          : 'Uuu... Tienes solo 3 cristales sueltos en el tanque. No puedes quitar 5 de ahí.',
      feedbackAudioUrl: L3_AUDIO.tankHint,
      lastEvent: 'hint',
    };
  }

  if (state.step === 'unbundle_c') {
    const nextWrong = state.wrongAttempts + 1;
    const isDemo = nextWrong >= 3;
    return {
      ...state,
      wrongAttempts: nextWrong,
      isShaking: true,
      blinkCentena: true,
      blinkAnvil: true,
      demoAnimation: isDemo ? 'unbundle_c' : state.demoAnimation,
      demoSeq: isDemo ? state.demoSeq + 1 : state.demoSeq,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sorprendida',
      feedbackText:
        nextWrong >= 2
          ? 'Arrastra una Caja de Centena dorada al Yunque Mágico para abrirla en diez barras de decena.'
          : 'Uuu... Solamente queda 1 barra de decena y necesitamos retirar 7. ¿Qué paquete grande puedes transformar?',
      feedbackAudioUrl: L3_AUDIO.tankHint,
      lastEvent: 'hint',
    };
  }

  if (state.step === 'extract_u') {
    if (kind !== 'U') {
      return {
        ...state,
        wrongAttempts: state.wrongAttempts + 1,
        isShaking: true,
        blinkFunnel: true,
        feedbackSpeaker: 'luna',
        feedbackExpression: 'sabia',
        feedbackText:
          'Vamos columna por columna desde la derecha: retira ahora los cristales sueltos (Unidades) hacia el Embudo.',
        lastEvent: 'hint',
      };
    }
    const remainingNeed = Math.max(0, L3_COLLECT_U - state.extractedU);
    if (take > remainingNeed) {
      return {
        ...state,
        wrongAttempts: state.wrongAttempts + 1,
        isShaking: true,
        feedbackSpeaker: 'luna',
        feedbackExpression: 'sorprendida',
        feedbackText: `Uuu... Con ${remainingNeed} ${remainingNeed === 1 ? 'cristal más' : 'cristales más'} completamos la columna de Unidades.`,
        lastEvent: 'hint',
      };
    }
    const canTake = Math.min(take, remainingNeed, state.tankU);
    if (canTake <= 0) return state;
    const nextExtractedU = state.extractedU + canTake;
    const nextTankU = state.tankU - canTake;
    if (nextExtractedU === L3_COLLECT_U) {
      return {
        ...state,
        step: 'unbundle_c',
        tankU: nextTankU,
        extractedU: nextExtractedU,
        stage1Done: true,
        isShaking: false,
        wrongAttempts: 0,
        hintStep: 0,
        blinkCentena: true,
        blinkAnvil: true,
        blinkFunnel: false,
        demoAnimation: 'none',
        feedbackSpeaker: 'luna',
        feedbackExpression: 'alegre',
        feedbackText:
          '¡Excelente en las Unidades! Ahora mira las Decenas: solo queda 1 barra verde y debemos quitar 7. ¿Qué paquete grande puedes transformar en el Yunque?',
        feedbackAudioUrl: '',
        lastEvent: 'phase_advance',
      };
    }
    return {
      ...state,
      tankU: nextTankU,
      extractedU: nextExtractedU,
      isShaking: false,
      feedbackSpeaker: 'max',
      feedbackExpression: 'hablando',
      feedbackText: `¡Bien! Pasaste ${canTake} cristal${canTake > 1 ? 'es' : ''} al Embudo (${nextExtractedU}/${L3_COLLECT_U} U).`,
      lastEvent: 'extract',
    };
  }

  if (state.step === 'extract_d') {
    if (kind !== 'D') {
      return {
        ...state,
        wrongAttempts: state.wrongAttempts + 1,
        isShaking: true,
        blinkFunnel: true,
        feedbackSpeaker: 'luna',
        feedbackExpression: 'sabia',
        feedbackText:
          '¡Las unidades ya están listas! Ahora retira las barras de Decena hacia el Embudo de Extracción.',
        lastEvent: 'hint',
      };
    }
    const remainingNeed = Math.max(0, L3_COLLECT_D - state.extractedD);
    if (take > remainingNeed) {
      return {
        ...state,
        wrongAttempts: state.wrongAttempts + 1,
        isShaking: true,
        feedbackSpeaker: 'luna',
        feedbackExpression: 'sorprendida',
        feedbackText: `Uuu... Faltan solamente ${remainingNeed} barras de decena para completar esta columna.`,
        lastEvent: 'hint',
      };
    }
    const canTake = Math.min(take, remainingNeed, state.tankD);
    if (canTake <= 0) return state;
    const nextExtractedD = state.extractedD + canTake;
    const nextTankD = state.tankD - canTake;
    if (nextExtractedD === L3_COLLECT_D) {
      return {
        ...state,
        step: 'extract_c',
        tankD: nextTankD,
        extractedD: nextExtractedD,
        stage2Done: true,
        isShaking: false,
        wrongAttempts: 0,
        hintStep: 0,
        blinkCentena: true,
        blinkAnvil: false,
        blinkFunnel: true,
        demoAnimation: 'none',
        feedbackSpeaker: 'luna',
        feedbackExpression: 'alegre',
        feedbackText:
          '¡Genial en las Decenas! Ahora pasa hacia el Embudo las Cajas de Centena que marca 275.',
        feedbackAudioUrl: '',
        lastEvent: 'phase_advance',
      };
    }
    return {
      ...state,
      tankD: nextTankD,
      extractedD: nextExtractedD,
      isShaking: false,
      feedbackSpeaker: 'max',
      feedbackExpression: 'hablando',
      feedbackText: `¡Sigue así! Pasaste ${canTake} barra${canTake > 1 ? 's' : ''} al Embudo (${nextExtractedD}/${L3_COLLECT_D} D).`,
      lastEvent: 'extract',
    };
  }

  if (state.step === 'extract_c') {
    if (kind !== 'C') {
      return {
        ...state,
        wrongAttempts: state.wrongAttempts + 1,
        isShaking: true,
        blinkFunnel: true,
        feedbackSpeaker: 'luna',
        feedbackExpression: 'sabia',
        feedbackText:
          'Solo faltan las Centenas doradas: mueve las cajas de Centena hacia el Embudo.',
        lastEvent: 'hint',
      };
    }
    const remainingNeed = Math.max(0, L3_COLLECT_C - state.extractedC);
    if (take > remainingNeed) {
      return {
        ...state,
        wrongAttempts: state.wrongAttempts + 1,
        isShaking: true,
        feedbackSpeaker: 'luna',
        feedbackExpression: 'sorprendida',
        feedbackText: `Uuu... Con ${remainingNeed} caja${remainingNeed > 1 ? 's' : ''} más de Centena completamos la extracción de 275.`,
        lastEvent: 'hint',
      };
    }
    const canTake = Math.min(take, remainingNeed, state.tankC);
    if (canTake <= 0) return state;
    const nextExtractedC = state.extractedC + canTake;
    const nextTankC = state.tankC - canTake;
    if (nextExtractedC === L3_COLLECT_C) {
      return {
        ...state,
        step: 'build_result',
        tankC: nextTankC,
        extractedC: nextExtractedC,
        stage3Done: true,
        activeResultCol: 'U',
        isShaking: false,
        wrongAttempts: 0,
        hintStep: 0,
        blinkFunnel: false,
        blinkCentena: false,
        blinkDecena: false,
        blinkAnvil: false,
        demoAnimation: 'none',
        feedbackSpeaker: 'luna',
        feedbackExpression: 'alegre',
        feedbackText:
          '¡Extraímos las 275 luces! Cuenta cuántas Cajas (C), Barras (D) y Cristales (U) quedaron en el tanque y ajusta las runas para descubrir la respuesta.',
        feedbackAudioUrl: '',
        lastEvent: 'phase_advance',
      };
    }
    return {
      ...state,
      tankC: nextTankC,
      extractedC: nextExtractedC,
      isShaking: false,
      feedbackSpeaker: 'max',
      feedbackExpression: 'hablando',
      feedbackText: `¡Muy bien! Pasaste ${canTake} Caja de Centena al Embudo (${nextExtractedC}/${L3_COLLECT_C} C).`,
      lastEvent: 'extract',
    };
  }

  return state;
}

export function activateStationLights(state: ExtractionTankState): ExtractionTankState {
  // Unified end-of-mission mode automatically lights all 248 cavern lights upon forging the key
  return state;
}

export function returnToTankFromFunnel(
  state: ExtractionTankState,
  kind: 'U' | 'D' | 'C',
  amount = 1,
): ExtractionTankState {
  const ret = Math.max(1, Math.floor(amount));
  if (kind === 'U' && state.step === 'extract_u') {
    const canReturn = Math.min(ret, state.extractedU);
    if (canReturn <= 0) return state;
    return {
      ...state,
      extractedU: state.extractedU - canReturn,
      tankU: state.tankU + canReturn,
      isShaking: false,
      lastEvent: 'extract',
    };
  }
  if (kind === 'D' && state.step === 'extract_d') {
    const canReturn = Math.min(ret, state.extractedD);
    if (canReturn <= 0) return state;
    return {
      ...state,
      extractedD: state.extractedD - canReturn,
      tankD: state.tankD + canReturn,
      isShaking: false,
      lastEvent: 'extract',
    };
  }
  if (kind === 'C' && state.step === 'extract_c') {
    const canReturn = Math.min(ret, state.extractedC);
    if (canReturn <= 0) return state;
    return {
      ...state,
      extractedC: state.extractedC - canReturn,
      tankC: state.tankC + canReturn,
      isShaking: false,
      lastEvent: 'extract',
    };
  }
  return state;
}

export function selectTankResultCol(
  state: ExtractionTankState,
  col: 'C' | 'D' | 'U',
): ExtractionTankState {
  if (state.step !== 'build_result') return state;
  return {
    ...state,
    activeResultCol: col,
    isShaking: false,
  };
}

export function setTankResultDigit(
  state: ExtractionTankState,
  digit: number,
  col?: 'C' | 'D' | 'U',
): ExtractionTankState {
  if (state.step !== 'build_result') return state;
  if (!Number.isInteger(digit) || digit < 0 || digit > 9) return state;
  const targetCol = col ?? state.activeResultCol;
  const nextResultU = targetCol === 'U' ? digit : state.resultU;
  const nextResultD = targetCol === 'D' ? digit : state.resultD;
  const nextResultC = targetCol === 'C' ? digit : state.resultC;

  let nextActive: 'C' | 'D' | 'U' = targetCol;
  if (targetCol === 'U' && nextResultD === null) nextActive = 'D';
  else if (targetCol === 'D' && nextResultC === null) nextActive = 'C';

  return {
    ...state,
    resultU: nextResultU,
    resultD: nextResultD,
    resultC: nextResultC,
    activeResultCol: nextActive,
    isShaking: false,
  };
}

export function clearTankResultDigit(
  state: ExtractionTankState,
  col?: 'C' | 'D' | 'U',
): ExtractionTankState {
  if (state.step !== 'build_result') return state;
  const targetCol = col ?? state.activeResultCol;
  return {
    ...state,
    resultU: targetCol === 'U' ? null : state.resultU,
    resultD: targetCol === 'D' ? null : state.resultD,
    resultC: targetCol === 'C' ? null : state.resultC,
    isShaking: false,
  };
}

export function submitTankVerification(state: ExtractionTankState): ExtractionTankState {
  if (state.step === 'complete' || state.unlocked) return state;
  const nextWrong = state.wrongAttempts + 1;

  if (state.step !== 'build_result') {
    return {
      ...state,
      wrongAttempts: nextWrong,
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        'Completa primero la extracción en Unidades, Decenas y Centenas para descubrir el número final.',
      feedbackAudioUrl: L3_AUDIO.tankHint,
      lastEvent: 'hint',
    };
  }

  if (state.resultC === null || state.resultD === null || state.resultU === null) {
    return {
      ...state,
      wrongAttempts: nextWrong,
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'alegre',
      feedbackText:
        'Selecciona cuántas Centenas (C), Decenas (D) y Unidades (U) quedaron limpias en el tanque para construir el número.',
      feedbackAudioUrl: L3_AUDIO.tankHint,
      lastEvent: 'encouragement',
    };
  }

  const entered = state.resultC * 100 + state.resultD * 10 + state.resultU;
  if (entered !== L3_EXPECTED_REMAINING) {
    return {
      ...state,
      wrongAttempts: nextWrong,
      isShaking: true,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sorprendida',
      feedbackText:
        'Uuu... ¡Casi! Cuenta de nuevo las Cajas (C), Barras (D) y Cristales (U) que quedaron limpios en el tanque y ajusta las runas.',
      feedbackAudioUrl: L3_AUDIO.tankHint,
      lastEvent: 'hint',
    };
  }

  return {
    ...state,
    step: 'complete',
    lightsU: L3_LIGHTS_U,
    lightsD: L3_LIGHTS_D,
    lightsC: L3_LIGHTS_C,
    recoveredLightsTotal: L3_LIGHTS_TOTAL_GOAL,
    stage1Done: true,
    stage2Done: true,
    stage3Done: true,
    isShaking: false,
    blinkDecena: false,
    blinkCentena: false,
    blinkAnvil: false,
    blinkFunnel: false,
    demoAnimation: 'none',
    unlocked: true,
    feedbackSpeaker: 'luna',
    feedbackExpression: 'feliz',
    feedbackText:
      '¡Bravo, Max! 523 − 275 = 248 luces restauradas. ¡Toda la cueva brilla y la Llave del Destello está lista para la Puerta de Bronce!',
    feedbackAudioUrl: L3_AUDIO.tankSolved,
    lastEvent: 'victory',
  };
}

export function triggerManualTankHint(state: ExtractionTankState): ExtractionTankState {
  if (state.step === 'illuminate') {
    return {
      ...state,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        '¡Pasa tu Linterna de Cristal sobre el hielo o pulsa el botón para revelar la estación!',
      feedbackAudioUrl: L3_AUDIO.tankFrost,
      lastEvent: 'hint',
    };
  }

  const nextHint = Math.min(3, state.hintStep + 1) as 1 | 2 | 3;

  if (state.step === 'understand_u') {
    return {
      ...state,
      hintStep: nextHint,
      blinkDecena: nextHint >= 2,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        nextHint === 1
          ? 'Mira las Unidades: arriba hay 3 cristales y abajo debemos quitar 5. ¿Alcanzan 3 para quitar 5?'
          : 'Toca la tarjeta que explica si 3 cristales alcanzan o no para restar 5.',
      lastEvent: 'hint',
    };
  }

  if (state.step === 'unbundle_d') {
    const isDemo = nextHint === 3;
    return {
      ...state,
      hintStep: nextHint,
      blinkDecena: nextHint >= 2,
      blinkAnvil: nextHint >= 2,
      demoAnimation: isDemo ? 'unbundle_d' : 'none',
      demoSeq: isDemo ? state.demoSeq + 1 : state.demoSeq,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        nextHint === 1
          ? 'Tienes solo 3 cristales sueltos y necesitas retirar 5. ¿Qué barra puedes transformar en el Yunque?'
          : nextHint === 2
            ? 'Toma 1 Barra de Decena verde del tanque y llévala al Yunque Mágico para romperla en 10 cristales.'
            : '¡Mira la demostración animada! Así viaja 1 Barra de Decena al Yunque para convertirse en 10 cristales sueltos.',
      lastEvent: 'hint',
    };
  }

  if (state.step === 'extract_u') {
    const isDemo = nextHint === 3;
    return {
      ...state,
      hintStep: nextHint,
      blinkFunnel: nextHint >= 2,
      demoAnimation: isDemo ? 'extract_u' : 'none',
      demoSeq: isDemo ? state.demoSeq + 1 : state.demoSeq,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        nextHint === 1
          ? 'Ahora tienes 13 cristales sueltos en Unidades. Mira el número de abajo (275) y mueve esos cristales al Embudo.'
          : nextHint === 2
            ? 'Selecciona o arrastra cristales de Unidades hacia el Embudo hasta completar la columna.'
            : '¡Observa la demostración! Arrastra los cristales sueltos desde Unidades al Embudo de Extracción.',
      lastEvent: 'hint',
    };
  }

  if (state.step === 'unbundle_c') {
    const isDemo = nextHint === 3;
    return {
      ...state,
      hintStep: nextHint,
      blinkCentena: nextHint >= 2,
      blinkAnvil: nextHint >= 2,
      demoAnimation: isDemo ? 'unbundle_c' : 'none',
      demoSeq: isDemo ? state.demoSeq + 1 : state.demoSeq,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        nextHint === 1
          ? 'Solo nos queda 1 Barra de Decena y abajo hay que quitar 7. ¿Qué paquete grande del tanque vale 10 decenas?'
          : nextHint === 2
            ? 'Arrastra 1 Caja de Centena dorada hacia el Yunque Mágico para abrirla en 10 Barras de Decena.'
            : '¡Mira la demostración! Abrir 1 Caja de Centena en el Yunque nos da 10 Barras de Decena nuevas.',
      lastEvent: 'hint',
    };
  }

  if (state.step === 'extract_d') {
    const isDemo = nextHint === 3;
    return {
      ...state,
      hintStep: nextHint,
      blinkDecena: nextHint >= 2,
      blinkFunnel: nextHint >= 2,
      demoAnimation: isDemo ? 'extract_d' : 'none',
      demoSeq: isDemo ? state.demoSeq + 1 : state.demoSeq,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        nextHint === 1
          ? 'Ahora hay 11 barras en Decenas. Mira la columna central de 275 y extrae esa cantidad al Embudo.'
          : 'Mueve barras verdes de Decena desde el tanque hacia el Embudo de Extracción.',
      lastEvent: 'hint',
    };
  }

  if (state.step === 'extract_c') {
    const isDemo = nextHint === 3;
    return {
      ...state,
      hintStep: nextHint,
      blinkCentena: nextHint >= 2,
      blinkFunnel: nextHint >= 2,
      demoAnimation: isDemo ? 'extract_c' : 'none',
      demoSeq: isDemo ? state.demoSeq + 1 : state.demoSeq,
      feedbackSpeaker: 'luna',
      feedbackExpression: 'sabia',
      feedbackText:
        nextHint === 1
          ? '¡Ya casi terminamos! Observa la columna de las Centenas en 275 y pasa esas Cajas doradas al Embudo.'
          : 'Mueve Cajas de Centena doradas al Embudo para terminar la extracción.',
      lastEvent: 'hint',
    };
  }

  return {
    ...state,
    hintStep: nextHint,
    feedbackSpeaker: 'luna',
    feedbackExpression: 'alegre',
    feedbackText:
      'Cuenta cuántas Cajas (C), Barras (D) y Cristales (U) ves dentro del Tanque Visual y selecciona esas cifras para forjar la Llave.',
    lastEvent: 'hint',
  };
}

export function buildLunaChatDialogue(
  tank: ExtractionTankState,
  collectedCount: number,
  totalCount: number,
): DialogueLine[] {
  if (tank.unlocked) {
    return [
      {
        id: 'l3-chat-door',
        speaker: 'luna',
        speakerName: 'Luna',
        expression: 'feliz',
        text: '¡Todas las 248 luces brillan y ya tienes la Llave del Destello! Camina hasta la Puerta de Bronce al norte y pulsa [E].',
        voiceText:
          'Todas las 248 luces brillan y ya tienes la Llave del Destello. Camina hasta la Puerta de Bronce al norte y pulsa E.',
        audioUrl: L3_AUDIO.chatDoor,
      },
    ];
  }
  if (tank.readyToSolve) {
    return [
      {
        id: 'l3-chat-central',
        speaker: 'luna',
        speakerName: 'Luna',
        expression: 'alegre',
        text: '¡Ya reuniste las 275 luces (5 U, 7 D, 2 C)! Usa [E] aquí en la Máquina Central para resolver completo el enigma 523 − 275.',
        voiceText:
          'Ya reuniste las 275 luces: 5 Unidades, 7 Decenas y 2 Centenas. Usa E en la Máquina Central para resolver completo el enigma 523 menos 275.',
        audioUrl: L3_AUDIO.chatTank,
      },
    ];
  }
  return [
    {
      id: 'l3-chat-explore',
      speaker: 'luna',
      speakerName: 'Luna',
      expression: 'sabia',
      text: `Llevas ${tank.collectedTotal}/275 luces (${tank.collectedU}/5 U, ${tank.collectedD}/7 D, ${tank.collectedC}/2 C · ${collectedCount}/${totalCount} piezas). Usa tu linterna [F] y el mapa [Tab] para encontrar las que faltan.`,
      voiceText: `Llevas ${tank.collectedTotal} de 275 luces: ${tank.collectedU} de 5 Unidades, ${tank.collectedD} de 7 Decenas y ${tank.collectedC} de 2 Centenas. Usa tu linterna con F y el mapa con Tab para encontrar las que faltan.`,
      audioUrl: L3_AUDIO.chatExplore,
    },
  ];
}
