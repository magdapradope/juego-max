import type {
  DialogueLine,
  OakBeamPiece,
  OakElevatorId,
  OakElevatorSpec,
  OakElevatorState,
  OakRamp,
  OakRoundId,
  OakRoundState,
  OakState,
  OakStationSpot,
  SimbaContextEventType,
} from './types';

export const L5_OAK_RADIUS = 11.65;
export const L5_ATRIUM_INNER_RADIUS = 4.95;
export const L5_FLOOR_HEIGHT = 3.2;

export const L5_SPAWN_POS = { x: -1.8, y: 0, z: 7.4, yaw: Math.PI };
export const L5_SIMBA_INITIAL_POS = { x: 1.4, y: 0, z: 6.4 };
export const L5_MECHANISM_POS = { x: 0, y: 0, z: 2.6 };
export const L5_PANTRY_POS = { x: 2.6, y: 9.6, z: 8.2 };

export function formatUnits(count: number): string {
  return count === 1 ? '1 unidad' : `${count} unidades`;
}

export const L5_MISSION_CARD = {
  title: 'MISIÓN 5 — EL TALLER DE LOS CORTES MÁGICOS',
  body: 'Explora las cuatro plantas del Gran Roble junto a Simba, mide cada viga de madera y usa tu Sierra Mágica de los Cortes Iguales para dividirlas en piezas iguales y reconstruir los refugios. ¡Guarda la madera sobrante en la Despensa Comunitaria!',
  buttonLabel: 'COMENZAR AVENTURA',
};

export const OAK_ELEVATORS: OakElevatorSpec[] = [
  {
    id: 'elev12',
    fromFloor: 1,
    toFloor: 2,
    minX: -9.2,
    maxX: -7.2,
    minZ: 1.5,
    maxZ: 3.5,
    bottomY: 0,
    topY: 3.2,
    label: 'Montacargas Planta 1 ↔ Planta 2',
  },
  {
    id: 'elev23',
    fromFloor: 2,
    toFloor: 3,
    minX: 7.2,
    maxX: 9.2,
    minZ: -0.8,
    maxZ: 1.2,
    bottomY: 3.2,
    topY: 6.4,
    label: 'Montacargas Planta 2 ↔ Planta 3',
  },
  {
    id: 'elev34',
    fromFloor: 3,
    toFloor: 4,
    minX: -5.8,
    maxX: -3.8,
    minZ: 6.4,
    maxZ: 8.4,
    bottomY: 6.4,
    topY: 9.6,
    label: 'Montacargas Planta 3 ↔ Planta 4',
  },
];

export const OAK_RAMPS: OakRamp[] = [
  {
    id: 'oak-ramp-12',
    axis: 'z',
    minX: 5.4,
    maxX: 7.2,
    minZ: -0.5,
    maxZ: 5.2,
    axisStart: 5.2,
    axisEnd: -0.5,
    yStart: 0,
    yEnd: 3.2,
    requiresRoundDone: 1,
    label: 'Escalera de madera Planta 1 → 2',
  },
  {
    id: 'oak-ramp-23',
    axis: 'z',
    minX: -7.2,
    maxX: -5.4,
    minZ: -0.5,
    maxZ: 5.2,
    axisStart: 5.2,
    axisEnd: -0.5,
    yStart: 3.2,
    yEnd: 6.4,
    requiresRoundDone: 2,
    label: 'Escalera de madera Planta 2 → 3',
  },
  {
    id: 'oak-ramp-34',
    axis: 'z',
    minX: 5.4,
    maxX: 7.2,
    minZ: 0.5,
    maxZ: 6.2,
    axisStart: 6.2,
    axisEnd: 0.5,
    yStart: 6.4,
    yEnd: 9.6,
    requiresRoundDone: 3,
    label: 'Escalera de madera Planta 3 → 4',
  },
];

export const OAK_STATIONS: OakStationSpot[] = [
  {
    id: 1,
    floor: 1,
    familyName: 'Familia de las Ardillas',
    animalPlural: 'ardillas',
    shortTitle: 'Planta 1 · Ardillas',
    refugeLabel: 'Casita',
    refugePlural: 'casitas',
    beamLength: 12,
    requiredPieces: 3,
    expectedPieceLength: 4,
    expectedRemainder: 0,
    x: -6.5,
    y: 0,
    z: -4.2,
    workbenchX: -7.9,
    workbenchZ: -5.3,
    refugeCenterX: -5.8,
    refugeCenterZ: -2.4,
    zoneLabel: 'Planta 1 · Taller de las Ardillas',
  },
  {
    id: 2,
    floor: 2,
    familyName: 'Familia de los Zorros',
    animalPlural: 'zorros',
    shortTitle: 'Planta 2 · Zorros',
    refugeLabel: 'Refugio',
    refugePlural: 'refugios',
    beamLength: 20,
    requiredPieces: 4,
    expectedPieceLength: 5,
    expectedRemainder: 0,
    x: 6.2,
    y: 3.2,
    z: -5.8,
    workbenchX: 7.5,
    workbenchZ: -6.8,
    refugeCenterX: 5.5,
    refugeCenterZ: -3.9,
    zoneLabel: 'Planta 2 · Taller de los Zorros',
  },
  {
    id: 3,
    floor: 3,
    familyName: 'Familia de los Búhos',
    animalPlural: 'búhos',
    shortTitle: 'Planta 3 · Búhos',
    refugeLabel: 'Nido',
    refugePlural: 'nidos',
    beamLength: 24,
    requiredPieces: 6,
    expectedPieceLength: 4,
    expectedRemainder: 0,
    x: -6.2,
    y: 6.4,
    z: -4.8,
    workbenchX: -7.5,
    workbenchZ: -5.8,
    refugeCenterX: -5.5,
    refugeCenterZ: -2.9,
    zoneLabel: 'Planta 3 · Taller de los Búhos',
  },
  {
    id: 4,
    floor: 4,
    familyName: 'Familia de los Castores',
    animalPlural: 'castores',
    shortTitle: 'Planta 4 · Castores',
    refugeLabel: 'Cabaña',
    refugePlural: 'cabañas',
    beamLength: 14,
    requiredPieces: 4,
    expectedPieceLength: 3,
    expectedRemainder: 2,
    x: 0,
    y: 9.6,
    z: 7.8,
    workbenchX: -1.6,
    workbenchZ: 8.6,
    refugeCenterX: 0.4,
    refugeCenterZ: 6.4,
    zoneLabel: 'Planta 4 · Taller de los Castores',
  },
];

export interface OakSolidObstacle {
  id: string;
  x: number;
  z: number;
  radius: number;
  minY: number;
  topY: number;
  jumpable?: boolean;
}

export interface OakSolidBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  topY: number;
  jumpable?: boolean;
}

export interface OakFloorOpeningHole {
  kind: 'elevator' | 'ramp';
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface OakHelicalStep {
  index: number;
  x: number;
  z: number;
  angle: number;
  topY: number;
  width: number;
  depth: number;
}

export function getOakFloorHoles(floor: 2 | 3 | 4): OakFloorOpeningHole[] {
  if (floor === 2) {
    return [
      { kind: 'elevator', id: 'elev12', minX: -9.35, maxX: -7.05, minZ: 1.35, maxZ: 3.65 },
      { kind: 'ramp', id: 'oak-ramp-12', minX: 5.35, maxX: 7.25, minZ: -0.25, maxZ: 5.25 },
    ];
  }
  if (floor === 3) {
    return [
      { kind: 'elevator', id: 'elev23', minX: 7.05, maxX: 9.35, minZ: -0.95, maxZ: 1.35 },
      { kind: 'ramp', id: 'oak-ramp-23', minX: -7.25, maxX: -5.35, minZ: -0.25, maxZ: 5.25 },
    ];
  }
  return [
    { kind: 'elevator', id: 'elev34', minX: -5.95, maxX: -3.65, minZ: 6.25, maxZ: 8.55 },
    { kind: 'ramp', id: 'oak-ramp-34', minX: 5.35, maxX: 7.25, minZ: 0.75, maxZ: 6.25 },
  ];
}

let cachedHelicalSteps: OakHelicalStep[] | null = null;
export function getHelicalStairSteps(): OakHelicalStep[] {
  if (cachedHelicalSteps) return cachedHelicalSteps;
  const totalHelixSteps = 44;
  const rad = 2.95;
  const steps: OakHelicalStep[] = [];
  for (let i = 0; i < totalHelixSteps; i++) {
    const t = i / (totalHelixSteps - 1);
    const angle = t * Math.PI * 3.2 + 2.08;
    steps.push({
      index: i,
      x: Math.cos(angle) * rad,
      z: -0.4 + Math.sin(angle) * rad,
      angle,
      topY: 0.28 + t * 12.17,
      width: 1.35,
      depth: 0.62,
    });
  }
  cachedHelicalSteps = steps;
  return steps;
}

export const OAK_SOLID_BOXES: OakSolidBox[] = [
  // Carpentry workbench tables (1.66 x 1.16) on each floor — jumpable onto top
  ...OAK_STATIONS.map((st) => ({
    id: `oak-workbench-box-${st.id}`,
    minX: st.workbenchX - 0.83,
    maxX: st.workbenchX + 0.83,
    minZ: st.workbenchZ - 0.58,
    maxZ: st.workbenchZ + 0.58,
    minY: st.y - 0.1,
    topY: st.y + 0.84,
    jumpable: true,
  })),
  // Despensa Comunitaria de Emergencia stand on Floor 4 (tall pavilion -> walk around)
  {
    id: 'oak-pantry-pavilion',
    minX: L5_PANTRY_POS.x - 0.72,
    maxX: L5_PANTRY_POS.x + 0.72,
    minZ: L5_PANTRY_POS.z - 0.55,
    maxZ: L5_PANTRY_POS.z + 0.55,
    minY: 9.5,
    topY: 11.4,
    jumpable: false,
  },
];

const GENERATED_REFUGE_OBSTACLES: OakSolidObstacle[] = OAK_STATIONS.flatMap((st) => {
  const list: OakSolidObstacle[] = [];
  const cols = st.requiredPieces === 6 ? 3 : st.requiredPieces;
  for (let i = 0; i < st.requiredPieces; i++) {
    const col = i % cols;
    const row = st.requiredPieces === 6 ? Math.floor(i / 3) : 0;
    const sx = st.refugeCenterX + (col - (cols - 1) * 0.5) * 0.88;
    const sz = st.refugeCenterZ + (row === 0 ? 0 : -0.82);
    list.push({
      id: `oak-refuge-${st.id}-${i}`,
      x: sx,
      z: sz,
      radius: 0.34,
      minY: st.y - 0.1,
      topY: st.y + 0.56,
      jumpable: true,
    });
    if (i < Math.min(3, st.requiredPieces)) {
      list.push({
        id: `oak-animal-${st.id}-${i}`,
        x: sx + 0.32,
        z: sz + 0.42,
        radius: 0.22,
        minY: st.y - 0.1,
        topY: st.y + 0.65,
        jumpable: false,
      });
    }
  }
  return list;
});

const GENERATED_ELEVATOR_POST_OBSTACLES: OakSolidObstacle[] = OAK_ELEVATORS.flatMap((spec) => {
  const cx = (spec.minX + spec.maxX) * 0.5;
  const cz = (spec.minZ + spec.maxZ) * 0.5;
  return [
    [-1.22, -1.22],
    [1.22, -1.22],
    [-1.22, 1.22],
    [1.22, 1.22],
  ].map(([px, pz], idx) => ({
    id: `oak-elev-post-${spec.id}-${idx}`,
    x: cx + px,
    z: cz + pz,
    radius: 0.1,
    minY: spec.bottomY - 0.1,
    topY: spec.topY + 2.3,
    jumpable: false,
  }));
});

export const OAK_SOLID_OBSTACLES: OakSolidObstacle[] = [
  // Central oak heart trunk + mechanism pedestal (Planta 1)
  { id: 'oak-trunk-core', x: 0, z: -0.4, radius: 2.38, minY: -0.2, topY: 14.0 },
  { id: 'oak-mech-base', x: L5_MECHANISM_POS.x, z: L5_MECHANISM_POS.z, radius: 0.85, minY: -0.2, topY: 1.65 },
  // Carpentry workbench tables fallback cylinders (covers center; OAK_SOLID_BOXES covers exact corners)
  { id: 'oak-workbench-1', x: -7.9, z: -5.3, radius: 0.72, minY: -0.1, topY: 0.84, jumpable: true },
  { id: 'oak-workbench-2', x: 7.5, z: -6.8, radius: 0.72, minY: 3.1, topY: 4.04, jumpable: true },
  { id: 'oak-workbench-3', x: -7.5, z: -5.8, radius: 0.72, minY: 6.3, topY: 7.24, jumpable: true },
  { id: 'oak-workbench-4', x: -1.6, z: 8.6, radius: 0.72, minY: 9.5, topY: 10.44, jumpable: true },
  // Despensa Comunitaria de Emergencia stand on Floor 4
  { id: 'oak-pantry-chest', x: L5_PANTRY_POS.x, z: L5_PANTRY_POS.z, radius: 0.78, minY: 9.5, topY: 11.4 },
  // Carpentry prop stacks on ground floor (jumpable)
  { id: 'oak-prop-pile-e', x: 4.9, z: 7.6, radius: 0.98, minY: 0, topY: 0.65, jumpable: true },
  { id: 'oak-prop-pile-w', x: -5.4, z: 7.4, radius: 0.98, minY: 0, topY: 0.65, jumpable: true },
  ...GENERATED_REFUGE_OBSTACLES,
  ...GENERATED_ELEVATOR_POST_OBSTACLES,
];

export const L5_AUDIO = {
  intro2: '/assets/audio/l5-intro-2.mp3',
  intro4: '/assets/audio/l5-intro-4.mp3',
  discovery2: '/assets/audio/l5-discovery-2.mp3',
  allComplete2: '/assets/audio/l5-all-complete-2.mp3',
  victory2: '/assets/audio/l5-victory-2.mp3',
  oakR1Done2: '/assets/audio/l5-oak-r1-done-2.mp3',
  oakR2Done2: '/assets/audio/l5-oak-r2-done-2.mp3',
  oakR3Done2: '/assets/audio/l5-oak-r3-done-2.mp3',
  oakR4Done2: '/assets/audio/l5-oak-r4-done-2.mp3',
  chatDoneQ: '/assets/audio/l5-simba-chat-done-q.mp3',
  chatRemPickupQ: '/assets/audio/l5-simba-chat-rem-pickup-q.mp3',
  chatRemPantryQ: '/assets/audio/l5-simba-chat-rem-pantry-q.mp3',
  chatCarryQ: '/assets/audio/l5-simba-chat-carry-q.mp3',
  remainderPickupMax: '/assets/audio/l5-remainder-pickup-max.mp3',
} as const;

export const INITIAL_LEVEL5_DIALOGUES: DialogueLine[] = [
  {
    id: 'l5-intro-1',
    speaker: 'simba',
    speakerName: 'Simba',
    expression: 'preocupado',
    text: '¡Bienvenido al Gran Refugio del Roble, Max! Soy Simba, el erizo carpintero. La tormenta dañó los refugios de las ardillas, zorros, búhos y castores en nuestras cuatro plantas.',
  },
  {
    id: 'l5-intro-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡No te preocupes, Simba! Traigo la Sierra Mágica de los Cortes Iguales que me regaló Lula. ¡Miremos las vigas enteras y cortémoslas con cuidado!',
    audioUrl: L5_AUDIO.intro2,
  },
  {
    id: 'l5-intro-3',
    speaker: 'simba',
    speakerName: 'Simba',
    expression: 'explicando',
    text: 'En cada mesa de carpintería tienes una viga completa y una regla con unidades. Marca dónde cortar, usa tu Sierra Mágica [F] o el botón de corte, y lleva las piezas iguales a los refugios.',
  },
  {
    id: 'l5-intro-4',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'sorpresa',
    text: '¡Entendido! Primero vamos a la mesa de las ardillas aquí en la Planta 1 y pulsemos [E] para medir nuestra primera viga de 12 unidades.',
    audioUrl: L5_AUDIO.intro4,
  },
];

export const SIMBA_REMAINDER_DISCOVERY_DIALOGUE: DialogueLine[] = [
  {
    id: 'l5-discovery-1',
    speaker: 'simba',
    speakerName: 'Simba',
    expression: 'explicando',
    text: '¡Alto ahí, Max! Ya reparamos las cuatro cabañas de los castores con piezas de 3 unidades, pero en la mesa quedó una pieza de 2 unidades que no alcanza para hacer un reparto igual entre las cuatro cabañas.',
  },
  {
    id: 'l5-discovery-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'pista',
    text: '¡Es madera sobrante! 14 dividido entre 4 son 3 unidades por cabaña y sobran 2 unidades. ¡Voy a llevar esta pieza a la Despensa Comunitaria de Emergencia!',
    audioUrl: L5_AUDIO.discovery2,
  },
];

export const SIMBA_ALL_MISSIONS_COMPLETE_DIALOGUE: DialogueLine[] = [
  {
    id: 'l5-all-complete-1',
    speaker: 'simba',
    speakerName: 'Simba',
    expression: 'emocionado',
    text: '¡Has cumplido todas las misiones, Max! 14 ÷ 4 = 3 unidades por cabaña y la madera sobrante quedó a salvo en la Despensa. ¡Lleva esta insignia al Árbol Milenario!',
  },
  {
    id: 'l5-all-complete-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Qué emoción, Simba! ¿Y en qué lugar debo colocar esta insignia en el Árbol Milenario?',
    audioUrl: L5_AUDIO.allComplete2,
  },
  {
    id: 'l5-all-complete-3',
    speaker: 'simba',
    speakerName: 'Simba',
    expression: 'explicando',
    text: 'Baja a la Planta 1 y camina al centro frente al tronco gigante. Allí verás brillando la gran Puerta del Árbol Milenario con su ranura dorada; pulsa [E] para colocar la insignia y abrir la escalera hacia la copa.',
  },
];

export const VICTORY_LEVEL5_DIALOGUES: DialogueLine[] = [
  {
    id: 'l5-victory-1',
    speaker: 'simba',
    speakerName: 'Simba',
    expression: 'emocionado',
    text: '¡Lo lograste, Max! Todas las familias del Gran Roble tienen sus refugios nuevos, la madera sobrante quedó guardada en la Despensa Comunitaria y el Quinto Fragmento de Energía brilla en la copa.',
  },
  {
    id: 'l5-victory-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Guau, sí! Midiendo con calma y cortando en partes iguales con la Sierra Mágica reconstruimos todo el Gran Refugio del Roble. ¡Listos para la Misión Final!',
    audioUrl: L5_AUDIO.victory2,
  },
];

export function getOakStation(roundId: OakRoundId): OakStationSpot {
  return OAK_STATIONS.find((s) => s.id === roundId) ?? OAK_STATIONS[0];
}

export function computeBeamSegments(beamLength: number, cutMarks: readonly number[]): number[] {
  const uniqueMarks = Array.from(
    new Set(
      cutMarks
        .map((m) => Math.round(m))
        .filter((m) => Number.isFinite(m) && m > 0 && m < beamLength),
    ),
  ).sort((a, b) => a - b);

  if (uniqueMarks.length === 0) return [beamLength];

  const segments: number[] = [];
  let prev = 0;
  for (const mark of uniqueMarks) {
    segments.push(mark - prev);
    prev = mark;
  }
  segments.push(beamLength - prev);
  return segments;
}

export function evaluateCutSegments(
  station: OakStationSpot,
  segments: readonly number[],
): {
  validForRefuges: boolean;
  hasCorrectRefugePieces: boolean;
  unequalPieceIndices: number[];
  reason: 'uncut' | 'too_few' | 'unequal' | 'wrong_remainder' | 'valid';
} {
  if (segments.length <= 1) {
    return {
      validForRefuges: false,
      hasCorrectRefugePieces: false,
      unequalPieceIndices: [0],
      reason: 'uncut',
    };
  }

  const expectedCount = station.requiredPieces;
  const expectedLen = station.expectedPieceLength;
  const expectedRem = station.expectedRemainder;

  if (expectedRem === 0) {
    if (segments.length < expectedCount) {
      return {
        validForRefuges: false,
        hasCorrectRefugePieces: false,
        unequalPieceIndices: segments.map((len, i) => (len !== expectedLen ? i : -1)).filter((i) => i >= 0),
        reason: 'too_few',
      };
    }
    const allMatch =
      segments.length === expectedCount && segments.every((len) => len === expectedLen);
    if (!allMatch) {
      const targetLen = segments[0];
      const badIndices = segments
        .map((len, idx) => (len !== targetLen || segments.length !== expectedCount ? idx : -1))
        .filter((i) => i >= 0);
      return {
        validForRefuges: false,
        hasCorrectRefugePieces: false,
        unequalPieceIndices: badIndices.length > 0 ? badIndices : segments.map((_, i) => i),
        reason: 'unequal',
      };
    }
    return {
      validForRefuges: true,
      hasCorrectRefugePieces: true,
      unequalPieceIndices: [],
      reason: 'valid',
    };
  }

  // Remainder challenge (Round 4: 14 -> four pieces of 3 + one leftover piece of 2)
  const matchingPieces = segments.filter((len) => len === expectedLen);
  const leftoverPieces = segments.filter((len) => len !== expectedLen);
  const validWithRemainder =
    matchingPieces.length === expectedCount &&
    leftoverPieces.length === 1 &&
    leftoverPieces[0] === expectedRem;

  if (validWithRemainder) {
    return {
      validForRefuges: true,
      hasCorrectRefugePieces: true,
      unequalPieceIndices: [],
      reason: 'valid',
    };
  }

  const badIndices = segments
    .map((len, idx) => (len !== expectedLen ? idx : -1))
    .filter((i) => i >= 0);

  return {
    validForRefuges: false,
    hasCorrectRefugePieces: false,
    unequalPieceIndices: badIndices.length > 0 ? badIndices : segments.map((_, i) => i),
    reason: segments.length < expectedCount ? 'too_few' : 'wrong_remainder',
  };
}

export function createInitialOakElevators(): Record<OakElevatorId, OakElevatorState> {
  return {
    elev12: { id: 'elev12', unlocked: false, target: 'bottom', progress: 0, moving: false },
    elev23: { id: 'elev23', unlocked: false, target: 'bottom', progress: 0, moving: false },
    elev34: { id: 'elev34', unlocked: false, target: 'bottom', progress: 0, moving: false },
  };
}

function createInitialRoundState(spec: OakStationSpot, unlocked: boolean): OakRoundState {
  return {
    id: spec.id,
    phase: 'observe',
    unlocked,
    completed: false,
    cutMarks: [],
    hasCut: false,
    pieces: [],
    installedSlots: Array(spec.requiredPieces).fill(null),
    pantryStoredUnits: 0,
    pantryDoorOpen: false,
    sawAnimationSeq: 0,
    wrongAttempts: 0,
    hintStep: 0,
    unequalPieceIndices: [],
    highlightUnequalBeam: false,
    highlightRulerComparison: false,
    showEqualSpacingGuide: false,
    discoveryTriggered: false,
  };
}

export function createOakState(): OakState {
  return {
    activeRoundId: 1,
    rounds: {
      1: createInitialRoundState(OAK_STATIONS[0], true),
      2: createInitialRoundState(OAK_STATIONS[1], false),
      3: createInitialRoundState(OAK_STATIONS[2], false),
      4: createInitialRoundState(OAK_STATIONS[3], false),
    },
    sawIndicator: 'neutral',
    carryingUnits: null,
    carryingCount: 0,
    carryingKind: null,
    sawSwings: 0,
    allCompleted: false,
    gateUnlocked: false,
    staircaseGrown: false,
    feedbackSpeaker: 'simba',
    feedbackExpression: 'alegre',
    feedbackText:
      'Esta viga mide 12 unidades y necesitamos 3 piezas iguales para las casitas de las ardillas. Marca los cortes en la regla y usa la Sierra Mágica.',
    lastEvent: 'none',
  };
}

export function openOakRound(state: OakState, roundId: OakRoundId): OakState {
  const target = state.rounds[roundId];
  if (!target.unlocked && !target.completed) {
    const prevFloor = Math.max(1, roundId - 1);
    return {
      ...state,
      sawIndicator: 'amber',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'explicando',
      feedbackText: `Primero terminemos el refugio de la Planta ${prevFloor} para activar este taller.`,
      lastEvent: 'mismatch',
    };
  }

  const spec = getOakStation(roundId);
  const nextPhase =
    target.completed
      ? 'completed'
      : target.phase === 'observe'
        ? 'measure'
        : target.phase;

  let prompt = '';
  if (target.completed) {
    prompt =
      spec.expectedRemainder > 0
        ? `¡Listo! 14 ÷ 4 = 3 unidades por cabaña y ${target.pantryStoredUnits} unidades guardadas en la Despensa Comunitaria.`
        : `¡La ${spec.familyName} ya celebra su hogar reparado! ${spec.beamLength} ÷ ${spec.requiredPieces} = ${spec.expectedPieceLength}.`;
  } else if (target.phase === 'remainder_pickup' || target.phase === 'remainder_pantry') {
    prompt =
      '¡Mira! Quedó una pieza sobrante de 2 unidades en la mesa. Recógela y guárdala en la Despensa Comunitaria de Emergencia.';
  } else if (target.hasCut) {
    const evalRes = evaluateCutSegments(
      spec,
      target.pieces.map((p) => p.length),
    );
    prompt = evalRes.validForRefuges
      ? `¡Cortaste la viga en piezas listas! Llévalas a reparar los refugios de los ${spec.animalPlural}.`
      : 'Las piezas cortadas no tienen el mismo tamaño necesario. Usa "Restaurar Viga" para volver a medir sin perder puntos.';
  } else if (spec.expectedRemainder > 0) {
    prompt = `Viga de ${spec.beamLength} unidades para ${spec.requiredPieces} ${spec.refugePlural}. Marca los cortes iguales en la regla y observa si sobra una pieza.`;
  } else {
    prompt = `Viga de ${spec.beamLength} unidades para ${spec.requiredPieces} ${spec.refugePlural} de los ${spec.animalPlural}. Coloca marcas en la regla y corta con tu Sierra Mágica.`;
  }

  return {
    ...state,
    activeRoundId: roundId,
    rounds: {
      ...state.rounds,
      [roundId]: {
        ...target,
        phase: nextPhase,
      },
    },
    sawIndicator: target.completed ? 'green' : target.highlightUnequalBeam ? 'amber' : 'neutral',
    feedbackSpeaker: 'simba',
    feedbackExpression: target.completed ? 'emocionado' : 'explicando',
    feedbackText: prompt,
    lastEvent: 'none',
  };
}

export function toggleCutMark(state: OakState, mark: number): OakState {
  const id = state.activeRoundId;
  const spec = getOakStation(id);
  const round = state.rounds[id];
  if (round.completed || round.hasCut) return state;

  const rounded = Math.round(mark);
  if (rounded <= 0 || rounded >= spec.beamLength) return state;

  const exists = round.cutMarks.includes(rounded);
  const nextMarks = exists
    ? round.cutMarks.filter((m) => m !== rounded)
    : [...round.cutMarks, rounded].sort((a, b) => a - b);

  const segPreview = computeBeamSegments(spec.beamLength, nextMarks);

  return {
    ...state,
    rounds: {
      ...state.rounds,
      [id]: {
        ...round,
        phase: 'measure',
        cutMarks: nextMarks,
        unequalPieceIndices: [],
        highlightUnequalBeam: false,
      },
    },
    sawIndicator: 'neutral',
    feedbackSpeaker: 'simba',
    feedbackExpression: 'alegre',
    feedbackText:
      nextMarks.length === 0
        ? `Sin marcas todavía: la viga sigue entera de ${formatUnits(spec.beamLength)}.`
        : `Marcas en ${nextMarks.join(', ')} → saldrán ${segPreview.length} piezas (${segPreview.map((s) => formatUnits(s)).join(' + ')}). Pulsa Cortar con Sierra Mágica cuando quieras probar.`,
    lastEvent: 'mark_change',
  };
}

export function setCutMarks(state: OakState, marks: readonly number[]): OakState {
  const id = state.activeRoundId;
  const spec = getOakStation(id);
  const round = state.rounds[id];
  if (round.completed || round.hasCut) return state;

  const nextMarks = Array.from(
    new Set(
      marks
        .map((m) => Math.round(m))
        .filter((m) => Number.isFinite(m) && m > 0 && m < spec.beamLength),
    ),
  ).sort((a, b) => a - b);

  return {
    ...state,
    rounds: {
      ...state.rounds,
      [id]: {
        ...round,
        phase: 'measure',
        cutMarks: nextMarks,
      },
    },
    sawIndicator: 'neutral',
    lastEvent: 'mark_change',
  };
}

export function moveCutMark(state: OakState, fromMark: number, toMark: number): OakState {
  const id = state.activeRoundId;
  const spec = getOakStation(id);
  const round = state.rounds[id];
  if (round.completed || round.hasCut) return state;
  const fromRounded = Math.round(fromMark);
  const toRounded = Math.round(toMark);
  if (!round.cutMarks.includes(fromRounded)) return state;
  if (toRounded <= 0 || toRounded >= spec.beamLength) return state;
  if (fromRounded === toRounded) return state;

  const withoutFrom = round.cutMarks.filter((m) => m !== fromRounded);
  if (withoutFrom.includes(toRounded)) return state;
  return setCutMarks(state, [...withoutFrom, toRounded]);
}

export function clearCutMarks(state: OakState): OakState {
  return setCutMarks(state, []);
}

export function performMagicSawCut(state: OakState): OakState {
  const id = state.activeRoundId;
  const spec = getOakStation(id);
  const round = state.rounds[id];
  if (round.completed || round.hasCut) return state;

  if (round.cutMarks.length === 0) {
    return {
      ...state,
      sawIndicator: 'amber',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'explicando',
      feedbackText: `Primero toca las divisiones de la regla (entre 1 y ${spec.beamLength - 1}) para marcar dónde cortará tu Sierra Mágica.`,
      lastEvent: 'mismatch',
    };
  }

  const segments = computeBeamSegments(spec.beamLength, round.cutMarks);
  const pieces: OakBeamPiece[] = segments.map((length, idx) => ({
    id: `r${id}-p${idx}`,
    length,
    status: 'workbench',
  }));
  const evalRes = evaluateCutSegments(spec, segments);

  let feedbackText = '';
  let expression: OakState['feedbackExpression'] = 'alegre';
  let sawIndicator: OakState['sawIndicator'] = 'green';

  if (evalRes.validForRefuges) {
    if (spec.expectedRemainder > 0) {
      feedbackText = `¡Excelente corte! Obtuviste ${spec.requiredPieces} piezas iguales de ${spec.expectedPieceLength} unidades y sobró 1 pieza de ${spec.expectedRemainder} unidades en la mesa. ¡Lleva las piezas iguales a las cabañas!`;
    } else {
      feedbackText = `¡Corte mágico perfecto! Dividiste ${spec.beamLength} unidades en ${spec.requiredPieces} piezas iguales de ${spec.expectedPieceLength} unidades. ¡Llévalas en 3D a reparar los refugios!`;
    }
    expression = 'emocionado';
    sawIndicator = 'green';
  } else {
    sawIndicator = 'amber';
    expression = 'explicando';
    const sizesTxt = segments.map((s) => formatUnits(s)).join(', ');
    if (evalRes.reason === 'too_few') {
      feedbackText = `Cortaste ${segments.length} piezas (${sizesTxt}), pero necesitamos ${spec.requiredPieces} piezas iguales para los ${spec.refugePlural}. Usa "Restaurar Viga" para intentar otro corte.`;
    } else if (spec.expectedRemainder > 0) {
      feedbackText = `Tus piezas miden ${sizesTxt}. Para 4 cabañas necesitamos 4 piezas del mismo tamaño y una pieza más corta si sobra madera. ¡Restaura la viga y vuelve a medir!`;
    } else {
      feedbackText = `¡Mira las piezas cortadas: ${sizesTxt}! No todas son iguales para los ${spec.requiredPieces} ${spec.refugePlural}. Usa "Restaurar Viga" y mide de nuevo con la regla.`;
    }
  }

  const nextWrong = evalRes.validForRefuges ? round.wrongAttempts : round.wrongAttempts + 1;

  return {
    ...state,
    rounds: {
      ...state.rounds,
      [id]: {
        ...round,
        phase: 'cut_done',
        hasCut: true,
        pieces,
        sawAnimationSeq: round.sawAnimationSeq + 1,
        wrongAttempts: nextWrong,
        unequalPieceIndices: evalRes.unequalPieceIndices,
        highlightUnequalBeam: !evalRes.validForRefuges,
        highlightRulerComparison: !evalRes.validForRefuges && nextWrong >= 2,
      },
    },
    sawSwings: state.sawSwings + 1,
    sawIndicator,
    feedbackSpeaker: 'simba',
    feedbackExpression: expression,
    feedbackText,
    lastEvent: 'saw_cut',
  };
}

export function restoreOakBeam(state: OakState, roundId: OakRoundId = state.activeRoundId): OakState {
  const spec = getOakStation(roundId);
  const round = state.rounds[roundId];
  if (round.completed) return state;

  const clearingCurrentCarry =
    state.carryingKind === 'refuge' && state.activeRoundId === roundId;

  return {
    ...state,
    activeRoundId: roundId,
    rounds: {
      ...state.rounds,
      [roundId]: {
        ...round,
        phase: 'measure',
        hasCut: false,
        pieces: [],
        installedSlots: Array(spec.requiredPieces).fill(null),
        unequalPieceIndices: [],
        highlightUnequalBeam: false,
      },
    },
    carryingUnits: clearingCurrentCarry ? null : state.carryingUnits,
    carryingCount: clearingCurrentCarry ? 0 : state.carryingCount,
    carryingKind: clearingCurrentCarry ? null : state.carryingKind,
    sawIndicator: 'neutral',
    feedbackSpeaker: 'simba',
    feedbackExpression: 'alegre',
    feedbackText: `¡Viga de ${spec.beamLength} unidades restaurada! Mueve o toca las marcas en la regla y corta de nuevo cuando estés listo.`,
    lastEvent: 'restore_beam',
  };
}

export function pickupOakWorkbenchPieces(
  state: OakState,
  roundId: OakRoundId = state.activeRoundId,
): OakState {
  const spec = getOakStation(roundId);
  const round = state.rounds[roundId];
  if (round.completed || !round.hasCut) return state;

  // Remainder pickup on Floor 4 after all 4 cabins are repaired
  if (round.phase === 'remainder_pickup') {
    const leftoverIdx = round.pieces.findIndex((p) => p.status === 'workbench');
    if (leftoverIdx < 0) return state;
    const leftover = round.pieces[leftoverIdx];
    const nextPieces = round.pieces.map((p, i) =>
      i === leftoverIdx ? { ...p, status: 'carrying' as const } : p,
    );
    return {
      ...state,
      activeRoundId: roundId,
      rounds: {
        ...state.rounds,
        [roundId]: {
          ...round,
          phase: 'remainder_pantry',
          pieces: nextPieces,
        },
      },
      carryingUnits: leftover.length,
      carryingCount: 1,
      carryingKind: 'remainder',
      sawIndicator: 'green',
      feedbackSpeaker: 'max',
      feedbackExpression: 'feliz',
      feedbackText: `¡Ya llevo la madera sobrante de ${leftover.length} unidades! Vamos a la Despensa Comunitaria de Emergencia [E] para guardarla.`,
      feedbackAudioUrl: leftover.length === 2 ? L5_AUDIO.remainderPickupMax : undefined,
      lastEvent: 'pickup_piece',
    };
  }

  // Already carrying refuge pieces for this round
  if (state.carryingKind === 'refuge' && state.carryingCount > 0 && state.activeRoundId === roundId) {
    return state;
  }

  const evalRes = evaluateCutSegments(
    spec,
    round.pieces.map((p) => p.length),
  );

  if (evalRes.validForRefuges) {
    // Pick up all needed equal pieces of expectedPieceLength, leaving any remainder piece on the workbench!
    const remainingSlots = round.installedSlots.filter((s) => s === null).length;
    let grabbed = 0;
    const nextPieces = round.pieces.map((p) => {
      if (p.status === 'workbench' && p.length === spec.expectedPieceLength && grabbed < remainingSlots) {
        grabbed += 1;
        return { ...p, status: 'carrying' as const };
      }
      return p;
    });

    if (grabbed === 0) return state;

    return {
      ...state,
      activeRoundId: roundId,
      rounds: {
        ...state.rounds,
        [roundId]: {
          ...round,
          phase: 'carrying',
          pieces: nextPieces,
        },
      },
      carryingUnits: spec.expectedPieceLength,
      carryingCount: grabbed,
      carryingKind: 'refuge',
      sawIndicator: 'green',
      feedbackSpeaker: 'max',
      feedbackExpression: 'feliz',
      feedbackText: `¡Llevo ${grabbed} piezas iguales de ${spec.expectedPieceLength} unidades! Caminemos hacia los ${spec.refugePlural} dañados y pulsemos [E] para reconstruirlos.`,
      lastEvent: 'pickup_piece',
    };
  }

  // Unequal / wrong cut: Max picks up 1 piece from the workbench to test at the refuges and discover why it doesn't fit
  const firstIdx = round.pieces.findIndex((p) => p.status === 'workbench');
  if (firstIdx < 0) return state;
  const firstPiece = round.pieces[firstIdx];
  const nextPieces = round.pieces.map((p, i) =>
    i === firstIdx ? { ...p, status: 'carrying' as const } : p,
  );

  return {
    ...state,
    activeRoundId: roundId,
    rounds: {
      ...state.rounds,
      [roundId]: {
        ...round,
        phase: 'carrying',
        pieces: nextPieces,
      },
    },
    carryingUnits: firstPiece.length,
    carryingCount: 1,
    carryingKind: 'refuge',
    sawIndicator: 'amber',
    feedbackSpeaker: 'simba',
    feedbackExpression: 'explicando',
    feedbackText: `Llevas una pieza de ${firstPiece.length} unidades. Pruébala en los ${spec.refugePlural} o vuelve a la mesa para restaurar la viga.`,
    lastEvent: 'pickup_piece',
  };
}

export function installOakPieceOnRefuge(
  state: OakState,
  roundId: OakRoundId = state.activeRoundId,
): OakState {
  const spec = getOakStation(roundId);
  const round = state.rounds[roundId];
  if (round.completed) return state;

  if (state.carryingKind !== 'refuge' || state.carryingUnits === null || state.carryingCount <= 0) {
    if (round.hasCut && round.pieces.some((p) => p.status === 'workbench')) {
      return {
        ...state,
        sawIndicator: 'amber',
        feedbackSpeaker: 'simba',
        feedbackExpression: 'explicando',
        feedbackText: `Primero recoge las piezas cortadas en la mesa de carpintería [E] para traerlas aquí.`,
        lastEvent: 'mismatch',
      };
    }
    return {
      ...state,
      sawIndicator: 'amber',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'explicando',
      feedbackText: `Primero ve a la mesa de carpintería [E] y corta la viga con tu Sierra Mágica.`,
      lastEvent: 'mismatch',
    };
  }

  const evalRes = evaluateCutSegments(
    spec,
    round.pieces.map((p) => p.length),
  );

  // If the cut wasn't equal/valid, physically show why it doesn't fit and return test piece to workbench
  if (!evalRes.validForRefuges || state.carryingUnits !== spec.expectedPieceLength) {
    const returnedPieces = round.pieces.map((p) =>
      p.status === 'carrying' ? { ...p, status: 'workbench' as const } : p,
    );
    const nextWrong = round.wrongAttempts + 1;
    const sizesTxt = round.pieces.map((p) => formatUnits(p.length)).join(', ');
    return {
      ...state,
      activeRoundId: roundId,
      rounds: {
        ...state.rounds,
        [roundId]: {
          ...round,
          phase: 'cut_done',
          pieces: returnedPieces,
          wrongAttempts: nextWrong,
          highlightUnequalBeam: true,
          highlightRulerComparison: nextWrong >= 2,
        },
      },
      carryingUnits: null,
      carryingCount: 0,
      carryingKind: null,
      sawIndicator: 'amber',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'explicando',
      feedbackText: `¡Fíjate! Esa pieza de ${formatUnits(state.carryingUnits)} no encaja igual en los ${spec.requiredPieces} ${spec.refugePlural}. Cortaste: ${sizesTxt}. Vuelve a la mesa [E] y pulsa "Restaurar Viga" para medir en partes iguales.`,
      lastEvent: 'mismatch',
    };
  }

  // Install 1 equal piece into the next empty refuge slot
  const nextSlotIdx = round.installedSlots.findIndex((s) => s === null);
  if (nextSlotIdx < 0) return state;

  const nextInstalled = [...round.installedSlots];
  nextInstalled[nextSlotIdx] = spec.expectedPieceLength;

  let installedMarked = false;
  const nextPieces = round.pieces.map((p) => {
    if (!installedMarked && p.status === 'carrying' && p.length === spec.expectedPieceLength) {
      installedMarked = true;
      return { ...p, status: 'installed' as const };
    }
    return p;
  });

  const nextCarryCount = Math.max(0, state.carryingCount - 1);
  const allSlotsFilled = nextInstalled.every((s) => s !== null);

  if (!allSlotsFilled) {
    const filledCount = nextInstalled.filter((s) => s !== null).length;
    return {
      ...state,
      activeRoundId: roundId,
      rounds: {
        ...state.rounds,
        [roundId]: {
          ...round,
          phase: 'carrying',
          pieces: nextPieces,
          installedSlots: nextInstalled,
        },
      },
      carryingUnits: nextCarryCount > 0 ? spec.expectedPieceLength : null,
      carryingCount: nextCarryCount,
      carryingKind: nextCarryCount > 0 ? 'refuge' : null,
      sawIndicator: 'green',
      feedbackSpeaker: 'max',
      feedbackExpression: 'feliz',
      feedbackText: `¡${spec.refugeLabel} ${filledCount} de ${spec.requiredPieces} reparado con ${formatUnits(spec.expectedPieceLength)}! Pulsa [E] para colocar la siguiente pieza.`,
      lastEvent: 'install_piece',
    };
  }

  // All refuge slots repaired!
  if (spec.expectedRemainder > 0) {
    // Round 4: leftover 2-unit piece remains on the workbench -> trigger Simba Discovery!
    return {
      ...state,
      activeRoundId: roundId,
      rounds: {
        ...state.rounds,
        [roundId]: {
          ...round,
          phase: 'remainder_pickup',
          pieces: nextPieces,
          installedSlots: nextInstalled,
          discoveryTriggered: true,
        },
      },
      carryingUnits: null,
      carryingCount: 0,
      carryingKind: null,
      sawIndicator: 'green',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'explicando',
      feedbackText:
        '¡Las 4 cabañas quedaron reparadas con piezas de 3 unidades! Pero mira la mesa: sobró 1 pieza de 2 unidades. Recógela [E] y guárdala en la Despensa Comunitaria de Emergencia.',
      lastEvent: 'discovery_remainder',
    };
  }

  // Rounds 1, 2, 3 complete! Unlock next floor & elevator
  const nextRounds = {
    ...state.rounds,
    [roundId]: {
      ...round,
      phase: 'completed' as const,
      pieces: nextPieces,
      installedSlots: nextInstalled,
      completed: true,
      highlightUnequalBeam: false,
      highlightRulerComparison: false,
    },
  };
  if (roundId < 4) {
    const nextId = (roundId + 1) as OakRoundId;
    nextRounds[nextId] = {
      ...nextRounds[nextId],
      unlocked: true,
    };
  }

  return {
    ...state,
    activeRoundId: roundId,
    rounds: nextRounds,
    carryingUnits: null,
    carryingCount: 0,
    carryingKind: null,
    sawIndicator: 'green',
    feedbackSpeaker: 'simba',
    feedbackExpression: 'emocionado',
    feedbackText: `¡Refugios de los ${spec.animalPlural} reconstruidos! ${spec.beamLength} ÷ ${spec.requiredPieces} = ${spec.expectedPieceLength}. ¡El montacargas hacia la Planta ${roundId + 1} ya tiene energía!`,
    lastEvent: 'round_done',
  };
}

export function interactWithPantryChest(state: OakState): OakState {
  const round4 = state.rounds[4];
  if (round4.completed) {
    return {
      ...state,
      sawIndicator: 'green',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'alegre',
      feedbackText:
        'La pieza sobrante de 2 unidades ya brilla a salvo dentro de la Despensa Comunitaria. ¡Baja a la Planta 1 para activar el Mecanismo del Roble!',
      lastEvent: 'none',
    };
  }

  if (state.carryingKind === 'remainder' && state.carryingUnits === 2 && round4.phase === 'remainder_pantry') {
    const nextPieces = round4.pieces.map((p) =>
      p.status === 'carrying' ? { ...p, status: 'pantry' as const } : p,
    );
    const nextRounds: Record<OakRoundId, OakRoundState> = {
      ...state.rounds,
      4: {
        ...round4,
        phase: 'completed',
        completed: true,
        pieces: nextPieces,
        pantryStoredUnits: 2,
        pantryDoorOpen: false,
        highlightUnequalBeam: false,
        highlightRulerComparison: false,
      },
    };
    const allCompleted = ([1, 2, 3, 4] as OakRoundId[]).every((id) => nextRounds[id].completed);
    return {
      ...state,
      activeRoundId: 4,
      rounds: nextRounds,
      carryingUnits: null,
      carryingCount: 0,
      carryingKind: null,
      allCompleted,
      sawIndicator: 'green',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'emocionado',
      feedbackText:
        '¡Despensa abierta y madera sobrante guardada! 14 ÷ 4 = 3 unidades por cabaña y sobran 2 unidades. ¡Todas las plantas del Gran Roble están reconstruidas!',
      lastEvent: allCompleted ? 'all_done' : 'pantry_store',
    };
  }

  if (round4.phase === 'remainder_pickup') {
    return {
      ...state,
      sawIndicator: 'amber',
      feedbackSpeaker: 'simba',
      feedbackExpression: 'explicando',
      feedbackText:
        'Primero vuelve a la mesa de carpintería [E] para recoger la pieza sobrante de 2 unidades y traerla a esta Despensa.',
      lastEvent: 'pantry_open',
    };
  }

  return {
    ...state,
    sawIndicator: 'neutral',
    feedbackSpeaker: 'simba',
    feedbackExpression: 'explicando',
    feedbackText:
      'Esta es la Despensa Comunitaria de Emergencia. Aquí guardaremos la madera que sobre cuando ya hayamos repartido partes iguales a las 4 cabañas.',
    lastEvent: 'pantry_open',
  };
}

export function triggerOakHint(state: OakState): OakState {
  const id = state.activeRoundId;
  const spec = getOakStation(id);
  const round = state.rounds[id];
  if (round.completed) return state;

  const nextHint = Math.min(3, round.hintStep + 1) as 1 | 2 | 3;
  let hintText = '';

  if (nextHint === 1) {
    hintText =
      spec.expectedRemainder > 0
        ? `Pista 1: La viga mide ${spec.beamLength} unidades para ${spec.requiredPieces} cabañas. Busca cortes de igual tamaño en la regla; si queda una pieza más corta al final, esa será la madera sobrante para la Despensa.`
        : `Pista 1: La viga mide ${spec.beamLength} unidades y necesitamos ${spec.requiredPieces} piezas exactamente iguales para los ${spec.refugePlural}. Cuenta paso a paso en la regla dónde hacer los cortes.`;
  } else if (nextHint === 2) {
    hintText =
      spec.expectedRemainder > 0
        ? `Pista 2: Si cortas saltos iguales desde 0 en la regla para 4 cabañas (por ejemplo probando de 3 en 3 o de 4 en 4), compara cuántas piezas iguales salen y cuánto queda al llegar a 14.`
        : `Pista 2: Compara las piezas bajo la regla: todas las ${spec.requiredPieces} piezas deben medir el mismo número de unidades para sumar ${spec.beamLength} sin que falte ni sobre nada.`;
  } else {
    hintText =
      spec.expectedRemainder > 0
        ? `Pista 3: Mira los puntitos guía en la regla para imaginar ${spec.requiredPieces} saltos iguales sin pasarte de ${spec.beamLength}. Marca los cortes tú mismo y usa la Sierra Mágica.`
        : `Pista 3: Activa la guía visual en la regla para observar ${spec.requiredPieces} tramos iguales a lo largo de ${spec.beamLength} unidades. ¡Coloca tus marcas y corta con la Sierra Mágica!`;
  }

  return {
    ...state,
    rounds: {
      ...state.rounds,
      [id]: {
        ...round,
        hintStep: nextHint,
        highlightUnequalBeam: round.hasCut && round.unequalPieceIndices.length > 0,
        highlightRulerComparison: nextHint >= 2,
        showEqualSpacingGuide: nextHint >= 3,
      },
    },
    feedbackSpeaker: 'simba',
    feedbackExpression: 'explicando',
    feedbackText: hintText,
    lastEvent: 'hint',
  };
}

export function isInsideElevatorXZ(
  x: number,
  z: number,
  spec: OakElevatorSpec,
  margin = 0,
): boolean {
  return (
    x >= spec.minX - margin &&
    x <= spec.maxX + margin &&
    z >= spec.minZ - margin &&
    z <= spec.maxZ + margin
  );
}

export function getOakElevatorY(spec: OakElevatorSpec, st: OakElevatorState): number {
  return spec.bottomY + (spec.topY - spec.bottomY) * st.progress;
}

export function activateOakElevator(
  elevators: Record<OakElevatorId, OakElevatorState>,
  elevId: OakElevatorId,
  playerY: number,
  playerX?: number,
  playerZ?: number,
): {
  elevators: Record<OakElevatorId, OakElevatorState>;
  action: 'locked' | 'summoned' | 'riding';
  boardToPos?: { x: number; y: number; z: number };
} {
  const st = elevators[elevId];
  const spec = OAK_ELEVATORS.find((e) => e.id === elevId)!;
  if (!st.unlocked) {
    return { elevators, action: 'locked' };
  }

  const atBottomFloor = playerY < (spec.bottomY + spec.topY) * 0.5;
  const nearBottom = st.progress < 0.15;
  const nearTop = st.progress > 0.85;

  if (atBottomFloor && !nearBottom) {
    return {
      elevators: {
        ...elevators,
        [elevId]: { ...st, target: 'bottom', moving: true },
      },
      action: 'summoned',
    };
  }
  if (!atBottomFloor && !nearTop) {
    return {
      elevators: {
        ...elevators,
        [elevId]: { ...st, target: 'top', moving: true },
      },
      action: 'summoned',
    };
  }

  const nextTarget = st.progress < 0.5 ? 'top' : 'bottom';
  const needsBoard =
    playerX !== undefined &&
    playerZ !== undefined &&
    !isInsideElevatorXZ(playerX, playerZ, spec, -0.05);
  const boardToPos = needsBoard
    ? {
        x: (spec.minX + spec.maxX) * 0.5,
        y: getOakElevatorY(spec, st),
        z: (spec.minZ + spec.maxZ) * 0.5,
      }
    : undefined;

  return {
    elevators: {
      ...elevators,
      [elevId]: { ...st, target: nextTarget, moving: true },
    },
    action: 'riding',
    boardToPos,
  };
}

export function stepOakElevators(
  elevators: Record<OakElevatorId, OakElevatorState>,
  dt: number,
  playerPos?: { x: number; y: number; z: number },
): {
  elevators: Record<OakElevatorId, OakElevatorState>;
  riderDeltaY: number;
} {
  let changed = false;
  let riderDeltaY = 0;
  const next = { ...elevators };

  for (const spec of OAK_ELEVATORS) {
    const st = elevators[spec.id];
    if (!st.moving) continue;

    const goal = st.target === 'top' ? 1 : 0;
    const prevY = getOakElevatorY(spec, st);
    const speed = 0.58;
    const dir = goal > st.progress ? 1 : -1;
    let nextProg = st.progress + dir * speed * dt;
    let stillMoving = true;
    if ((dir > 0 && nextProg >= goal) || (dir < 0 && nextProg <= goal)) {
      nextProg = goal;
      stillMoving = false;
    }

    const updated = { ...st, progress: nextProg, moving: stillMoving };
    next[spec.id] = updated;
    changed = true;

    if (
      playerPos &&
      isInsideElevatorXZ(playerPos.x, playerPos.z, spec, 0.38) &&
      Math.abs(playerPos.y - prevY) <= 1.1
    ) {
      riderDeltaY = getOakElevatorY(spec, updated) - prevY;
    }
  }

  return { elevators: changed ? next : elevators, riderDeltaY };
}

function isInsideOpeningHole(floor: 2 | 3 | 4, x: number, z: number): boolean {
  return getOakFloorHoles(floor).some(
    (h) => x >= h.minX && x <= h.maxX && z >= h.minZ && z <= h.maxZ,
  );
}

export function getOakFloorY(
  x: number,
  z: number,
  currentY: number,
  elevators: Record<OakElevatorId, OakElevatorState>,
  oakState: OakState,
): number {
  let supportY = 0;

  // Helical central staircase once grown in victory sequence
  if (oakState.staircaseGrown) {
    const steps = getHelicalStairSteps();
    for (const step of steps) {
      const dx = x - step.x;
      const dz = z - step.z;
      const cosA = Math.cos(step.angle);
      const sinA = Math.sin(step.angle);
      const localR = dx * cosA + dz * sinA;
      const localT = -dx * sinA + dz * cosA;
      if (
        Math.abs(localR) <= step.width * 0.5 + 0.25 &&
        Math.abs(localT) <= step.depth * 0.5 + 0.28 &&
        currentY >= step.topY - 0.58
      ) {
        supportY = Math.max(supportY, step.topY);
      }
    }
    const lastStep = steps[steps.length - 1];
    if (
      lastStep &&
      Math.hypot(x - lastStep.x, z - lastStep.z) <= 1.25 &&
      currentY >= lastStep.topY - 0.65
    ) {
      supportY = Math.max(supportY, lastStep.topY);
    }
  }

  // Moving Montacargas cages
  for (const spec of OAK_ELEVATORS) {
    if (isInsideElevatorXZ(x, z, spec, 0.28)) {
      const cageY = getOakElevatorY(spec, elevators[spec.id]);
      if (currentY >= cageY - 0.65) {
        supportY = Math.max(supportY, cageY);
      }
    }
  }

  // Unlocked wooden stairs/ramps between floors
  for (const ramp of OAK_RAMPS) {
    if (ramp.requiresRoundDone && !oakState.rounds[ramp.requiresRoundDone].completed) continue;
    if (x >= ramp.minX - 0.2 && x <= ramp.maxX + 0.2 && z >= ramp.minZ - 0.2 && z <= ramp.maxZ + 0.2) {
      const axisPos = ramp.axis === 'x' ? x : z;
      const t = Math.max(
        0,
        Math.min(1, (axisPos - ramp.axisStart) / (ramp.axisEnd - ramp.axisStart)),
      );
      const ry = ramp.yStart + (ramp.yEnd - ramp.yStart) * t;
      if (currentY >= ry - 0.85) {
        supportY = Math.max(supportY, ry);
      }
    }
  }

  // Balcony floors 2 (y=3.2), 3 (y=6.4), 4 (y=9.6) outside atrium shaft & shaft/stair openings
  const r = Math.hypot(x, z);
  if (r >= L5_ATRIUM_INNER_RADIUS - 0.25) {
    const floorDefs: Array<{ floor: 2 | 3 | 4; fy: number }> = [
      { floor: 2, fy: 3.2 },
      { floor: 3, fy: 6.4 },
      { floor: 4, fy: 9.6 },
    ];
    for (const { floor, fy } of floorDefs) {
      if (currentY >= fy - 0.55 && !isInsideOpeningHole(floor, x, z)) {
        supportY = Math.max(supportY, fy);
      }
    }
  }

  // Allow landing on top of low jumpable obstacles (workbenches, refuges, prop piles)
  for (const box of OAK_SOLID_BOXES) {
    if (!box.jumpable) continue;
    if (x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ && currentY >= box.topY - 0.14) {
      supportY = Math.max(supportY, box.topY);
    }
  }
  for (const ob of OAK_SOLID_OBSTACLES) {
    if (!ob.jumpable) continue;
    if (Math.hypot(x - ob.x, z - ob.z) <= ob.radius + 0.12 && currentY >= ob.topY - 0.14) {
      supportY = Math.max(supportY, ob.topY);
    }
  }

  return supportY;
}

export function resolveOakCollisions(
  x: number,
  z: number,
  playerY: number,
  elevators: Record<OakElevatorId, OakElevatorState>,
  oakState: OakState,
  radius = 0.44,
): { x: number; z: number } {
  let rx = x;
  let rz = z;

  const distFromCenter = Math.hypot(rx, rz);
  const maxR = L5_OAK_RADIUS - radius;
  if (distFromCenter > maxR && distFromCenter > 0.0001) {
    rx = (rx / distFromCenter) * maxR;
    rz = (rz / distFromCenter) * maxR;
  }

  const onBridgeRamp = OAK_RAMPS.some(
    (ramp) =>
      (!ramp.requiresRoundDone || oakState.rounds[ramp.requiresRoundDone].completed) &&
      rx >= ramp.minX - 0.22 &&
      rx <= ramp.maxX + 0.22 &&
      rz >= ramp.minZ - 0.22 &&
      rz <= ramp.maxZ + 0.22,
  );
  const activeMovingElev = OAK_ELEVATORS.find(
    (spec) =>
      elevators[spec.id].moving &&
      isInsideElevatorXZ(rx, rz, spec, 0.38) &&
      Math.abs(playerY - getOakElevatorY(spec, elevators[spec.id])) < 1.1,
  );
  if (activeMovingElev) {
    rx = Math.max(activeMovingElev.minX + 0.32, Math.min(activeMovingElev.maxX - 0.32, rx));
    rz = Math.max(activeMovingElev.minZ + 0.32, Math.min(activeMovingElev.maxZ - 0.32, rz));
  }

  const onElevatorDeck = OAK_ELEVATORS.some(
    (spec) =>
      isInsideElevatorXZ(rx, rz, spec, 0.35) &&
      Math.abs(playerY - getOakElevatorY(spec, elevators[spec.id])) < 1.05,
  );
  const distFromTrunk = Math.hypot(rx, rz + 0.4);
  const onHelicalStair = oakState.staircaseGrown && distFromTrunk >= 1.9 && distFromTrunk <= 3.75;

  // Guard atrium railing on upper floors (2, 3, 4) so Max cannot fall through center shaft
  if (playerY >= 2.55 && !onBridgeRamp && !onElevatorDeck && !onHelicalStair) {
    const minAtriumR = L5_ATRIUM_INNER_RADIUS + radius;
    const cr = Math.hypot(rx, rz);
    if (cr < minAtriumR && cr > 0.0001) {
      rx = (rx / cr) * minAtriumR;
      rz = (rz / cr) * minAtriumR;
    }
  }

  // Guard open elevator shafts on upper floors when the cage is on the other floor
  const floorNum = getOakFloorFromY(playerY);
  if (floorNum >= 2 && !onElevatorDeck) {
    const holes = getOakFloorHoles(floorNum as 2 | 3 | 4);
    for (const h of holes) {
      if (h.kind === 'elevator') {
        const cageHere =
          Math.abs(playerY - getOakElevatorY(OAK_ELEVATORS.find((e) => e.id === h.id)!, elevators[h.id as OakElevatorId])) <
          0.75;
        if (cageHere) continue;
      } else if (h.kind === 'ramp') {
        const ramp = OAK_RAMPS.find((r) => r.id === h.id);
        if (ramp && (!ramp.requiresRoundDone || oakState.rounds[ramp.requiresRoundDone].completed)) {
          continue;
        }
      }
      // Push outside unfilled floor hole so Max never steps into empty air
      if (
        rx >= h.minX - radius &&
        rx <= h.maxX + radius &&
        rz >= h.minZ - radius &&
        rz <= h.maxZ + radius
      ) {
        const dLeft = Math.abs(rx - (h.minX - radius));
        const dRight = Math.abs(h.maxX + radius - rx);
        const dTop = Math.abs(rz - (h.minZ - radius));
        const dBottom = Math.abs(h.maxZ + radius - rz);
        const m = Math.min(dLeft, dRight, dTop, dBottom);
        if (m === dLeft) rx = h.minX - radius;
        else if (m === dRight) rx = h.maxX + radius;
        else if (m === dTop) rz = h.minZ - radius;
        else rz = h.maxZ + radius;
      }
    }
  }

  // Solid axis-aligned box colliders (workbenches + pantry pavilion)
  for (const box of OAK_SOLID_BOXES) {
    if (playerY + 0.05 < box.minY || playerY >= box.topY - 0.08) continue;
    const closestX = Math.max(box.minX, Math.min(box.maxX, rx));
    const closestZ = Math.max(box.minZ, Math.min(box.maxZ, rz));
    const dx = rx - closestX;
    const dz = rz - closestZ;
    const dist = Math.hypot(dx, dz);
    if (dist < radius) {
      if (dist > 0.0001) {
        rx = closestX + (dx / dist) * radius;
        rz = closestZ + (dz / dist) * radius;
      } else {
        const dL = Math.abs(rx - (box.minX - radius));
        const dR = Math.abs(box.maxX + radius - rx);
        const dT = Math.abs(rz - (box.minZ - radius));
        const dB = Math.abs(box.maxZ + radius - rz);
        const minEdge = Math.min(dL, dR, dT, dB);
        if (minEdge === dL) rx = box.minX - radius;
        else if (minEdge === dR) rx = box.maxX + radius;
        else if (minEdge === dT) rz = box.minZ - radius;
        else rz = box.maxZ + radius;
      }
    }
  }

  // Solid cylindrical obstacles (central tree trunk, mechanism, refuges, animals, prop stacks, elevator posts)
  for (const ob of OAK_SOLID_OBSTACLES) {
    if (playerY + 0.05 < ob.minY || playerY >= ob.topY - 0.08) continue;
    const dx = rx - ob.x;
    const dz = rz - ob.z;
    const dist = Math.hypot(dx, dz);
    const minD = ob.radius + radius;
    if (dist < minD) {
      if (dist > 0.0001) {
        rx = ob.x + (dx / dist) * minD;
        rz = ob.z + (dz / dist) * minD;
      } else {
        rz = ob.z + minD;
      }
    }
  }

  return { x: rx, z: rz };
}

export function getOakFloorFromY(y: number): 1 | 2 | 3 | 4 {
  if (y >= 8.2) return 4;
  if (y >= 5.0) return 3;
  if (y >= 1.8) return 2;
  return 1;
}

export function getOakCelebrationDialogue(roundId: OakRoundId): DialogueLine[] {
  const spec = getOakStation(roundId);
  if (roundId === 1) {
    return [
      {
        id: 'oak-r1-done-1',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'emocionado',
        text: '¡Perfecto, Max! 12 ÷ 3 = 4 unidades. Las tres casitas de las ardillas quedaron reconstruidas. ¡El montacargas a la Planta 2 ya está activo!',
      },
      {
        id: 'oak-r1-done-2',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'feliz',
        text: '¡Guau, las ardillas están saltando de alegría! ¡Subamos a la Planta 2 para ayudar a los zorros!',
        audioUrl: L5_AUDIO.oakR1Done2,
      },
    ];
  }
  if (roundId === 2) {
    return [
      {
        id: 'oak-r2-done-1',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'emocionado',
        text: '¡Bravo! 20 ÷ 4 = 5 unidades en cada corte. Los cuatro refugios de los zorros brillan otra vez y el montacargas a la Planta 3 ya tiene energía.',
      },
      {
        id: 'oak-r2-done-2',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'feliz',
        text: '¡La Sierra Mágica cortó con precisión! ¡Vamos a la Planta 3 con los búhos!',
        audioUrl: L5_AUDIO.oakR2Done2,
      },
    ];
  }
  if (roundId === 3) {
    return [
      {
        id: 'oak-r3-done-1',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'emocionado',
        text: '¡Asombroso! 24 ÷ 6 = 4 unidades para cada uno de los seis nidos de los búhos. ¡Sube por el montacargas a la Planta 4 con los castores!',
      },
      {
        id: 'oak-r3-done-2',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'feliz',
        text: '¡Ya casi terminamos todo el Gran Roble! ¡Allá vamos, castores!',
        audioUrl: L5_AUDIO.oakR3Done2,
      },
    ];
  }
  return [
    {
      id: 'oak-r4-done-1',
      speaker: 'simba',
      speakerName: 'Simba',
      expression: 'emocionado',
      text: `¡Has cumplido todas las misiones, Max! En la ${spec.familyName}: 14 ÷ 4 = 3 unidades por cabaña y las 2 unidades sobrantes están seguras en la Despensa. ¡Lleva esta insignia al Árbol Milenario!`,
    },
    {
      id: 'oak-r4-done-2',
      speaker: 'max',
      speakerName: 'Max',
      expression: 'feliz',
      text: '¡Qué gran lección de carpintería y división! Voy a bajar a la Planta 1, frente al tronco gigante, para colocar la insignia en la Puerta del Árbol Milenario.',
      audioUrl: L5_AUDIO.oakR4Done2,
    },
  ];
}

export function advanceSimbaOakTarget(
  oakState: OakState,
  playerPos: { x: number; y: number; z: number },
): { x: number; y: number; z: number } {
  if (oakState.allCompleted) {
    return { x: L5_MECHANISM_POS.x + 1.85, y: 0, z: L5_MECHANISM_POS.z + 0.95 };
  }
  const activeStation = OAK_STATIONS.find((s) => !oakState.rounds[s.id].completed) || OAK_STATIONS[0];
  const playerFloor = getOakFloorFromY(playerPos.y);
  if (playerFloor === activeStation.floor) {
    const activeRound = oakState.rounds[activeStation.id];
    if (
      activeStation.id === 4 &&
      (activeRound.phase === 'remainder_pickup' || activeRound.phase === 'remainder_pantry')
    ) {
      return {
        x: L5_PANTRY_POS.x - 1.45,
        y: activeStation.y,
        z: L5_PANTRY_POS.z + 1.05,
      };
    }
    if (activeStation.id === 1) {
      return { x: -4.2, y: 0, z: -6.6 };
    }
    if (activeStation.id === 2) {
      return { x: 3.9, y: 3.2, z: -7.6 };
    }
    if (activeStation.id === 3) {
      return { x: -3.8, y: 6.4, z: -6.8 };
    }
    return { x: 3.5, y: 9.6, z: 6.0 };
  }
  const elev = OAK_ELEVATORS.find((e) => e.fromFloor === playerFloor);
  if (elev) {
    return {
      x: (elev.minX + elev.maxX) * 0.5 + (elev.minX < 0 ? 1.95 : -1.95),
      y: (playerFloor - 1) * L5_FLOOR_HEIGHT,
      z: (elev.minZ + elev.maxZ) * 0.5,
    };
  }
  return { x: L5_SIMBA_INITIAL_POS.x, y: 0, z: L5_SIMBA_INITIAL_POS.z };
}

export function evaluateSimbaContextEvent(
  eventType: SimbaContextEventType,
): { text: string } {
  switch (eventType) {
    case 'arrival_floor2':
      return {
        text: '¡Llegamos a la Planta 2! Los 4 zorros tienen una viga de 20 unidades. Acércate a la mesa [E] para medir y cortar.',
      };
    case 'arrival_floor3':
      return {
        text: '¡Bienvenidos a la Planta 3! Los 6 búhos necesitan 6 piezas iguales de su viga de 24 unidades. ¡Usa tu regla y la Sierra Mágica!',
      };
    case 'arrival_floor4':
      return {
        text: '¡Esta es la Planta 4 de los Castores! Tenemos una viga de 14 unidades para 4 cabañas. ¡Descubramos juntos si sobra madera para la Despensa Comunitaria!',
      };
    case 'elevator_unlocked':
      return {
        text: '¡El montacargas ya tiene energía! Súbete a la plataforma y pulsa [E] para viajar a la siguiente planta.',
      };
    case 'remainder_discovery':
      return {
        text: '¡Mira la mesa, Max! Quedó una pieza sobrante de 2 unidades. Recógela [E] y guárdala en la Despensa Comunitaria de Emergencia.',
      };
    case 'all_repaired':
      return {
        text: '¡Has cumplido todas las misiones! Baja a la Planta 1, ve frente al tronco gigante y coloca la insignia en la Puerta del Árbol Milenario [E].',
      };
    case 'near_mechanism':
      return {
        text: 'Pulsa [E] en la Puerta del Árbol Milenario para colocar tu insignia Guardián del Reparto y abrir la escalera hacia la copa.',
      };
  }
}

export function buildSimbaChatDialogue(
  oakState: OakState,
  currentFloor?: 1 | 2 | 3 | 4,
): DialogueLine[] {
  if (oakState.allCompleted) {
    return [
      {
        id: 'simba-chat-done-q',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'pista',
        text: 'Simba, ya completamos todas las plantas y la Despensa. ¿En qué lugar debo colocar la insignia?',
        audioUrl: L5_AUDIO.chatDoneQ,
      },
      {
        id: 'simba-chat-done-a',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'emocionado',
        text: '¡Has cumplido todas las misiones, Max! Baja a la Planta 1, ve al centro frente al tronco gigante donde brilla la gran Puerta del Árbol Milenario y pulsa [E] para colocar allí tu insignia.',
      },
    ];
  }
  const next = OAK_STATIONS.find((s) => !oakState.rounds[s.id].completed) || OAK_STATIONS[0];
  const rState = oakState.rounds[next.id];
  if (rState.phase === 'remainder_pickup') {
    return [
      {
        id: 'simba-chat-rem-pickup-q',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'sorpresa',
        text: 'Simba, tengo una duda: ¿qué hacemos con la pieza de 2 unidades que quedó sobre la mesa?',
        audioUrl: L5_AUDIO.chatRemPickupQ,
      },
      {
        id: 'simba-chat-rem-pickup-a',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'explicando',
        text: 'Es el residuo o sobrante al repartir 14 entre 4 en partes iguales. Recógela de la mesa [E] y guárdala en la Despensa Comunitaria aquí en la Planta 4.',
      },
    ];
  }
  if (rState.phase === 'remainder_pantry') {
    return [
      {
        id: 'simba-chat-rem-pantry-q',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'pista',
        text: 'Simba, ya tengo las 2 unidades sobrantes, ¿dónde está la Despensa Comunitaria?',
        audioUrl: L5_AUDIO.chatRemPantryQ,
      },
      {
        id: 'simba-chat-rem-pantry-a',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'emocionado',
        text: 'Mira la luz verde y el letrero DESPENSA COMUNITARIA en la Planta 4 (este de los castores). Acércate al cofre y pulsa [E] para guardarla.',
      },
    ];
  }
  if (oakState.carryingKind === 'refuge' && oakState.carryingCount > 0) {
    return [
      {
        id: 'simba-chat-carry-q',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'pista',
        text: 'Simba, ya llevo las piezas cortadas, ¿qué sigue ahora?',
        audioUrl: L5_AUDIO.chatCarryQ,
      },
      {
        id: 'simba-chat-carry-a',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'alegre',
        text: `Camina hasta los ${next.refugePlural} de los ${next.animalPlural} en esta Planta ${next.floor} y pulsa [E] para instalar cada pieza de ${formatUnits(oakState.carryingUnits ?? 0)}.`,
      },
    ];
  }
  if (currentFloor !== undefined && currentFloor !== next.floor) {
    return [
      {
        id: 'simba-chat-elev-q',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'pista',
        text: `Simba, tengo una duda: ¿cómo subo desde la Planta ${currentFloor} hacia la Planta ${next.floor}?`,
      },
      {
        id: 'simba-chat-elev-a',
        speaker: 'simba',
        speakerName: 'Simba',
        expression: 'explicando',
        text: `Busca el Montacargas con luz verde (o la escalera de madera) de la Planta ${currentFloor} hacia arriba, párate en su plataforma y pulsa [E] para viajar hasta el ${next.zoneLabel}.`,
      },
    ];
  }
  return [
    {
      id: 'simba-chat-next-q',
      speaker: 'max',
      speakerName: 'Max',
      expression: 'pista',
      text: `Simba, tengo una duda sobre esta viga de ${formatUnits(next.beamLength)} para ${next.requiredPieces} ${next.refugePlural}. ¿Cómo la corto bien?`,
    },
    {
      id: 'simba-chat-next-a',
      speaker: 'simba',
      speakerName: 'Simba',
      expression: 'explicando',
      text:
        next.expectedRemainder > 0
          ? `Piensa en saltos iguales en la regla para ${next.requiredPieces} cabañas sin pasarte de ${formatUnits(next.beamLength)}. Si las 4 piezas salen iguales y queda una pieza menor al final, ¡esa será nuestra madera sobrante para la Despensa!`
          : `Marca en la regla saltos del mismo tamaño desde 0 hasta completar ${next.requiredPieces} piezas iguales que sumen ${formatUnits(next.beamLength)}. Si alguna sale diferente, puedes restaurar la viga gratis o pedirme hasta 3 pistas dentro de la mesa [E].`,
    },
  ];
}
