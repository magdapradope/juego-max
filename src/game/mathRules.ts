import type {
  DialogueLine,
  MachineState,
  MovingBranch,
  SeedItem,
  SeedKind,
  SolidBox,
  SolidObstacle,
  StaticPlatform,
} from './types';

export const TARGET_TOTAL = 134;
export const TARGET_C = 1;
export const TARGET_D = 3;
export const TARGET_U = 4;

export const SEED_VALUES: Record<SeedKind, number> = {
  unit: 1,
  ten: 10,
  hundred: 100,
};

export const L1_AUDIO = {
  intro1: '/assets/audio/l1-intro-1.mp3',
  intro2: '/assets/audio/l1-intro-2.mp3',
  intro3: '/assets/audio/l1-intro-3.mp3',
  victoryNala: '/assets/audio/l1-victory-nala.mp3',
  victoryMax: '/assets/audio/l1-victory-max.mp3',
  hint1: '/assets/audio/l1-hint-1.mp3',
  hint2: '/assets/audio/l1-hint-2.mp3',
  hint3: '/assets/audio/l1-hint-3.mp3',
  chatGateMax: '/assets/audio/l1-chat-gate-max.mp3',
  chatGateNala: '/assets/audio/l1-chat-gate-nala.mp3',
  chatReadyMax: '/assets/audio/l1-chat-ready-max.mp3',
  chatReadyNala: '/assets/audio/l1-chat-ready-nala.mp3',
  chatSearchMax: '/assets/audio/l1-chat-search-max.mp3',
  chatSearchNala: '/assets/audio/l1-chat-search-nala.mp3',
  collectedAll: '/assets/audio/l1-collected-all.mp3',
  gatePrompt: '/assets/audio/l1-gate-prompt.mp3',
  machineStart: '/assets/audio/l1-machine-start.mp3',
  errWrongU: '/assets/audio/l1-err-wrong-u.mp3',
  errWrongD: '/assets/audio/l1-err-wrong-d.mp3',
  errWrongC: '/assets/audio/l1-err-wrong-c.mp3',
  unitDoneMax: '/assets/audio/l1-unit-done-max.mp3',
  tenDoneMax: '/assets/audio/l1-ten-done-max.mp3',
  hundredDoneMax: '/assets/audio/l1-hundred-done-max.mp3',
  fusedUnitsMax: '/assets/audio/l1-fused-units-max.mp3',
  fusedTensMax: '/assets/audio/l1-fused-tens-max.mp3',
  machineSolvedNala: '/assets/audio/l1-machine-solved-nala.mp3',
  machineMissingNala: '/assets/audio/l1-machine-missing-nala.mp3',
  machineFuseReminderNala: '/assets/audio/l1-machine-fuse-nala.mp3',
  placeUnitMax: '/assets/audio/l1-place-u-max.mp3',
  placeTenMax: '/assets/audio/l1-place-d-max.mp3',
  ungroupNala: '/assets/audio/l1-ungroup-nala.mp3',
} as const;

export const INITIAL_DIALOGUES: DialogueLine[] = [
  {
    id: 'intro-1',
    speaker: 'nala',
    speakerName: 'Nala',
    expression: 'alegre',
    text: '¡Por aquí, explorador! Qué alegría que llegues. La sombra del bosque sacudió el Vivero Real y las semillas del Árbol Milenario cayeron de sus sacos. Hay 134 semillas mágicas esparcidas por todo el suelo.',
    voiceText:
      '¡Por aquí, explorador! Qué alegría que llegues. La sombra del bosque sacudió el Vivero Real y las semillas del Árbol Milenario cayeron de sus sacos. Hay ciento treinta y cuatro semillas mágicas esparcidas por todo el suelo.',
    audioUrl: L1_AUDIO.intro1,
  },
  {
    id: 'intro-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'hablando',
    text: '¡Hola, Nala! Las juntaré todas de inmediato. ¿Cómo sé dónde debe ir cada una?',
    voiceText: '¡Hola, Nala! Las juntaré todas de inmediato. ¿Cómo sé dónde debe ir cada una?',
    audioUrl: L1_AUDIO.intro2,
  },
  {
    id: 'intro-3',
    speaker: 'nala',
    speakerName: 'Nala',
    expression: 'emocionada',
    text: 'Para que la Máquina Clasificadora vuelva a funcionar y el portón de salida se abra, debemos organizar exactas las 134 semillas en sus tubos sagrados: las unidades sueltas, los paquetes de diez y el gran contenedor del cien. ¡Usa tu olfato para descubrir las semillas ocultas en el pasto y acomódalas en su lugar!',
    voiceText:
      'Para que la Máquina Clasificadora vuelva a funcionar y el portón de salida se abra, debemos organizar exactas las ciento treinta y cuatro semillas en sus tubos sagrados: las unidades sueltas, los paquetes de diez y el gran contenedor del cien. ¡Usa tu olfato para descubrir las semillas ocultas en el pasto y acomódalas en su lugar!',
    audioUrl: L1_AUDIO.intro3,
  },
];

export const VICTORY_DIALOGUE_LINES: DialogueLine[] = [
  {
    id: 'victory-nala',
    speaker: 'nala',
    speakerName: 'Nala',
    expression: 'emocionada',
    text: '¡Muy bien, sí, lo logramos! ¡Mira esa pólvora mágica iluminando el bosque! ¡Equilibraste 1 centena, 3 decenas y 4 unidades para formar 134!',
    voiceText:
      '¡Muy bien, sí, lo logramos! ¡Mira esa pólvora mágica iluminando el bosque! ¡Equilibraste una centena, tres decenas y cuatro unidades para formar ciento treinta y cuatro!',
    audioUrl: L1_AUDIO.victoryNala,
  },
  {
    id: 'victory-max',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Guau, qué felicidad! ¡El Vivero Real brilla de nuevo!',
    voiceText: '¡Guau, qué felicidad! ¡El Vivero Real brilla de nuevo!',
    audioUrl: L1_AUDIO.victoryMax,
  },
];

export const HINT_MESSAGES: Record<
  1 | 2 | 3,
  { expression: 'curiosa' | 'juguetona' | 'emocionada'; text: string; audioUrl: string }
> = {
  1: {
    expression: 'curiosa',
    text: 'No te preocupes, síguelo intentando. El tubo de las unidades está muy lleno y cruje... ¿No hay demasiadas semillas sueltas ahí?',
    audioUrl: L1_AUDIO.hint1,
  },
  2: {
    expression: 'juguetona',
    text: '¡Mira! 10 semillas sueltas juntas quieren convertirse en un Brote de Decena. Prueba juntarlas.',
    audioUrl: L1_AUDIO.hint2,
  },
  3: {
    expression: 'emocionada',
    text: '¡Observa! Las 10 semillas resaltadas se fusionan en un Brote de Decena flotando sobre la pata de Max. Ahora colócalo en el tubo D.',
    audioUrl: L1_AUDIO.hint3,
  },
};

export function buildNalaChatDialogue(
  collectedTotal: number,
  machineUnlocked: boolean,
  remainingZones: string[],
): DialogueLine[] {
  const remaining = Math.max(0, TARGET_TOTAL - collectedTotal);
  if (machineUnlocked) {
    return [
      {
        id: 'nala-chat-gate-1',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'feliz',
        text: '¡Nala, la Máquina Clasificadora ya está brillando con las 134 semillas!',
        voiceText: '¡Nala, la Máquina Clasificadora ya está brillando con las ciento treinta y cuatro semillas!',
        audioUrl: L1_AUDIO.chatGateMax,
      },
      {
        id: 'nala-chat-gate-2',
        speaker: 'nala',
        speakerName: 'Nala',
        expression: 'emocionada',
        text: '¡Muy bien, Max! Ahora acércate al portón de piedra al norte del vivero y coloca tu insignia en el relieve para abrir el paso.',
        audioUrl: L1_AUDIO.chatGateNala,
      },
    ];
  }

  if (remaining === 0) {
    return [
      {
        id: 'nala-chat-ready-1',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'feliz',
        text: '¡Guau, Nala! ¡Ya reuní todas las 134 semillas mágicas en mi bandeja!',
        voiceText: '¡Guau, Nala! ¡Ya reuní todas las ciento treinta y cuatro semillas mágicas en mi bandeja!',
        audioUrl: L1_AUDIO.chatReadyMax,
      },
      {
        id: 'nala-chat-ready-2',
        speaker: 'nala',
        speakerName: 'Nala',
        expression: 'emocionada',
        text: '¡Qué gran olfato tienes, Max! Acércate a la Máquina Clasificadora del centro y acomódalas en Centenas, Decenas y Unidades.',
        audioUrl: L1_AUDIO.chatReadyNala,
      },
    ];
  }

  const hintZone = remainingZones[0] ? ` Mira en el mapa hacia ${remainingZones[0]}.` : '';
  return [
    {
      id: 'nala-chat-search-1',
      speaker: 'max',
      speakerName: 'Max',
      expression: 'hablando',
      text: `Nala, ya llevo ${collectedTotal} semillas. ¿Dónde puedo encontrar las que faltan?`,
      voiceText: 'Nala, sigo buscando las semillas mágicas por el vivero. ¿Dónde puedo encontrar las que faltan?',
      audioUrl: L1_AUDIO.chatSearchMax,
    },
    {
      id: 'nala-chat-search-2',
      speaker: 'nala',
      speakerName: 'Nala',
      expression: 'alegre',
      text: `¡Vas genial, Max! Solo faltan ${remaining} por juntar. Usa tu olfato y salta sobre los estantes y ramas movedizas.${hintZone}`,
      voiceText:
        '¡Vas genial, Max! Usa tu olfato y salta sobre los estantes y ramas movedizas para encontrar las semillas que faltan.',
      audioUrl: L1_AUDIO.chatSearchNala,
    },
  ];
}

export const STATIC_PLATFORMS: StaticPlatform[] = [
  // Escalones suaves de madera para subir a los estantes
  { id: 'crate-w1', minX: -6.4, maxX: -4.4, minZ: 2.3, maxZ: 4.3, topY: 0.65, bottomY: 0, kind: 'crate' },
  { id: 'crate-e1', minX: 4.4, maxX: 6.4, minZ: 3.3, maxZ: 5.3, topY: 0.65, bottomY: 0, kind: 'crate' },

  // Estantes de madera Oeste
  { id: 'shelf-w-low', minX: -10.8, maxX: -6.4, minZ: 1.5, maxZ: 4.9, topY: 1.35, bottomY: 0, kind: 'shelf' },
  { id: 'shelf-w-high', minX: -10.8, maxX: -6.4, minZ: -3.6, maxZ: 0.2, topY: 2.15, bottomY: 0, kind: 'shelf' },

  // Estantes de madera Este
  { id: 'shelf-e-low', minX: 6.4, maxX: 10.8, minZ: 2.5, maxZ: 5.9, topY: 1.35, bottomY: 0, kind: 'shelf' },
  { id: 'shelf-e-high', minX: 6.4, maxX: 10.8, minZ: -3.2, maxZ: 0.8, topY: 2.15, bottomY: 0, kind: 'shelf' },

  // Plataformas altas del dosel (alcanzadas por ramas movedizas; abiertas por debajo)
  { id: 'canopy-nw', minX: -7.8, maxX: -3.6, minZ: -12.2, maxZ: -8.6, topY: 3.05, bottomY: 2.6, kind: 'canopy' },
  { id: 'canopy-ne', minX: 3.6, maxX: 7.8, minZ: -12.2, maxZ: -8.6, topY: 2.75, bottomY: 2.3, kind: 'canopy' },
];

export const MOVING_BRANCHES: MovingBranch[] = [
  {
    id: 'branch-west',
    baseX: -7.2,
    baseY: 2.6,
    baseZ: -6.0,
    halfWidth: 1.55,
    halfDepth: 1.25,
    thickness: 0.35,
    ampX: 1.15,
    ampY: 0.14,
    speed: 1.15,
    phase: 0,
  },
  {
    id: 'branch-east',
    baseX: 7.2,
    baseY: 2.45,
    baseZ: -5.8,
    halfWidth: 1.55,
    halfDepth: 1.25,
    thickness: 0.35,
    ampX: 1.15,
    ampY: 0.14,
    speed: 1.05,
    phase: Math.PI * 0.7,
  },
];

// Solid rectangular obstacles (tables/shelves/crates when below top, central machine console, gate pillars)
export const SOLID_BOXES: SolidBox[] = [
  { id: 'sorting-machine-console', minX: -1.82, maxX: 1.82, minZ: -0.88, maxZ: 0.88, topY: 3.8, bottomY: 0 },
  { id: 'gate-pillar-l', minX: -4.1, maxX: -2.3, minZ: -17.9, maxZ: -16.1, topY: 6.5, bottomY: 0 },
  { id: 'gate-pillar-r', minX: 2.3, maxX: 4.1, minZ: -17.9, maxZ: -16.1, topY: 6.5, bottomY: 0 },
  // Crates & shelves block Max horizontally unless he jumps above topY - 0.32
  ...STATIC_PLATFORMS.filter((p) => p.kind !== 'canopy').map((p) => ({
    id: `box-${p.id}`,
    minX: p.minX,
    maxX: p.maxX,
    minZ: p.minZ,
    maxZ: p.maxZ,
    topY: p.topY,
    bottomY: p.bottomY,
  })),
];

// Solid cylindrical obstacles (flowerpots, Nala's stump, canopy trunks, greenhouse iron columns)
export const SOLID_OBSTACLES: SolidObstacle[] = [
  { id: 'nala-pedestal', x: 2.4, z: 1.35, radius: 0.65 },
  { id: 'pot-sw', x: -12.2, z: 10.2, radius: 0.88 },
  { id: 'pot-se', x: 12.2, z: 10.2, radius: 0.88 },
  { id: 'pot-nw', x: -12.2, z: -11.5, radius: 0.88 },
  { id: 'pot-ne', x: 12.2, z: -11.5, radius: 0.88 },
  { id: 'canopy-trunk-nw', x: -5.7, z: -10.4, radius: 0.64 },
  { id: 'canopy-trunk-ne', x: 5.7, z: -10.4, radius: 0.64 },
  // Greenhouse iron side pillars
  ...[-14, -7, 0, 7, 13.5].flatMap((az) => [
    { id: `pillar-w-${az}`, x: -14.2, z: az, radius: 0.62 },
    { id: `pillar-e-${az}`, x: 14.2, z: az, radius: 0.62 },
  ]),
];

export function createInitialSeeds(): SeedItem[] {
  return [
    // 14 Semillas Pequeñas (Unidades = 1 cada una -> 14)
    { id: 'u-01', kind: 'unit', value: 1, x: -3.5, y: 0, z: 7.2, zoneLabel: 'Pasto sur', collected: false, sniffed: false },
    { id: 'u-02', kind: 'unit', value: 1, x: 3.8, y: 0, z: 6.8, zoneLabel: 'Flores doradas', collected: false, sniffed: false },
    { id: 'u-03', kind: 'unit', value: 1, x: -6.2, y: 0, z: 9.8, zoneLabel: 'Jardín oeste', collected: false, sniffed: false },
    { id: 'u-04', kind: 'unit', value: 1, x: 6.4, y: 0, z: 9.5, zoneLabel: 'Jardín este', collected: false, sniffed: false },
    { id: 'u-05', kind: 'unit', value: 1, x: -10.6, y: 0, z: 8.2, zoneLabel: 'Maceta suroeste', collected: false, sniffed: false },
    { id: 'u-06', kind: 'unit', value: 1, x: 10.6, y: 0, z: 8.1, zoneLabel: 'Maceta sureste', collected: false, sniffed: false },
    { id: 'u-07', kind: 'unit', value: 1, x: -11.6, y: 0, z: -1.8, zoneLabel: 'Pasillo oeste', collected: false, sniffed: false },
    { id: 'u-08', kind: 'unit', value: 1, x: 11.6, y: 0, z: -1.5, zoneLabel: 'Pasillo este', collected: false, sniffed: false },
    { id: 'u-09', kind: 'unit', value: 1, x: -3.8, y: 0, z: -5.4, zoneLabel: 'Cerca de la máquina', collected: false, sniffed: false },
    { id: 'u-10', kind: 'unit', value: 1, x: 4.0, y: 0, z: -5.2, zoneLabel: 'Sendero norte', collected: false, sniffed: false },
    { id: 'u-11', kind: 'unit', value: 1, x: -10.4, y: 0, z: -9.8, zoneLabel: 'Maceta noroeste', collected: false, sniffed: false },
    { id: 'u-12', kind: 'unit', value: 1, x: 10.4, y: 0, z: -9.6, zoneLabel: 'Maceta noreste', collected: false, sniffed: false },
    { id: 'u-13', kind: 'unit', value: 1, x: -8.6, y: 1.35, z: 3.2, zoneLabel: 'Estante bajo oeste', collected: false, sniffed: false },
    { id: 'u-14', kind: 'unit', value: 1, x: 8.6, y: 1.35, z: 4.2, zoneLabel: 'Estante bajo este', collected: false, sniffed: false },

    // 2 Semillas Medianas (Decenas = 10 cada una -> 20)
    { id: 'd-01', kind: 'ten', value: 10, x: 8.6, y: 2.15, z: -1.2, zoneLabel: 'Estante alto este', collected: false, sniffed: false },
    { id: 'd-02', kind: 'ten', value: 10, x: 5.7, y: 2.75, z: -10.4, zoneLabel: 'Plataforma dosel este', collected: false, sniffed: false },

    // 1 Semilla Grande (Centena = 100 -> 100)
    { id: 'c-01', kind: 'hundred', value: 100, x: -5.7, y: 3.05, z: -10.4, zoneLabel: 'Plataforma dosel oeste', collected: false, sniffed: false },
  ];
}

export function computeSeedsSummary(seeds: SeedItem[]) {
  let units = 0;
  let tens = 0;
  let hundreds = 0;
  let foundCount = 0;

  for (const s of seeds) {
    if (s.collected) {
      foundCount += 1;
      if (s.kind === 'unit') units += 1;
      else if (s.kind === 'ten') tens += 1;
      else hundreds += 1;
    }
  }

  return {
    units,
    tens,
    hundreds,
    total: hundreds * 100 + tens * 10 + units,
    foundCount,
    totalCount: seeds.length,
  };
}

export function createMachineState(
  trayUnits: number,
  trayTens: number,
  trayHundreds: number,
): MachineState {
  return {
    trayUnits,
    trayTens,
    trayHundreds,
    tubeU: 0,
    tubeD: 0,
    tubeC: 0,
    floatingTen: 0,
    floatingHundred: 0,
    hintStep: 0,
    isCreakingU: false,
    isCreakingD: false,
    highlightTenInU: false,
    feedbackText: 'Arrastra o toca las semillas de tu bandeja para colocarlas en los tubos C, D y U.',
    feedbackAudioUrl: L1_AUDIO.machineStart,
    feedbackSpeaker: 'nala',
    feedbackExpression: 'alegre',
    lastEvent: 'none',
    unlocked: false,
  };
}

export function computeMachineTotal(state: MachineState): number {
  return state.tubeC * 100 + state.tubeD * 10 + state.tubeU;
}

export function isMachineBalanced(state: MachineState): boolean {
  return (
    state.tubeC === TARGET_C &&
    state.tubeD === TARGET_D &&
    state.tubeU === TARGET_U &&
    state.trayUnits === 0 &&
    state.trayTens === 0 &&
    state.trayHundreds === 0 &&
    state.floatingTen === 0 &&
    state.floatingHundred === 0
  );
}

export function formatMissingPiecesText(state: MachineState): string {
  const missC = Math.max(0, TARGET_C - state.tubeC);
  const missD = Math.max(0, TARGET_D - state.tubeD);
  const missU = Math.max(0, TARGET_U - state.tubeU);

  const parts: string[] = [];
  if (missC > 0) parts.push(`${missC} ${missC === 1 ? 'centena' : 'centenas'}`);
  if (missD > 0) parts.push(`${missD} ${missD === 1 ? 'decena' : 'decenas'}`);
  if (missU > 0) parts.push(`${missU} ${missU === 1 ? 'unidad' : 'unidades'}`);

  if (parts.length === 0) {
    const remainingTray = state.trayHundreds * 100 + state.trayTens * 10 + state.trayUnits;
    if (remainingTray > 0) {
      return `No te preocupes, síguelo intentando. Aún tienes semillas por valor de ${remainingTray} en tu bandeja.`;
    }
    return 'No te preocupes, síguelo intentando. Revisa la agrupación en los tubos C, D y U.';
  }

  const list =
    parts.length === 1
      ? parts[0]
      : parts.length === 2
        ? `${parts[0]} y ${parts[1]}`
        : `${parts[0]}, ${parts[1]} y ${parts[2]}`;

  return `No te preocupes, síguelo intentando. Te ${parts.length === 1 && (missC === 1 || missD === 1 || missU === 1) && !parts[0].includes('2') ? 'falta' : 'faltan'} ${list}.`;
}

export function placeSeedInTube(
  state: MachineState,
  source: 'tray' | 'floatingTen' | 'floatingHundred',
  kind: SeedKind,
  targetTube: 'U' | 'D' | 'C',
): MachineState {
  if (state.unlocked) return state;

  // Validate source stock
  if (source === 'tray') {
    if (kind === 'unit' && state.trayUnits <= 0) return state;
    if (kind === 'ten' && state.trayTens <= 0) return state;
    if (kind === 'hundred' && state.trayHundreds <= 0) return state;
  } else if (source === 'floatingTen' && state.floatingTen <= 0) {
    return state;
  } else if (source === 'floatingHundred' && state.floatingHundred <= 0) {
    return state;
  }

  // Enforce matching tube size with encouraging Nala voice feedback
  if (kind === 'unit' && targetTube !== 'U') {
    return {
      ...state,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'curiosa',
      lastEvent: 'encouragement',
      feedbackText: 'No te preocupes, síguelo intentando. Las semillas pequeñas sueltas van primero en el tubo U de Unidades.',
      feedbackAudioUrl: L1_AUDIO.errWrongU,
    };
  }
  if (kind === 'ten' && targetTube !== 'D') {
    return {
      ...state,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'curiosa',
      lastEvent: 'encouragement',
      feedbackText: 'No te preocupes, síguelo intentando. Los Brotes de Decena valen 10 y van en el tubo D.',
      feedbackAudioUrl: L1_AUDIO.errWrongD,
    };
  }
  if (kind === 'hundred' && targetTube !== 'C') {
    return {
      ...state,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'curiosa',
      lastEvent: 'encouragement',
      feedbackText: 'No te preocupes, síguelo intentando. La Flor de Centena vale 100 y pertenece al tubo C.',
      feedbackAudioUrl: L1_AUDIO.errWrongC,
    };
  }

  const next: MachineState = {
    ...state,
    isCreakingU: false,
    isCreakingD: false,
    highlightTenInU: false,
  };

  if (kind === 'unit') {
    next.trayUnits -= 1;
    next.tubeU += 1;

    if (next.tubeU === TARGET_U && next.trayUnits === 0 && next.floatingTen === 0) {
      next.feedbackSpeaker = 'max';
      next.feedbackExpression = 'feliz';
      next.lastEvent = 'unit_done';
      next.feedbackText = '¡Wooow, qué felicidad! ¡Colocamos las cuatro unidades!';
      next.feedbackAudioUrl = L1_AUDIO.unitDoneMax;
    } else if (next.tubeU === 10) {
      next.feedbackSpeaker = 'nala';
      next.feedbackExpression = 'emocionada';
      next.lastEvent = 'place';
      next.feedbackText = '¡Tienes 10 unidades en U! El tubo destella: fusiónalas en 1 Brote de Decena.';
      next.feedbackAudioUrl = L1_AUDIO.machineFuseReminderNala;
    } else if (next.tubeU > 10) {
      next.isCreakingU = true;
      next.hintStep = next.hintStep === 0 ? 1 : next.hintStep;
      next.feedbackSpeaker = 'nala';
      next.feedbackExpression = HINT_MESSAGES[next.hintStep as 1 | 2 | 3].expression;
      next.lastEvent = 'hint';
      next.feedbackText = HINT_MESSAGES[next.hintStep as 1 | 2 | 3].text;
      next.feedbackAudioUrl = HINT_MESSAGES[next.hintStep as 1 | 2 | 3].audioUrl;
    } else {
      next.feedbackSpeaker = 'max';
      next.feedbackExpression = 'hablando';
      next.lastEvent = 'place';
      next.feedbackText = `Semilla suelta en U (${next.tubeU} ${next.tubeU === 1 ? 'unidad' : 'unidades'}).`;
      next.feedbackAudioUrl = L1_AUDIO.placeUnitMax;
    }
  } else if (kind === 'ten') {
    if (source === 'floatingTen') next.floatingTen -= 1;
    else next.trayTens -= 1;
    next.tubeD += 1;

    if (next.tubeD >= 10) {
      next.isCreakingD = true;
      next.feedbackSpeaker = 'nala';
      next.feedbackExpression = 'emocionada';
      next.lastEvent = 'place';
      next.feedbackText = '¡10 Brotes de Decena en D! Pulsa "Fusionar 10 → 1 Centena" para formar la Flor de Centena.';
      next.feedbackAudioUrl = L1_AUDIO.machineFuseReminderNala;
    } else if (next.tubeD === TARGET_D && next.trayTens === 0 && next.floatingTen === 0 && next.trayUnits < 10) {
      next.feedbackSpeaker = 'max';
      next.feedbackExpression = 'feliz';
      next.lastEvent = 'ten_done';
      next.feedbackText = '¡Súper, lo logré! ¡Completamos las tres decenas!';
      next.feedbackAudioUrl = L1_AUDIO.tenDoneMax;
    } else {
      next.feedbackSpeaker = 'max';
      next.feedbackExpression = 'feliz';
      next.lastEvent = 'place';
      next.feedbackText = `Brote de Decena en D (${next.tubeD} ${next.tubeD === 1 ? 'decena' : 'decenas'}).`;
      next.feedbackAudioUrl = L1_AUDIO.placeTenMax;
    }
  } else if (kind === 'hundred') {
    if (source === 'floatingHundred') next.floatingHundred -= 1;
    else next.trayHundreds -= 1;
    next.tubeC += 1;

    next.feedbackSpeaker = 'max';
    next.feedbackExpression = 'feliz';
    next.lastEvent = 'hundred_done';
    next.feedbackText = '¡Sí, soy el mejor! ¡Colocamos la gran Flor de Centena!';
    next.feedbackAudioUrl = L1_AUDIO.hundredDoneMax;
  }

  if (isMachineBalanced(next)) {
    next.unlocked = true;
    next.hintStep = 0;
    next.feedbackSpeaker = 'nala';
    next.feedbackExpression = 'emocionada';
    next.lastEvent = 'victory';
    next.feedbackText = '¡Muy bien, sí, lo logramos! ¡1 Centena, 3 Decenas y 4 Unidades forman 134!';
    next.feedbackAudioUrl = L1_AUDIO.machineSolvedNala;
  }

  return next;
}

export function fuseTenUnitsToBrote(state: MachineState): MachineState {
  if (state.tubeU < 10 || state.unlocked) return state;
  return {
    ...state,
    tubeU: state.tubeU - 10,
    floatingTen: state.floatingTen + 1,
    isCreakingU: false,
    highlightTenInU: false,
    hintStep: 0,
    feedbackSpeaker: 'max',
    feedbackExpression: 'feliz',
    lastEvent: 'fused',
    feedbackText: '¡Genial, diez unidades se transformaron en un Brote de Decena! ¡Ahora llévalo al tubo D!',
    feedbackAudioUrl: L1_AUDIO.fusedUnitsMax,
  };
}

export function fuseTenTensToFlor(state: MachineState): MachineState {
  if (state.tubeD < 10 || state.unlocked) return state;
  return {
    ...state,
    tubeD: state.tubeD - 10,
    floatingHundred: state.floatingHundred + 1,
    isCreakingD: false,
    feedbackSpeaker: 'max',
    feedbackExpression: 'feliz',
    lastEvent: 'fused',
    feedbackText: '¡Increíble, diez decenas formaron la Flor de Centena! ¡Colócala en el tubo C!',
    feedbackAudioUrl: L1_AUDIO.fusedTensMax,
  };
}

export function ungroupHundredToTenTens(state: MachineState): MachineState {
  if (state.unlocked) return state;
  if (state.tubeC > 0) {
    return {
      ...state,
      tubeC: state.tubeC - 1,
      tubeD: state.tubeD + 10,
      isCreakingD: true,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'juguetona',
      lastEvent: 'place',
      feedbackText: 'Desagrupaste 1 Flor de Centena en 10 Brotes de Decena dentro de D. ¡Ahora puedes volver a fusionarlos!',
      feedbackAudioUrl: L1_AUDIO.ungroupNala,
    };
  }
  if (state.trayHundreds > 0) {
    return {
      ...state,
      trayHundreds: state.trayHundreds - 1,
      trayTens: state.trayTens + 10,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'juguetona',
      lastEvent: 'place',
      feedbackText: 'Abriste la Semilla de Centena en 10 Brotes de Decena en tu bandeja.',
      feedbackAudioUrl: L1_AUDIO.ungroupNala,
    };
  }
  return state;
}

export function verifyOrAdvanceHint(state: MachineState): MachineState {
  if (state.unlocked) return state;

  if (isMachineBalanced(state)) {
    return {
      ...state,
      unlocked: true,
      isCreakingU: false,
      isCreakingD: false,
      hintStep: 0,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'emocionada',
      lastEvent: 'victory',
      feedbackText: '¡Muy bien, sí, lo logramos! ¡1 Centena, 3 Decenas y 4 Unidades forman 134!',
      feedbackAudioUrl: L1_AUDIO.machineSolvedNala,
    };
  }

  if (state.tubeU > 9) {
    const nextHint = state.hintStep < 3 ? ((state.hintStep + 1) as 1 | 2 | 3) : 3;
    if (nextHint === 3) {
      return {
        ...state,
        tubeU: state.tubeU - 10,
        floatingTen: state.floatingTen + 1,
        hintStep: 3,
        isCreakingU: false,
        highlightTenInU: true,
        feedbackSpeaker: 'nala',
        feedbackExpression: HINT_MESSAGES[3].expression,
        lastEvent: 'hint',
        feedbackText: HINT_MESSAGES[3].text,
        feedbackAudioUrl: HINT_MESSAGES[3].audioUrl,
      };
    }
    return {
      ...state,
      hintStep: nextHint,
      isCreakingU: true,
      highlightTenInU: nextHint === 2,
      feedbackSpeaker: 'nala',
      feedbackExpression: HINT_MESSAGES[nextHint].expression,
      lastEvent: 'hint',
      feedbackText: HINT_MESSAGES[nextHint].text,
      feedbackAudioUrl: HINT_MESSAGES[nextHint].audioUrl,
    };
  }

  if (state.tubeD > 9) {
    return {
      ...state,
      isCreakingD: true,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'emocionada',
      lastEvent: 'encouragement',
      feedbackText: '¡El tubo D tiene 10 Brotes de Decena o más! Pulsa "Fusionar 10 → 1 Centena" para formar una Flor de Centena.',
      feedbackAudioUrl: L1_AUDIO.machineFuseReminderNala,
    };
  }

  if (state.floatingTen > 0) {
    return {
      ...state,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'alegre',
      lastEvent: 'encouragement',
      feedbackText: 'Tienes un Brote de Decena flotando sobre la pata de Max. ¡Arrástralo al tubo D!',
      feedbackAudioUrl: L1_AUDIO.machineFuseReminderNala,
    };
  }

  if (state.floatingHundred > 0) {
    return {
      ...state,
      feedbackSpeaker: 'nala',
      feedbackExpression: 'emocionada',
      lastEvent: 'encouragement',
      feedbackText: 'Tienes una Flor de Centena lista. ¡Arrástrala al tubo C!',
      feedbackAudioUrl: L1_AUDIO.machineFuseReminderNala,
    };
  }

  return {
    ...state,
    feedbackSpeaker: 'nala',
    feedbackExpression: 'alegre',
    lastEvent: 'encouragement',
    feedbackText: formatMissingPiecesText(state),
    feedbackAudioUrl: L1_AUDIO.machineMissingNala,
  };
}

export function getMovingBranchPosition(branch: MovingBranch, elapsedTime: number) {
  const s = Math.sin(elapsedTime * branch.speed + branch.phase);
  const c = Math.cos(elapsedTime * branch.speed * 0.8 + branch.phase);
  return {
    x: branch.baseX + s * branch.ampX,
    y: branch.baseY + c * branch.ampY,
    z: branch.baseZ,
  };
}

export function getSupportingFloorY(
  x: number,
  z: number,
  currentY: number,
  elapsedTime: number,
  prevElapsedTime: number,
  gateOpen: boolean,
): { floorY: number; deltaX: number; onMovingBranch: boolean } {
  let bestY = 0;
  let deltaX = 0;
  let onMovingBranch = false;

  const footMargin = 0.25;
  for (const plat of STATIC_PLATFORMS) {
    if (
      x >= plat.minX - footMargin &&
      x <= plat.maxX + footMargin &&
      z >= plat.minZ - footMargin &&
      z <= plat.maxZ + footMargin &&
      currentY >= plat.topY - 0.35
    ) {
      if (plat.topY > bestY) {
        bestY = plat.topY;
      }
    }
  }

  for (const branch of MOVING_BRANCHES) {
    const pos = getMovingBranchPosition(branch, elapsedTime);
    const prevPos = getMovingBranchPosition(branch, prevElapsedTime);
    if (
      x >= pos.x - branch.halfWidth - footMargin &&
      x <= pos.x + branch.halfWidth + footMargin &&
      z >= pos.z - branch.halfDepth - footMargin &&
      z <= pos.z + branch.halfDepth + footMargin &&
      currentY >= pos.y - 0.38
    ) {
      if (pos.y > bestY) {
        bestY = pos.y;
        deltaX = pos.x - prevPos.x;
        onMovingBranch = true;
      }
    }
  }

  void gateOpen;
  return { floorY: bestY, deltaX, onMovingBranch };
}

export function resolveHorizontalCollisions(
  x: number,
  z: number,
  playerRadius: number,
  gateOpen: boolean,
  playerY = 0,
): { x: number; z: number } {
  let nx = Math.max(-13.8, Math.min(13.8, x));
  let nz = Math.max(gateOpen ? -24.0 : -16.1, Math.min(14.2, z));

  // Two-pass collision resolution so Max slides smoothly around corners of tables, shelves, pots & trunks
  for (let pass = 0; pass < 2; pass++) {
    for (const box of SOLID_BOXES) {
      // If Max has jumped onto or above the shelf/crate top, do not block him horizontally
      if (playerY >= box.topY - 0.32) continue;

      const closestX = Math.max(box.minX, Math.min(nx, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(nz, box.maxZ));
      const dx = nx - closestX;
      const dz = nz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < playerRadius * playerRadius) {
        if (distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const push = (playerRadius - dist) / dist;
          nx += dx * push;
          nz += dz * push;
        } else {
          // Inside box center fallback: push out along nearest edge
          const toLeft = Math.abs(nx - box.minX);
          const toRight = Math.abs(box.maxX - nx);
          const toTop = Math.abs(nz - box.minZ);
          const toBot = Math.abs(box.maxZ - nz);
          const minEdge = Math.min(toLeft, toRight, toTop, toBot);
          if (minEdge === toLeft) nx = box.minX - playerRadius;
          else if (minEdge === toRight) nx = box.maxX + playerRadius;
          else if (minEdge === toTop) nz = box.minZ - playerRadius;
          else nz = box.maxZ + playerRadius;
        }
      }
    }

    for (const obs of SOLID_OBSTACLES) {
      const dx = nx - obs.x;
      const dz = nz - obs.z;
      const minDist = obs.radius + playerRadius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = (minDist - dist) / dist;
        nx += dx * push;
        nz += dz * push;
      }
    }
  }

  return { x: nx, z: nz };
}
