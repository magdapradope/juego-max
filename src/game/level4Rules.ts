import type {
  DialogueLine,
  LulaContextEventType,
  MagicBasketState,
  MeadowFoodKind,
  MeadowFoodPickup,
  MeadowRamp,
  MeadowState,
  MeadowStationId,
  MeadowStationSpot,
  MeadowStationState,
  SolidBox,
  SolidObstacle,
  StaticPlatform,
} from './types';

export const L4_SPAWN_POS = { x: 0, y: 0, z: 12.2, yaw: Math.PI } as const;
export const L4_LULA_INITIAL_POS = { x: 1.9, y: 0, z: 11.4 } as const;
export const L4_FLOWER_ARCH_POS = { x: 0, y: 0, z: -17.5 } as const;

export const L4_PLAYABLE_BOUNDS = {
  minX: -17.6,
  maxX: 17.6,
  minZ: -18.5,
  maxZ: 16.0,
} as const;

export const MEADOW_STATIONS: MeadowStationSpot[] = [
  {
    id: 1,
    foodKind: 'carrot',
    familyName: 'Familia de los 5 Conejos',
    containerLabel: 'Plato',
    containerPlural: 'platos',
    foodLabel: 'Zanahoria',
    foodPlural: 'zanahorias',
    groupCount: 5,
    targetPerGroup: 3,
    totalRequired: 15,
    x: -11.0,
    y: 0.65,
    z: 6.2,
    zoneLabel: 'Huerto de Zanahorias',
  },
  {
    id: 2,
    foodKind: 'apple',
    familyName: 'Familia de los 4 Venados',
    containerLabel: 'Canasta',
    containerPlural: 'canastas',
    foodLabel: 'Manzana',
    foodPlural: 'manzanas',
    groupCount: 4,
    targetPerGroup: 6,
    totalRequired: 24,
    x: -11.4,
    y: 1.05,
    z: -10.8,
    zoneLabel: 'Manzanar del Arroyo',
  },
  {
    id: 3,
    foodKind: 'berry',
    familyName: 'Familia de los 3 Osos',
    containerLabel: 'Tazón',
    containerPlural: 'tazones',
    foodLabel: 'Baya',
    foodPlural: 'bayas',
    groupCount: 3,
    targetPerGroup: 8,
    totalRequired: 24,
    x: 11.4,
    y: 0.85,
    z: 7.2,
    zoneLabel: 'Arbustos de Bayas',
  },
  {
    id: 4,
    foodKind: 'seed',
    familyName: 'Familia de los 6 Pajaritos',
    containerLabel: 'Nido',
    containerPlural: 'nidos',
    foodLabel: 'Semilla Dorada',
    foodPlural: 'semillas doradas',
    groupCount: 6,
    targetPerGroup: 4,
    totalRequired: 24,
    x: 11.2,
    y: 2.05,
    z: -11.2,
    zoneLabel: 'Árboles Altos',
  },
];

export const L4_AUDIO = {
  introLula1: '/assets/audio/l4-intro-1.mp3',
  introMax: '/assets/audio/l4-intro-2.mp3',
  introLula3: '/assets/audio/l4-intro-3.mp3',
  victoryLula: '/assets/audio/l4-victory-1.mp3',
  victoryMax: '/assets/audio/l4-victory-2.mp3',
  gatePrompt: '/assets/audio/l4-gate-prompt.mp3',
  chatArch: '/assets/audio/l4-chat-arch.mp3',
  nearBridge: '/assets/audio/l4-near-bridge.mp3',
  nearArch: '/assets/audio/l4-near-arch.mp3',
  basketPrompt: '/assets/audio/l4-basket-prompt.mp3',
  meadowStart: '/assets/audio/l4-meadow-start.mp3',
  ready1: '/assets/audio/l4-ready-1.mp3',
  ready2: '/assets/audio/l4-ready-2.mp3',
  ready3: '/assets/audio/l4-ready-3.mp3',
  ready4: '/assets/audio/l4-ready-4.mp3',
  station1Done: '/assets/audio/l4-station-1-done.mp3',
  station2Done: '/assets/audio/l4-station-2-done.mp3',
  station3Done: '/assets/audio/l4-station-3-done.mp3',
  station4Done: '/assets/audio/l4-station-4-done.mp3',
} as const;

export const LEVEL4_FAREWELL_POST_VOICE_DELAY_MS = 700;
export const LEVEL4_VICTORY_VOICE_ESTIMATED_MS = 22_100;

export function getLevel4FarewellFallbackDelayMs(muted: boolean): number {
  return muted ? 2600 : LEVEL4_VICTORY_VOICE_ESTIMATED_MS + 6900;
}

export function shouldWaitForLevel4VictoryVoice(params: {
  muted: boolean;
  voiceEnded: boolean;
  isVoiceSpeaking: boolean;
}): boolean {
  if (params.muted || params.voiceEnded) return false;
  return params.isVoiceSpeaking;
}

export function getMeadowReadyAudioUrl(stationId: MeadowStationId): string {
  if (stationId === 1) return L4_AUDIO.ready1;
  if (stationId === 2) return L4_AUDIO.ready2;
  if (stationId === 3) return L4_AUDIO.ready3;
  return L4_AUDIO.ready4;
}

export function getMeadowStationDoneAudioUrl(stationId: MeadowStationId): string {
  if (stationId === 1) return L4_AUDIO.station1Done;
  if (stationId === 2) return L4_AUDIO.station2Done;
  if (stationId === 3) return L4_AUDIO.station3Done;
  return L4_AUDIO.station4Done;
}

export const INITIAL_LEVEL4_DIALOGUES: DialogueLine[] = [
  {
    id: 'l4-intro-1',
    speaker: 'lula',
    speakerName: 'Lula',
    expression: 'alegre',
    text: '¡Hola, Max! Soy Lula, la coneja recolectora. ¡Qué alegría verte con tus Guantes de Recolección! La tormenta escondió los alimentos de la pradera y cuatro familias de animalitos tienen mucha hambre.',
    audioUrl: L4_AUDIO.introLula1,
  },
  {
    id: 'l4-intro-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Hola, Lula! ¡Mi equipo está listo para ayudar! ¿Cómo repartiremos la comida para que todos queden felices?',
    audioUrl: L4_AUDIO.introMax,
  },
  {
    id: 'l4-intro-3',
    speaker: 'lula',
    speakerName: 'Lula',
    expression: 'curiosa',
    text: 'En grupos iguales: ni uno de más, ni uno de menos. Recoge zanahorias, manzanas, bayas y semillas doradas por las rampas, puentes y plataformas usando tus Guantes de Recolección [F].',
    voiceText:
      'En grupos iguales: ni uno de más, ni uno de menos. Recoge zanahorias, manzanas, bayas y semillas doradas por las rampas, puentes y plataformas usando tus Guantes de Recolección.',
    audioUrl: L4_AUDIO.introLula3,
  },
];

export const VICTORY_LEVEL4_DIALOGUES: DialogueLine[] = [
  {
    id: 'l4-victory-1',
    speaker: 'lula',
    speakerName: 'Lula',
    expression: 'emocionada',
    text: '¡Lo lograste, Max! Los 5 conejos, 4 venados, 3 osos y 6 pajaritos recibieron grupos iguales. ¡El Arco de Flores Mágicas abre el camino hacia el Gran Refugio, y la Insignia del Guardián de la Cosecha junto con la Sierra Mágica de los Cortes Iguales son tuyas!',
    audioUrl: L4_AUDIO.victoryLula,
  },
  {
    id: 'l4-victory-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Guau, qué pradera tan feliz! Repartir en grupos iguales y multiplicar hizo sonreír a todos nuestros amigos. ¡Adelante hacia el Gran Refugio!',
    audioUrl: L4_AUDIO.victoryMax,
  },
];

export const MEADOW_FOODS_INITIAL: MeadowFoodPickup[] = [
  // Zona 1: Zanahorias (3*1 + 4*3 = 15)
  { id: 'car-1', kind: 'carrot', stationId: 1, value: 1, label: '1 Zanahoria fresca', zoneLabel: 'Huerto Sur', x: -6.8, y: 0, z: 12.1, collected: false },
  { id: 'car-2', kind: 'carrot', stationId: 1, value: 1, label: '1 Zanahoria fresca', zoneLabel: 'Huerto Sur', x: -9.4, y: 0, z: 12.6, collected: false },
  { id: 'car-3', kind: 'carrot', stationId: 1, value: 1, label: '1 Zanahoria fresca', zoneLabel: 'Huerto Sur', x: -12.6, y: 0, z: 12.2, collected: false },
  { id: 'car-4', kind: 'carrot', stationId: 1, value: 3, label: 'Manojo de 3 zanahorias', zoneLabel: 'Rampa del Huerto', x: -11.0, y: 0.35, z: 10.6, collected: false },
  { id: 'car-5', kind: 'carrot', stationId: 1, value: 3, label: 'Manojo de 3 zanahorias', zoneLabel: 'Caja del Huerto', x: -6.8, y: 0.45, z: 7.4, collected: false },
  { id: 'car-6', kind: 'carrot', stationId: 1, value: 3, label: 'Manojo de 3 zanahorias', zoneLabel: 'Terraza Conejos', x: -13.4, y: 0.65, z: 8.2, collected: false },
  { id: 'car-7', kind: 'carrot', stationId: 1, value: 3, label: 'Manojo de 3 zanahorias', zoneLabel: 'Rincón Naranja', x: -8.4, y: 0.65, z: 7.6, collected: false },

  // Zona 2: Manzanas (8 * 3 = 24)
  { id: 'app-1', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Orilla del Manzanar', x: -8.9, y: 0.26, z: -2.0, collected: false },
  { id: 'app-2', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Rampa del Manzanar', x: -9.8, y: 0.55, z: -5.8, collected: false },
  { id: 'app-3', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Piedra del Manzanar', x: -6.4, y: 0.55, z: -7.8, collected: false },
  { id: 'app-4', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Terraza Venados', x: -14.2, y: 1.05, z: -8.4, collected: false },
  { id: 'app-5', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Copa Baja', x: -14.6, y: 1.05, z: -12.4, collected: false },
  { id: 'app-6', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Mirador Manzano', x: -8.2, y: 1.05, z: -10.4, collected: false },
  { id: 'app-7', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Rama Alta Manzanar', x: -14.6, y: 1.55, z: -14.8, collected: false },
  { id: 'app-8', kind: 'apple', stationId: 2, value: 3, label: '3 Manzanas rojas', zoneLabel: 'Sendero Norte Oeste', x: -5.6, y: 0, z: -12.6, collected: false },

  // Zona 3: Bayas Mágicas (6 * 4 = 24)
  { id: 'ber-1', kind: 'berry', stationId: 3, value: 4, label: '4 Bayas mágicas', zoneLabel: 'Arbusto Sur', x: 7.4, y: 0, z: 12.2, collected: false },
  { id: 'ber-2', kind: 'berry', stationId: 3, value: 4, label: '4 Bayas mágicas', zoneLabel: 'Rampa de Bayas', x: 11.2, y: 0.44, z: 11.4, collected: false },
  { id: 'ber-3', kind: 'berry', stationId: 3, value: 4, label: '4 Bayas mágicas', zoneLabel: 'Roca Musgosa Este', x: 6.4, y: 0.5, z: 7.4, collected: false },
  { id: 'ber-4', kind: 'berry', stationId: 3, value: 4, label: '4 Bayas mágicas', zoneLabel: 'Colina de los Osos', x: 13.8, y: 0.85, z: 8.8, collected: false },
  { id: 'ber-5', kind: 'berry', stationId: 3, value: 4, label: '4 Bayas mágicas', zoneLabel: 'Terraza Alta Bayas', x: 14.6, y: 1.35, z: 5.8, collected: false },
  { id: 'ber-6', kind: 'berry', stationId: 3, value: 4, label: '4 Bayas mágicas', zoneLabel: 'Claro de Bayas', x: 8.4, y: 0.85, z: 7.4, collected: false },

  // Zona 4: Semillas Doradas (8 * 3 = 24) — Mayor Verticalidad
  { id: 'sed-1', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Pasarela del Arroyo', x: 14.6, y: 0.26, z: -1.4, collected: false },
  { id: 'sed-2', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Rampa Nivel 1', x: 9.8, y: 0.58, z: -5.6, collected: false },
  { id: 'sed-3', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Plataforma Media', x: 7.2, y: 1.1, z: -7.8, collected: false },
  { id: 'sed-4', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Plataforma Media', x: 13.8, y: 1.1, z: -7.2, collected: false },
  { id: 'sed-5', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Terraza Nidos', x: 8.9, y: 2.05, z: -10.4, collected: false },
  { id: 'sed-6', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Terraza Nidos', x: 13.8, y: 2.05, z: -10.2, collected: false },
  { id: 'sed-7', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Cumbre Pajaritos', x: 13.8, y: 2.85, z: -13.2, collected: false },
  { id: 'sed-8', kind: 'seed', stationId: 4, value: 3, label: '3 Semillas doradas', zoneLabel: 'Mirador Dorado', x: 12.2, y: 2.85, z: -14.2, collected: false },
];

export const MEADOW_PLATFORMS: StaticPlatform[] = [
  // Stream bridges (topY = 0.26)
  { id: 'm-bridge-center', minX: -2.0, maxX: 2.0, minZ: -3.2, maxZ: 0.8, topY: 0.26, bottomY: -0.3, kind: 'dock' },
  { id: 'm-bridge-west', minX: -10.5, maxX: -7.4, minZ: -3.4, maxZ: 0.6, topY: 0.26, bottomY: -0.3, kind: 'dock' },
  { id: 'm-bridge-east', minX: 13.4, maxX: 15.8, minZ: -3.2, maxZ: 0.8, topY: 0.26, bottomY: -0.3, kind: 'dock' },
  // Stream stepping stones (East alternative route)
  { id: 'm-stone-e1', minX: 6.4, maxX: 8.2, minZ: -2.4, maxZ: -0.8, topY: 0.28, bottomY: -0.3, kind: 'rock' },
  { id: 'm-stone-e2', minX: 8.5, maxX: 10.3, minZ: -1.4, maxZ: 0.3, topY: 0.28, bottomY: -0.3, kind: 'rock' },
  { id: 'm-stone-e3', minX: 10.6, maxX: 12.4, minZ: -2.7, maxZ: -1.0, topY: 0.28, bottomY: -0.3, kind: 'rock' },

  // Zone 1: Carrot Garden Terrace + Crate Step
  { id: 'm-z1-terrace', minX: -14.4, maxX: -7.8, minZ: 4.4, maxZ: 9.6, topY: 0.65, bottomY: 0, kind: 'shelf' },
  { id: 'm-z1-crate', minX: -7.8, maxX: -5.8, minZ: 6.2, maxZ: 8.6, topY: 0.45, bottomY: 0, kind: 'crate' },

  // Zone 2: Apple Orchard Terrace + Stone Step + Tree Bough Deck
  { id: 'm-z2-step', minX: -7.6, maxX: -5.4, minZ: -8.9, maxZ: -6.7, topY: 0.55, bottomY: 0, kind: 'rock' },
  { id: 'm-z2-terrace', minX: -15.4, maxX: -7.6, minZ: -13.2, maxZ: -7.0, topY: 1.05, bottomY: 0, kind: 'island' },
  { id: 'm-z2-bough', minX: -16.0, maxX: -13.0, minZ: -15.8, maxZ: -13.8, topY: 1.55, bottomY: 0, kind: 'canopy' },

  // Zone 3: Berry Bushes Mound + Rock Step + Upper Berry Ledge
  { id: 'm-z3-step', minX: 5.4, maxX: 7.8, minZ: 6.2, maxZ: 8.6, topY: 0.5, bottomY: 0, kind: 'rock' },
  { id: 'm-z3-mound', minX: 7.8, maxX: 14.8, minZ: 4.4, maxZ: 10.2, topY: 0.85, bottomY: 0, kind: 'island' },
  { id: 'm-z3-upper', minX: 14.0, maxX: 16.4, minZ: 4.2, maxZ: 6.8, topY: 1.35, bottomY: 0, kind: 'ledge' },

  // Zone 4: Bird Nests Multi-Tier Vertical Canopy
  { id: 'm-z4-tier1', minX: 6.2, maxX: 15.2, minZ: -8.6, maxZ: -6.4, topY: 1.1, bottomY: 0, kind: 'canopy' },
  { id: 'm-z4-tier2', minX: 8.0, maxX: 15.2, minZ: -13.6, maxZ: -8.6, topY: 2.05, bottomY: 0, kind: 'canopy' },
  { id: 'm-z4-summit', minX: 11.2, maxX: 15.6, minZ: -15.2, maxZ: -12.4, topY: 2.85, bottomY: 0, kind: 'canopy' },
];

export const MEADOW_RAMPS: MeadowRamp[] = [
  // Bridge approach ramps
  { id: 'mr-bc-s', axis: 'z', minX: -2.0, maxX: 2.0, minZ: 0.8, maxZ: 1.8, axisStart: 1.8, axisEnd: 0.8, yStart: 0, yEnd: 0.26, label: 'Rampa Puente Central Sur' },
  { id: 'mr-bc-n', axis: 'z', minX: -2.0, maxX: 2.0, minZ: -4.2, maxZ: -3.2, axisStart: -4.2, axisEnd: -3.2, yStart: 0, yEnd: 0.26, label: 'Rampa Puente Central Norte' },
  { id: 'mr-bw-s', axis: 'z', minX: -10.5, maxX: -7.4, minZ: 0.6, maxZ: 1.6, axisStart: 1.6, axisEnd: 0.6, yStart: 0, yEnd: 0.26, label: 'Rampa Puente Oeste Sur' },
  { id: 'mr-bw-n', axis: 'z', minX: -10.5, maxX: -7.4, minZ: -4.4, maxZ: -3.4, axisStart: -4.4, axisEnd: -3.4, yStart: 0, yEnd: 0.26, label: 'Rampa Puente Oeste Norte' },
  { id: 'mr-be-s', axis: 'z', minX: 13.4, maxX: 15.8, minZ: 0.8, maxZ: 1.8, axisStart: 1.8, axisEnd: 0.8, yStart: 0, yEnd: 0.26, label: 'Rampa Puente Este Sur' },
  { id: 'mr-be-n', axis: 'z', minX: 13.4, maxX: 15.8, minZ: -4.2, maxZ: -3.2, axisStart: -4.2, axisEnd: -3.2, yStart: 0, yEnd: 0.26, label: 'Rampa Puente Este Norte' },

  // Zone 1 ramp (South up to Carrot Garden Terrace)
  { id: 'mr-z1-south', axis: 'z', minX: -12.4, maxX: -9.6, minZ: 9.6, maxZ: 11.8, axisStart: 11.8, axisEnd: 9.6, yStart: 0, yEnd: 0.65, label: 'Rampa del Huerto' },

  // Zone 2 ramp (South up to Apple Orchard Terrace)
  { id: 'mr-z2-south', axis: 'z', minX: -11.2, maxX: -8.4, minZ: -7.0, maxZ: -4.2, axisStart: -4.2, axisEnd: -7.0, yStart: 0, yEnd: 1.05, label: 'Rampa del Manzanar' },
  { id: 'mr-z2-bough', axis: 'z', minX: -15.4, maxX: -13.2, minZ: -13.8, maxZ: -12.4, axisStart: -12.4, axisEnd: -13.8, yStart: 1.05, yEnd: 1.55, label: 'Rama Ascendente' },

  // Zone 3 ramp (South up to Berry Mound)
  { id: 'mr-z3-south', axis: 'z', minX: 9.8, maxX: 12.6, minZ: 10.2, maxZ: 12.6, axisStart: 12.6, axisEnd: 10.2, yStart: 0, yEnd: 0.85, label: 'Rampa de Bayas' },

  // Zone 4 ramps (Multi-tier vertical canopy climb)
  { id: 'mr-z4-tier1', axis: 'z', minX: 8.4, maxX: 11.2, minZ: -6.4, maxZ: -4.0, axisStart: -4.0, axisEnd: -6.4, yStart: 0, yEnd: 1.1, label: 'Rampa Árbol Nivel 1' },
  { id: 'mr-z4-tier2', axis: 'x', minX: 11.6, maxX: 14.4, minZ: -8.8, maxZ: -6.8, axisStart: 14.4, axisEnd: 11.6, yStart: 1.1, yEnd: 2.05, label: 'Rampa Árbol Nivel 2' },
  { id: 'mr-z4-summit', axis: 'z', minX: 12.6, maxX: 15.0, minZ: -12.4, maxZ: -10.8, axisStart: -10.8, axisEnd: -12.4, yStart: 2.05, yEnd: 2.85, label: 'Rampa Cumbre Pajaritos' },
];

export const MEADOW_SOLID_OBSTACLES: SolidObstacle[] = [
  // Signpost hub center
  { id: 'mob-signhub', x: 0, z: 8.6, radius: 0.45 },
  // Flower Archway pillars (North exit)
  { id: 'mob-arch-l', x: -2.4, z: -17.5, radius: 0.72 },
  { id: 'mob-arch-r', x: 2.4, z: -17.5, radius: 0.72 },
  // Orchard Apple Tree Trunks (Zone 2) — placed outside pickup/station spots
  { id: 'mob-tree-w1', x: -16.4, z: -10.2, radius: 0.7 },
  { id: 'mob-tree-w2', x: -12.2, z: -15.4, radius: 0.7 },
  { id: 'mob-tree-w3', x: -6.0, z: -15.2, radius: 0.65 },
  // High Canopy Bird Tree Trunks (Zone 4)
  { id: 'mob-tree-e1', x: 16.4, z: -10.2, radius: 0.75 },
  { id: 'mob-tree-e2', x: 16.2, z: -15.2, radius: 0.75 },
  { id: 'mob-tree-e3', x: 6.4, z: -15.0, radius: 0.7 },
  // Decorative South/Corner Trees & Boulders
  { id: 'mob-tree-sw', x: -16.2, z: 13.8, radius: 0.75 },
  { id: 'mob-tree-se', x: 16.2, z: 13.8, radius: 0.75 },
  { id: 'mob-boulder-sw', x: -16.0, z: 5.5, radius: 0.85 },
  { id: 'mob-boulder-se', x: 16.0, z: 1.8, radius: 0.8 },
  // Zone 3 Berry Bushes (jumpable over topY)
  { id: 'mob-bush-1', x: 8.6, z: 9.2, radius: 0.48, topY: 1.4 },
  { id: 'mob-bush-2', x: 13.0, z: 9.8, radius: 0.48, topY: 1.4 },
  { id: 'mob-bush-3', x: 15.9, z: 4.5, radius: 0.48, topY: 1.9 },
  // 5 Rabbits (Zone 1, jumpable)
  { id: 'mob-rabbit-1', x: -12.9, z: 5.2, radius: 0.28, topY: 1.15 },
  { id: 'mob-rabbit-2', x: -11.9, z: 4.9, radius: 0.28, topY: 1.15 },
  { id: 'mob-rabbit-3', x: -10.9, z: 4.8, radius: 0.28, topY: 1.15 },
  { id: 'mob-rabbit-4', x: -9.9, z: 4.9, radius: 0.28, topY: 1.15 },
  { id: 'mob-rabbit-5', x: -8.9, z: 5.2, radius: 0.28, topY: 1.15 },
  // 4 Deer (Zone 2)
  { id: 'mob-deer-1', x: -13.5, z: -12.1, radius: 0.4, topY: 2.0 },
  { id: 'mob-deer-2', x: -12.0, z: -12.3, radius: 0.4, topY: 2.0 },
  { id: 'mob-deer-3', x: -10.4, z: -12.3, radius: 0.4, topY: 2.0 },
  { id: 'mob-deer-4', x: -9.0, z: -11.9, radius: 0.4, topY: 2.0 },
  // 3 Bears (Zone 3)
  { id: 'mob-bear-1', x: 9.4, z: 5.4, radius: 0.46, topY: 1.9 },
  { id: 'mob-bear-2', x: 11.4, z: 5.1, radius: 0.46, topY: 1.9 },
  { id: 'mob-bear-3', x: 13.4, z: 5.4, radius: 0.46, topY: 1.9 },
  // 6 Songbirds (Zone 4, behind table)
  { id: 'mob-bird-1', x: 8.5, z: -12.8, radius: 0.24, topY: 2.5 },
  { id: 'mob-bird-2', x: 9.4, z: -13.1, radius: 0.24, topY: 2.5 },
  { id: 'mob-bird-3', x: 10.3, z: -12.9, radius: 0.24, topY: 2.5 },
  { id: 'mob-bird-4', x: 11.2, z: -13.1, radius: 0.24, topY: 2.5 },
  { id: 'mob-bird-5', x: 12.1, z: -12.9, radius: 0.24, topY: 2.5 },
  { id: 'mob-bird-6', x: 11.9, z: -12.2, radius: 0.24, topY: 2.5 },
];

export const MEADOW_SOLID_BOXES: SolidBox[] = [
  // Garden Wooden Fences
  { id: 'mbx-garden-fence-w', minX: -14.8, maxX: -14.3, minZ: 4.3, maxZ: 9.7, topY: 1.3, bottomY: 0 },
  { id: 'mbx-garden-fence-n', minX: -14.6, maxX: -7.6, minZ: 4.0, maxZ: 4.45, topY: 1.3, bottomY: 0 },
  // 4 Family Station Tables (3.2 x 0.42 x 1.25 — solid when walking, jumpable over top)
  { id: 'mbx-station-table-1', minX: -12.6, maxX: -9.4, minZ: 5.575, maxZ: 6.825, bottomY: 0.65, topY: 1.07 },
  { id: 'mbx-station-table-2', minX: -13.0, maxX: -9.8, minZ: -11.425, maxZ: -10.175, bottomY: 1.05, topY: 1.47 },
  { id: 'mbx-station-table-3', minX: 9.8, maxX: 13.0, minZ: 6.575, maxZ: 7.825, bottomY: 0.85, topY: 1.27 },
  { id: 'mbx-station-table-4', minX: 9.6, maxX: 12.8, minZ: -11.825, maxZ: -10.575, bottomY: 2.05, topY: 2.47 },
  // 6 Bridge Side Railings
  { id: 'mbx-bridge-rail-cl', minX: -1.94, maxX: -1.82, minZ: -3.2, maxZ: 0.8, bottomY: 0, topY: 0.63 },
  { id: 'mbx-bridge-rail-cr', minX: 1.82, maxX: 1.94, minZ: -3.2, maxZ: 0.8, bottomY: 0, topY: 0.63 },
  { id: 'mbx-bridge-rail-wl', minX: -10.44, maxX: -10.32, minZ: -3.4, maxZ: 0.6, bottomY: 0, topY: 0.63 },
  { id: 'mbx-bridge-rail-wr', minX: -7.58, maxX: -7.46, minZ: -3.4, maxZ: 0.6, bottomY: 0, topY: 0.63 },
  { id: 'mbx-bridge-rail-el', minX: 13.46, maxX: 13.58, minZ: -3.2, maxZ: 0.8, bottomY: 0, topY: 0.63 },
  { id: 'mbx-bridge-rail-er', minX: 15.62, maxX: 15.74, minZ: -3.2, maxZ: 0.8, bottomY: 0, topY: 0.63 },
];

export function getMeadowStreamCenterZ(x: number): number {
  return -1.2 + Math.sin(x * 0.24) * 0.85;
}

export function isInMeadowStream(x: number, z: number): boolean {
  const cz = getMeadowStreamCenterZ(x);
  return Math.abs(z - cz) <= 1.65;
}

export function resolveMeadowCollisions(
  x: number,
  z: number,
  radius: number,
  archOpen: boolean,
  playerY: number,
): { x: number; z: number } {
  let nx = Math.max(
    L4_PLAYABLE_BOUNDS.minX + radius,
    Math.min(L4_PLAYABLE_BOUNDS.maxX - radius, x),
  );
  let nz = Math.max(
    L4_PLAYABLE_BOUNDS.minZ + radius,
    Math.min(L4_PLAYABLE_BOUNDS.maxZ - radius, z),
  );

  // When the Flower Archway is closed, keep Max south of the vine gate
  if (!archOpen && nx > -2.35 && nx < 2.35 && nz < L4_FLOWER_ARCH_POS.z + 0.85 && nz > L4_FLOWER_ARCH_POS.z - 1.2) {
    nz = L4_FLOWER_ARCH_POS.z + 0.85;
  }

  // Solid cylinder obstacles (trees, arch pillars, boulders, signpost, bushes, animals)
  for (const ob of MEADOW_SOLID_OBSTACLES) {
    if (ob.topY !== undefined && playerY >= ob.topY - 0.14) continue;
    const dx = nx - ob.x;
    const dz = nz - ob.z;
    const dist = Math.hypot(dx, dz);
    const minDist = radius + ob.radius;
    if (dist < minDist) {
      if (dist < 0.0001) {
        nz = ob.z + minDist;
      } else {
        nx = ob.x + (dx / dist) * minDist;
        nz = ob.z + (dz / dist) * minDist;
      }
    }
  }

  // Solid boxes (garden fences, station tables, bridge railings)
  for (const box of MEADOW_SOLID_BOXES) {
    if (playerY >= box.topY - 0.14 || playerY + 1.1 <= box.bottomY) continue;
    const closestX = Math.max(box.minX, Math.min(box.maxX, nx));
    const closestZ = Math.max(box.minZ, Math.min(box.maxZ, nz));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        nx = closestX + (dx / dist) * radius;
        nz = closestZ + (dz / dist) * radius;
      } else {
        const dL = Math.abs(nx - box.minX);
        const dR = Math.abs(box.maxX - nx);
        const dT = Math.abs(nz - box.minZ);
        const dB = Math.abs(box.maxZ - nz);
        const m = Math.min(dL, dR, dT, dB);
        if (m === dL) nx = box.minX - radius;
        else if (m === dR) nx = box.maxX + radius;
        else if (m === dT) nz = box.minZ - radius;
        else nz = box.maxZ + radius;
      }
    }
  }

  // Elevated terrace/crate/step side collision so Max jumps over/onto or uses ramps
  for (const p of MEADOW_PLATFORMS) {
    if (p.kind === 'dock' || (p.kind === 'rock' && p.topY <= 0.3)) continue;
    const clearThreshold = p.kind === 'rock' ? p.topY - 0.22 : p.topY - 0.16;
    if (playerY >= clearThreshold) continue;
    const margin = radius * 0.72;
    if (nx > p.minX - margin && nx < p.maxX + margin && nz > p.minZ - margin && nz < p.maxZ + margin) {
      // Allow walking onto ramp openings connected directly to this platform
      const onConnectedRamp = MEADOW_RAMPS.some(
        (r) =>
          nx >= r.minX - 0.35 &&
          nx <= r.maxX + 0.35 &&
          nz >= r.minZ - 0.35 &&
          nz <= r.maxZ + 0.35 &&
          Math.max(r.yStart, r.yEnd) >= p.topY - 0.15 &&
          Math.min(r.yStart, r.yEnd) <= p.topY + 0.15 &&
          playerY + 0.35 >= Math.min(r.yStart, r.yEnd),
      );
      if (onConnectedRamp) continue;

      const dL = Math.abs(nx - (p.minX - margin));
      const dR = Math.abs(p.maxX + margin - nx);
      const dT = Math.abs(nz - (p.minZ - margin));
      const dB = Math.abs(p.maxZ + margin - nz);
      const m = Math.min(dL, dR, dT, dB);
      if (m === dL) nx = p.minX - margin;
      else if (m === dR) nx = p.maxX + margin;
      else if (m === dT) nz = p.minZ - margin;
      else nz = p.maxZ + margin;
    }
  }

  return { x: nx, z: nz };
}

export function getMeadowFloorY(
  x: number,
  z: number,
  playerY: number,
): { floorY: number; onRamp: boolean; inStreamWater: boolean } {
  let highestY = isInMeadowStream(x, z) ? -0.85 : 0;
  let onRamp = false;

  for (const r of MEADOW_RAMPS) {
    if (x >= r.minX - 0.12 && x <= r.maxX + 0.12 && z >= r.minZ - 0.12 && z <= r.maxZ + 0.12) {
      const coord = r.axis === 'x' ? x : z;
      const denom = r.axisEnd - r.axisStart;
      const t = denom === 0 ? 0 : Math.max(0, Math.min(1, (coord - r.axisStart) / denom));
      const rampY = r.yStart + t * (r.yEnd - r.yStart);
      if (playerY + 0.85 >= rampY && rampY > highestY) {
        highestY = rampY;
        onRamp = true;
      }
    }
  }

  for (const p of MEADOW_PLATFORMS) {
    if (x >= p.minX - 0.25 && x <= p.maxX + 0.25 && z >= p.minZ - 0.25 && z <= p.maxZ + 0.25) {
      if (playerY + 0.28 >= p.topY && p.topY > highestY) {
        highestY = p.topY;
      }
    }
  }

  for (const box of MEADOW_SOLID_BOXES) {
    if (x >= box.minX - 0.12 && x <= box.maxX + 0.12 && z >= box.minZ - 0.12 && z <= box.maxZ + 0.12) {
      if (playerY + 0.28 >= box.topY && box.topY > highestY) {
        highestY = box.topY;
      }
    }
  }

  const inStreamWater = highestY < -0.2;
  return { floorY: highestY, onRamp, inStreamWater };
}

export function createMeadowFoods(): MeadowFoodPickup[] {
  return MEADOW_FOODS_INITIAL.map((f) => ({ ...f }));
}

export function computeMeadowFoodSummary(foods: readonly MeadowFoodPickup[]) {
  let carrots = 0;
  let apples = 0;
  let berries = 0;
  let seeds = 0;
  let foundCount = 0;
  for (const f of foods) {
    if (!f.collected) continue;
    foundCount += 1;
    if (f.kind === 'carrot') carrots += f.value;
    else if (f.kind === 'apple') apples += f.value;
    else if (f.kind === 'berry') berries += f.value;
    else if (f.kind === 'seed') seeds += f.value;
  }
  const totalCollected = carrots + apples + berries + seeds;
  const totalGoal = 15 + 24 + 24 + 24; // 87 total food items
  return {
    carrots,
    apples,
    berries,
    seeds,
    byKind: { carrot: carrots, apple: apples, berry: berries, seed: seeds } as Record<
      MeadowFoodKind,
      number
    >,
    totalCollected,
    totalGoal,
    foundCount,
    totalCount: foods.length,
  };
}

export function findMeadowPrecisionGloveTargets(
  foods: readonly MeadowFoodPickup[],
  playerX: number,
  playerZ: number,
  maxRange = 4.6,
  playerY?: number,
): Array<{ food: MeadowFoodPickup; distance: number }> {
  const hits: Array<{ food: MeadowFoodPickup; distance: number }> = [];
  for (const food of foods) {
    if (food.collected) continue;
    if (playerY !== undefined && Math.abs(food.y - playerY) > 1.85) continue;
    const distance = Math.hypot(food.x - playerX, food.z - playerZ);
    if (distance <= maxRange) {
      hits.push({ food, distance });
    }
  }
  hits.sort((a, b) => a.distance - b.distance);
  return hits;
}

export function computeMagicBasketState(
  compartments: number,
  rawCounts: readonly number[],
): MagicBasketState {
  const clamped = Math.max(2, Math.min(6, Math.round(compartments)));
  const counts: number[] = [];
  for (let i = 0; i < clamped; i++) {
    counts.push(Math.max(0, Math.round(rawCounts[i] ?? 0)));
  }
  const totalItems = counts.reduce((acc, v) => acc + v, 0);
  const first = counts[0] ?? 0;
  const isBalanced = totalItems > 0 && counts.every((c) => c === first);
  return {
    compartments: clamped,
    counts,
    isBalanced,
    totalItems,
    perCompartment: isBalanced ? first : null,
  };
}

function makeStationState(id: MeadowStationId): MeadowStationState {
  const spot = MEADOW_STATIONS.find((s) => s.id === id) ?? MEADOW_STATIONS[0];
  return {
    id,
    bins: new Array(spot.groupCount).fill(0),
    completed: false,
    wrongAttempts: 0,
    hintStep: 0,
    unequalIndices: [],
    showMultiplication: false,
  };
}

export function createMeadowState(): MeadowState {
  return {
    activeStationId: 1,
    collectedByKind: { carrot: 0, apple: 0, berry: 0, seed: 0 },
    stations: {
      1: makeStationState(1),
      2: makeStationState(2),
      3: makeStationState(3),
      4: makeStationState(4),
    },
    basketUnlocked: false,
    allCompleted: false,
    gateUnlocked: false,
    basket: computeMagicBasketState(4, [0, 0, 0, 0]),
    feedbackSpeaker: 'lula',
    feedbackExpression: 'alegre',
    feedbackText:
      '¡Vamos a repartir los alimentos en grupos iguales para cada familia de la pradera!',
    feedbackAudioUrl: L4_AUDIO.meadowStart,
    lastEvent: 'none',
  };
}

export function syncMeadowCollection(
  prev: MeadowState,
  foods: readonly MeadowFoodPickup[],
): MeadowState {
  const summary = computeMeadowFoodSummary(foods);
  return {
    ...prev,
    collectedByKind: summary.byKind,
  };
}

function getFamilyPromptVerb(spot: MeadowStationSpot, collectedEnough: boolean): string {
  const famLower = spot.familyName.toLowerCase();
  if (collectedEnough) {
    return `¡La ${famLower} necesita sus ${spot.totalRequired} ${spot.foodPlural}! Acomódalas en cada ${spot.containerLabel.toLowerCase()} para que todos reciban la misma cantidad.`;
  }
  return `¡La ${famLower} espera sus ${spot.totalRequired} ${spot.foodPlural}! Cuando recolectes cada uno de sus alimentos en ${spot.zoneLabel}, podrás repartirlas en cada ${spot.containerLabel.toLowerCase()} por partes iguales.`;
}

export function openMeadowStation(
  prev: MeadowState,
  stationId: MeadowStationId,
): MeadowState {
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = prev.stations[stationId];
  const collected = prev.collectedByKind[spot.foodKind];
  const nextSpot = MEADOW_STATIONS.find((s) => !prev.stations[s.id].completed && s.id !== stationId);

  let feedbackText = '';
  if (st.completed) {
    feedbackText = prev.allCompleted
      ? `¡La ${spot.familyName} ya celebró feliz su festín de ${spot.groupCount} × ${spot.targetPerGroup} = ${spot.totalRequired}! Todas las familias están felices; abre la Cesta Mágica o ve al Arco de Flores Mágicas al norte.`
      : nextSpot
        ? `¡La ${spot.familyName} ya celebró feliz su festín de ${spot.groupCount} × ${spot.targetPerGroup} = ${spot.totalRequired}! Vamos a seguir explorando hacia la ${nextSpot.familyName} en ${nextSpot.zoneLabel}.`
        : `¡La ${spot.familyName} ya celebró feliz su festín de ${spot.groupCount} × ${spot.targetPerGroup} = ${spot.totalRequired}!`;
  } else if (collected < spot.totalRequired) {
    feedbackText = `${getFamilyPromptVerb(spot, false)} Llevas ${collected} de ${spot.totalRequired}.`;
  } else {
    feedbackText = getFamilyPromptVerb(spot, true);
  }

  return {
    ...prev,
    activeStationId: stationId,
    feedbackSpeaker: 'lula',
    feedbackExpression: st.completed ? 'emocionada' : collected < spot.totalRequired ? 'curiosa' : 'alegre',
    feedbackText,
    feedbackAudioUrl: undefined,
    lastEvent: 'none',
  };
}

export function getStationRemainingFood(
  state: MeadowState,
  stationId: MeadowStationId,
): number {
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = state.stations[stationId];
  const collected = state.collectedByKind[spot.foodKind];
  const placed = st.bins.reduce((a, b) => a + b, 0);
  return Math.max(0, collected - placed);
}

export function addFoodToStationBin(
  prev: MeadowState,
  stationId: MeadowStationId,
  binIndex: number,
  amount = 1,
): MeadowState {
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = prev.stations[stationId];
  if (st.completed || binIndex < 0 || binIndex >= st.bins.length) return prev;

  const remaining = getStationRemainingFood(prev, stationId);
  if (remaining <= 0) {
    return {
      ...prev,
      feedbackSpeaker: 'lula',
      feedbackExpression: 'curiosa',
      feedbackText: `Ya usaste todas las ${spot.foodPlural} que llevas. Mueve entre ${spot.containerPlural} o recoge más en ${spot.zoneLabel}.`,
      feedbackAudioUrl: undefined,
      lastEvent: 'empty_supply',
    };
  }

  const add = Math.min(remaining, Math.max(1, amount));
  const nextBins = [...st.bins];
  nextBins[binIndex] += add;
  const totalPlaced = nextBins.reduce((a, b) => a + b, 0);

  const nextSt: MeadowStationState = {
    ...st,
    bins: nextBins,
    unequalIndices: [],
  };

  return {
    ...prev,
    stations: { ...prev.stations, [stationId]: nextSt },
    feedbackSpeaker: 'lula',
    feedbackExpression: 'feliz',
    feedbackText:
      totalPlaced === spot.totalRequired
        ? `¡Colocaste las ${spot.totalRequired} ${spot.foodPlural}! Ahora comprobemos si todos los grupos son iguales.`
        : `${spot.containerLabel} ${binIndex + 1} ahora tiene ${nextBins[binIndex]} ${spot.foodPlural}.`,
    feedbackAudioUrl: undefined,
    lastEvent: 'place',
  };
}

export function removeFoodFromStationBin(
  prev: MeadowState,
  stationId: MeadowStationId,
  binIndex: number,
  amount = 1,
): MeadowState {
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = prev.stations[stationId];
  if (st.completed || binIndex < 0 || binIndex >= st.bins.length) return prev;
  if (st.bins[binIndex] <= 0) return prev;

  const nextBins = [...st.bins];
  nextBins[binIndex] = Math.max(0, nextBins[binIndex] - Math.max(1, amount));
  const nextSt: MeadowStationState = {
    ...st,
    bins: nextBins,
    unequalIndices: [],
  };

  return {
    ...prev,
    stations: { ...prev.stations, [stationId]: nextSt },
    feedbackSpeaker: 'lula',
    feedbackExpression: 'alegre',
    feedbackText: `Quitaste de ${spot.containerLabel} ${binIndex + 1}. Ahora puedes repartirla en otro ${spot.containerLabel.toLowerCase()}.`,
    feedbackAudioUrl: undefined,
    lastEvent: 'remove',
  };
}

export function moveFoodBetweenStationBins(
  prev: MeadowState,
  stationId: MeadowStationId,
  fromIndex: number,
  toIndex: number,
): MeadowState {
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = prev.stations[stationId];
  if (
    st.completed ||
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= st.bins.length ||
    toIndex >= st.bins.length ||
    st.bins[fromIndex] <= 0
  ) {
    return prev;
  }

  const nextBins = [...st.bins];
  nextBins[fromIndex] -= 1;
  nextBins[toIndex] += 1;

  return {
    ...prev,
    stations: {
      ...prev.stations,
      [stationId]: {
        ...st,
        bins: nextBins,
        unequalIndices: [],
      },
    },
    feedbackSpeaker: 'lula',
    feedbackExpression: 'alegre',
    feedbackText: `Moviste 1 ${spot.foodLabel.toLowerCase()} del ${spot.containerLabel.toLowerCase()} ${fromIndex + 1} al ${toIndex + 1}.`,
    feedbackAudioUrl: undefined,
    lastEvent: 'place',
  };
}

export function formatRepeatedAddition(bins: readonly number[]): string {
  const sum = bins.reduce((a, b) => a + b, 0);
  return `${bins.join(' + ')} = ${sum}`;
}

function getUnequalBinIndices(bins: readonly number[]): number[] {
  if (bins.length === 0) return [];
  const first = bins[0];
  if (bins.every((c) => c === first)) return [];
  const minVal = Math.min(...bins);
  const maxVal = Math.max(...bins);
  // Highlight bins sitting at the extremes (different from other groups) without revealing targetPerGroup
  return bins
    .map((c, idx) => (c === maxVal || c === minVal ? idx : -1))
    .filter((idx) => idx >= 0);
}

export function verifyMeadowStationGroups(
  prev: MeadowState,
  stationId: MeadowStationId,
): MeadowState {
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = prev.stations[stationId];
  if (st.completed) return prev;

  const totalPlaced = st.bins.reduce((a, b) => a + b, 0);
  const collected = prev.collectedByKind[spot.foodKind];
  const firstBin = st.bins[0] ?? 0;
  const allBinsEqual = st.bins.every((count) => count === firstBin);
  const allEqualTarget = totalPlaced === spot.totalRequired && allBinsEqual;

  if (allEqualTarget) {
    const nextStations: Record<MeadowStationId, MeadowStationState> = {
      ...prev.stations,
      [stationId]: {
        ...st,
        completed: true,
        unequalIndices: [],
        showMultiplication: true,
      },
    };
    const allCompleted = ([1, 2, 3, 4] as MeadowStationId[]).every(
      (id) => nextStations[id].completed,
    );
    const nextSpot = MEADOW_STATIONS.find((s) => !nextStations[s.id].completed);
    return {
      ...prev,
      stations: nextStations,
      basketUnlocked: allCompleted ? true : prev.basketUnlocked,
      allCompleted,
      feedbackSpeaker: 'lula',
      feedbackExpression: 'emocionada',
      feedbackText: allCompleted
        ? `¡Felicitaciones, Max! ${formatRepeatedAddition(st.bins)} es ${spot.groupCount} × ${spot.targetPerGroup} = ${spot.totalRequired}. ¡Todas las familias recibieron grupos iguales! Ahora abre la Cesta Mágica de Reparto o ve al Arco de Flores Mágicas al norte.`
        : nextSpot
          ? `¡Muy bien! ${formatRepeatedAddition(st.bins)} es ${spot.groupCount} × ${spot.targetPerGroup} = ${spot.totalRequired}. ¡La ${spot.familyName} está feliz! Vamos a seguir explorando hacia la ${nextSpot.familyName} en ${nextSpot.zoneLabel}.`
          : `¡Muy bien! ${formatRepeatedAddition(st.bins)} es ${spot.groupCount} × ${spot.targetPerGroup} = ${spot.totalRequired}. ¡La ${spot.familyName} está feliz!`,
      feedbackAudioUrl: allCompleted
        ? stationId === 4
          ? L4_AUDIO.station4Done
          : undefined
        : nextSpot && nextSpot.id === stationId + 1
          ? getMeadowStationDoneAudioUrl(stationId)
          : undefined,
      lastEvent: allCompleted ? 'all_done' : 'station_done',
    };
  }

  // Non-punitive progressive feedback WITHOUT revealing the answer
  const nextAttempts = st.wrongAttempts + 1;
  const nextHint = Math.min(3, Math.max(1, st.hintStep + 1)) as 1 | 2 | 3;
  const unequalIndices = getUnequalBinIndices(st.bins);
  const minCount = Math.min(...st.bins);
  const maxCount = Math.max(...st.bins);

  let feedbackText = '';
  if (collected < spot.totalRequired) {
    feedbackText = `Aún faltan ${spot.totalRequired - collected} ${spot.foodPlural} por recoger en ${spot.zoneLabel} para completar el reparto de la ${spot.familyName}.`;
  } else if (totalPlaced < spot.totalRequired) {
    feedbackText =
      nextHint === 1
        ? `Te quedan ${spot.totalRequired - totalPlaced} ${spot.foodPlural} en la cesta. Acomódalas en cada ${spot.containerLabel.toLowerCase()} para que todos reciban la misma cantidad.`
        : nextHint === 2
          ? `Reparte las ${spot.totalRequired - totalPlaced} ${spot.foodPlural} que faltan en los ${spot.groupCount} ${spot.containerPlural} hasta que todos tengan el mismo número.`
          : `Usa todas las ${spot.totalRequired} ${spot.foodPlural} repartiéndolas una por una entre los ${spot.groupCount} ${spot.containerPlural} para formar grupos iguales.`;
  } else {
    feedbackText =
      nextHint === 1
        ? `¡Casi! Ya pusiste las ${spot.totalRequired} ${spot.foodPlural}, pero hay un ${spot.containerLabel.toLowerCase()} con ${maxCount} y otro con ${minCount}. Mueve del grupo mayor al menor hasta igualarlos.`
        : nextHint === 2
          ? `Revisa cada ${spot.containerLabel.toLowerCase()}: quita de donde hay ${maxCount} y pasa a donde hay ${minCount} para que todos queden iguales.`
          : `Todos los ${spot.groupCount} ${spot.containerPlural} deben mostrar el mismo número en la suma repetida para que todos reciban por igual.`;
  }

  return {
    ...prev,
    stations: {
      ...prev.stations,
      [stationId]: {
        ...st,
        wrongAttempts: nextAttempts,
        hintStep: nextHint,
        unequalIndices: nextHint >= 2 ? unequalIndices : [],
      },
    },
    feedbackSpeaker: 'lula',
    feedbackExpression: 'preocupada',
    feedbackText,
    feedbackAudioUrl: undefined,
    lastEvent: 'unequal_hint',
  };
}

export function triggerManualMeadowHint(
  prev: MeadowState,
  stationId: MeadowStationId,
): MeadowState {
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = prev.stations[stationId];
  if (st.completed) {
    const nextSpot = MEADOW_STATIONS.find((s) => !prev.stations[s.id].completed);
    return {
      ...prev,
      feedbackSpeaker: 'lula',
      feedbackExpression: 'emocionada',
      feedbackText: nextSpot
        ? `¡Esta familia ya está feliz! Vamos a seguir explorando hacia la ${nextSpot.familyName} en ${nextSpot.zoneLabel}.`
        : '¡Todas las familias ya celebraron! Abre la Cesta Mágica de Reparto o ve al Arco de Flores Mágicas al norte.',
      feedbackAudioUrl: undefined,
      lastEvent: 'none',
    };
  }

  const nextHint = Math.min(3, st.hintStep + 1) as 1 | 2 | 3;
  const unequalIndices = getUnequalBinIndices(st.bins);

  const msg =
    nextHint === 1
      ? `Pista de Lula: La ${spot.familyName} necesita repartir ${spot.totalRequired} ${spot.foodPlural}. Acomódalas en los ${spot.groupCount} ${spot.containerPlural} para que todos tengan igual.`
      : nextHint === 2
        ? `Pista de Lula: Si un ${spot.containerLabel.toLowerCase()} tiene más que otro, usa Mover o los botones −1 y +1 hasta que todos muestren el mismo número.`
        : `Pista de Lula: Reparte las ${spot.totalRequired} ${spot.foodPlural} una por una entre los ${spot.groupCount} ${spot.containerPlural} por turnos hasta usar toda la cesta.`;

  return {
    ...prev,
    stations: {
      ...prev.stations,
      [stationId]: {
        ...st,
        hintStep: nextHint,
        unequalIndices: nextHint >= 2 ? unequalIndices : st.unequalIndices,
      },
    },
    feedbackSpeaker: 'lula',
    feedbackExpression: 'curiosa',
    feedbackText: msg,
    feedbackAudioUrl: undefined,
    lastEvent: 'unequal_hint',
  };
}

export function updateMagicBasketCompartments(
  prev: MeadowState,
  compartments: number,
): MeadowState {
  const nextBasket = computeMagicBasketState(compartments, prev.basket.counts);
  return {
    ...prev,
    basket: nextBasket,
    lastEvent: 'basket_update',
  };
}

export function adjustMagicBasketBin(
  prev: MeadowState,
  index: number,
  delta: number,
): MeadowState {
  if (index < 0 || index >= prev.basket.compartments) return prev;
  const nextCounts = [...prev.basket.counts];
  nextCounts[index] = Math.max(0, Math.min(12, nextCounts[index] + delta));
  const nextBasket = computeMagicBasketState(prev.basket.compartments, nextCounts);
  return {
    ...prev,
    basket: nextBasket,
    lastEvent: 'basket_update',
  };
}

export function getActiveMeadowObjective(
  state: MeadowState,
  foods: readonly MeadowFoodPickup[],
): { label: string; x: number; z: number } {
  if (state.allCompleted) {
    return {
      label: 'Arco de Flores Mágicas',
      x: L4_FLOWER_ARCH_POS.x,
      z: L4_FLOWER_ARCH_POS.z,
    };
  }

  for (const stSpot of MEADOW_STATIONS) {
    const st = state.stations[stSpot.id];
    if (st.completed) continue;
    const collected = state.collectedByKind[stSpot.foodKind];
    if (collected >= stSpot.totalRequired) {
      return { label: stSpot.familyName, x: stSpot.x, z: stSpot.z };
    }
  }

  const remaining = foods.find((f) => !f.collected);
  if (remaining) {
    return { label: remaining.zoneLabel, x: remaining.x, z: remaining.z };
  }

  const pendingStation =
    MEADOW_STATIONS.find((s) => !state.stations[s.id].completed) ?? MEADOW_STATIONS[0];
  return { label: pendingStation.familyName, x: pendingStation.x, z: pendingStation.z };
}

export function computeLulaCompanionTarget(params: {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  allCompleted: boolean;
  archOpen: boolean;
}): { x: number; y: number; z: number } {
  if (params.archOpen) {
    return {
      x: -1.45,
      y: 0,
      z: L4_FLOWER_ARCH_POS.z + 2.3,
    };
  }

  // Lula hops right beside & slightly behind Max across all terrain & platforms
  const sideAngle = params.playerYaw - Math.PI * 0.62;
  const rawX = params.playerX + Math.sin(sideAngle) * 1.65;
  const rawZ = params.playerZ + Math.cos(sideAngle) * 1.65;

  const clampedX = Math.max(
    L4_PLAYABLE_BOUNDS.minX + 0.8,
    Math.min(L4_PLAYABLE_BOUNDS.maxX - 0.8, rawX),
  );
  const clampedZ = Math.max(
    L4_PLAYABLE_BOUNDS.minZ + 0.8,
    Math.min(L4_PLAYABLE_BOUNDS.maxZ - 0.8, rawZ),
  );
  const support = getMeadowFloorY(clampedX, clampedZ, params.playerY + 0.4);
  const targetY = support.inStreamWater ? Math.max(0.28, params.playerY) : support.floorY;

  return {
    x: clampedX,
    y: targetY,
    z: clampedZ,
  };
}

export function evaluateLulaContextEvent(params: {
  playerX: number;
  playerY: number;
  playerZ: number;
  idleSeconds: number;
  state: MeadowState;
  foods: readonly MeadowFoodPickup[];
}): { type: LulaContextEventType; text: string; audioUrl?: string } | null {
  if (params.state.allCompleted) {
    if (Math.hypot(params.playerX, params.playerZ - L4_FLOWER_ARCH_POS.z) < 6.5) {
      return {
        type: 'all_fed',
        text: '¡El Arco de Flores Mágicas brilla para ti! Acércate y pulsa [E] para colocar tu insignia.',
        audioUrl: L4_AUDIO.nearArch,
      };
    }
    return null;
  }

  for (const st of MEADOW_STATIONS) {
    const stState = params.state.stations[st.id];
    if (stState.completed) continue;
    const dist = Math.hypot(params.playerX - st.x, params.playerZ - st.z);
    if (dist < 3.4 && Math.abs(params.playerY - st.y) < 1.2) {
      const collected = params.state.collectedByKind[st.foodKind];
      if (collected < st.totalRequired) {
        return {
          type: 'near_station',
          text: `¡Mira, es la ${st.familyName}! Cuando Max recolecte cada uno de sus ${st.totalRequired} ${st.foodPlural} (llevas ${collected}), vuelve y pulsa [E] para repartirlas.`,
        };
      }
      return {
        type: 'near_station',
        text: `¡Mira, es la ${st.familyName}! Ya recolectaste sus ${st.totalRequired} ${st.foodPlural}. Pulsa [E] para repartirlas en cada ${st.containerLabel.toLowerCase()} por partes iguales.`,
      };
    }
  }

  // Near ramps/stream bridge
  if (Math.abs(params.playerZ + 1.2) < 3.2 && Math.abs(params.playerX) > 3.5 && Math.abs(params.playerX) < 7.0) {
    return {
      type: 'near_bridge',
      text: '¡Cuidado con el arroyo de agua! No pises el agua; camina por los puentes de madera o saltando sobre las piedras del este.',
      audioUrl: L4_AUDIO.nearBridge,
    };
  }

  // Do not spam idle "te acompaño" instructions while Max is collecting food.
  // Lula speaks automatically when arriving at a family, near the stream bridge, or after finishing collection.
  return null;
}

export function buildLulaChatDialogue(
  state: MeadowState,
  foods: readonly MeadowFoodPickup[],
): DialogueLine[] {
  if (state.allCompleted) {
    return [
      {
        id: 'lula-chat-arch',
        speaker: 'lula',
        speakerName: 'Lula',
        expression: 'emocionada',
        text: '¡Todas las familias de la pradera están felices! Ve al Arco de Flores Mágicas al norte y pulsa [E] para abrir el camino al Gran Refugio.',
        audioUrl: L4_AUDIO.chatArch,
      },
    ];
  }

  const nextStation =
    MEADOW_STATIONS.find((s) => !state.stations[s.id].completed) ?? MEADOW_STATIONS[0];
  const collected = state.collectedByKind[nextStation.foodKind];

  if (collected >= nextStation.totalRequired) {
    return [
      {
        id: 'lula-chat-ready',
        speaker: 'lula',
        speakerName: 'Lula',
        expression: 'alegre',
        text: `¡Ya reuniste las ${nextStation.totalRequired} ${nextStation.foodPlural}! Vamos junto a la ${nextStation.familyName} y pulsa [E] para formar ${nextStation.groupCount} grupos iguales.`,
      },
    ];
  }

  const nextFood = foods.find((f) => !f.collected && f.stationId === nextStation.id);
  return [
    {
      id: 'lula-chat-collect',
      speaker: 'lula',
      speakerName: 'Lula',
      expression: 'curiosa',
      text: `Para la ${nextStation.familyName} llevamos ${collected}/${nextStation.totalRequired} ${nextStation.foodPlural}. Busca en ${nextFood?.zoneLabel ?? nextStation.zoneLabel} y usa tus Guantes [F].`,
    },
  ];
}
