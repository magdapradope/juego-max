import type {
  DialogueLine,
  RiverLogItem,
  RiverLogKind,
  RiverScaleState,
  SolidBox,
  SolidObstacle,
  StaticPlatform,
} from './types';

export const LEVEL2_WAREHOUSE_TOTAL = 125;
export const LEVEL2_COLLECT_TARGET = 308;
export const LEVEL2_BRIDGE_TARGET = 433; // Discovered by solving 125 + 308

export const L2_AUDIO = {
  intro1: '/assets/audio/l2-intro-1.mp3',
  intro2: '/assets/audio/l2-intro-2.mp3',
  intro3: '/assets/audio/l2-intro-3.mp3',
  chatSearchMax: '/assets/audio/l2-chat-search-max.mp3',
  chatSearchHunter: '/assets/audio/l2-chat-search-hunter.mp3',
  chatReadyMax: '/assets/audio/l2-chat-ready-max.mp3',
  chatBridgeMax: '/assets/audio/l2-chat-bridge-max.mp3',
  readyMachine: '/assets/audio/l2-ready-machine.mp3',
  machineLoad: '/assets/audio/l2-machine-load.mp3',
  hopperWarehouseHunter: '/assets/audio/l2-hopper-warehouse-hunter.mp3',
  hopperRiverMax: '/assets/audio/l2-hopper-river-max.mp3',
  machineUnitsIntro: '/assets/audio/l2-machine-units-intro.mp3',
  machineTieReady: '/assets/audio/l2-machine-tie-ready.mp3',
  machineTiedMax: '/assets/audio/l2-machine-tied-max.mp3',
  machineTensIntro: '/assets/audio/l2-machine-tens-intro.mp3',
  machineTensCount: '/assets/audio/l2-machine-tens-count.mp3',
  machineHundredsIntro: '/assets/audio/l2-machine-hundreds-intro.mp3',
  machineHundredsCount: '/assets/audio/l2-machine-hundreds-count.mp3',
  machineErrNeedMove: '/assets/audio/l2-err-need-move.mp3',
  machineErrNeedTie: '/assets/audio/l2-err-need-tie.mp3',
  machineErrForgotCarry: '/assets/audio/l2-err-forgot-carry.mp3',
  machineErrCountAgain: '/assets/audio/l2-err-count-again.mp3',
  machineSolved: '/assets/audio/l2-machine-solved.mp3',
  totemPrompt: '/assets/audio/l2-totem-prompt.mp3',
  victoryHunter: '/assets/audio/l2-victory-hunter.mp3',
  victoryMax: '/assets/audio/l2-victory-max.mp3',
} as const;

export const INITIAL_LEVEL2_DIALOGUES: DialogueLine[] = [
  {
    id: 'l2-intro-1',
    speaker: 'hunter',
    speakerName: 'Hunter',
    expression: 'pensativo',
    text: '¡Hola, Max! La tormenta rompió el puente y los animales quedaron atrapados al otro lado del río. Logré salvar 125 troncos en mi almacén, pero nos faltan los 308 troncos que quedaron flotando en el agua.',
    voiceText:
      '¡Hola, Max! La tormenta rompió el puente y los animales quedaron atrapados al otro lado del río. Logré salvar ciento veinticinco troncos en mi almacén, pero nos faltan los trescientos ocho troncos que quedaron flotando en el agua.',
    audioUrl: L2_AUDIO.intro1,
  },
  {
    id: 'l2-intro-2',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Usemos mi nueva Cuerda Mágica para pescar los troncos del agua!',
    voiceText: '¡Usemos mi nueva Cuerda Mágica para pescar los troncos del agua!',
    audioUrl: L2_AUDIO.intro2,
  },
  {
    id: 'l2-intro-3',
    speaker: 'hunter',
    speakerName: 'Hunter',
    expression: 'guino',
    text: '¡Exacto! Trae los 308 troncos y llévalos a la Máquina Sumadora para descubrir cuántos troncos necesitamos sumar en total para construir el puente y rescatar a los animales.',
    voiceText:
      '¡Exacto! Trae los trescientos ocho troncos y llévalos a la Máquina Sumadora para descubrir cuántos troncos necesitamos sumar en total para construir el puente y rescatar a los animales.',
    audioUrl: L2_AUDIO.intro3,
  },
];

export const VICTORY_LEVEL2_DIALOGUES: DialogueLine[] = [
  {
    id: 'l2-victory-hunter',
    speaker: 'hunter',
    speakerName: 'Hunter',
    expression: 'riendo',
    text: '¡Extraordinario, Max! Todos los animales ya cruzaron el puente a salvo. Toma la Linterna de Cristal de Río para tu próxima aventura.',
    voiceText:
      '¡Extraordinario, Max! Todos los animales ya cruzaron el puente a salvo. Toma la Linterna de Cristal de Río para tu próxima aventura.',
    audioUrl: L2_AUDIO.victoryHunter,
  },
  {
    id: 'l2-victory-max',
    speaker: 'max',
    speakerName: 'Max',
    expression: 'feliz',
    text: '¡Guau, qué alegría! Todos nuestros amigos están a salvo y 125 más 308 nos dio 433.',
    voiceText:
      '¡Guau, qué alegría! Todos nuestros amigos están a salvo y la suma nos dio cuatrocientos treinta y tres.',
    audioUrl: L2_AUDIO.victoryMax,
  },
];

export const LEVEL2_HINTS: Record<
  1 | 2 | 3,
  { expression: 'sorprendido' | 'pensativo' | 'riendo'; text: string; audioUrl: string }
> = {
  1: {
    expression: 'sorprendido',
    text: 'Junta primero los troncos en el cajón de cada columna: Unidades primero, luego Decenas y al final Centenas.',
    audioUrl: L2_AUDIO.machineErrCountAgain,
  },
  2: {
    expression: 'pensativo',
    text: 'Al juntar 5 y 8 troncos en Unidades se llena un grupo de 10. Amarra 10 con tu Cuerda Mágica para llevar 1 a las Decenas.',
    audioUrl: L2_AUDIO.machineTieReady,
  },
  3: {
    expression: 'riendo',
    text: '¡Mira! Amarra 10 troncos sueltos para llevar 1 decena, cuenta los 3 sueltos que quedan, y suma 1 + 2 en Decenas.',
    audioUrl: L2_AUDIO.machineTieReady,
  },
};

export function buildHunterChatDialogue(
  collectedTotal: number,
  scaleUnlocked: boolean,
  remainingZones: string[],
): DialogueLine[] {
  const remaining = Math.max(0, LEVEL2_COLLECT_TARGET - collectedTotal);
  if (scaleUnlocked) {
    return [
      {
        id: 'l2-chat-bridge-1',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'feliz',
        text: '¡Hunter, descubrí que 125 + 308 = 433 y el puente ya quedó armado!',
        voiceText:
          '¡Hunter, descubrí que ciento veinticinco más trescientos ocho es cuatrocientos treinta y tres y el puente ya quedó armado!',
        audioUrl: L2_AUDIO.chatBridgeMax,
      },
      {
        id: 'l2-chat-bridge-2',
        speaker: 'hunter',
        speakerName: 'Hunter',
        expression: 'alegre',
        text: '¡Cruza por el puente nuevo hasta el Tótem de Piedra del otro lado y coloca tu insignia para liberar a los animales!',
        voiceText:
          '¡Ahora cruza el puente nuevo y coloca la insignia en el Tótem de Piedra para rescatar a los animales!',
        audioUrl: L2_AUDIO.totemPrompt,
      },
    ];
  }

  if (remaining === 0) {
    return [
      {
        id: 'l2-chat-ready-1',
        speaker: 'max',
        speakerName: 'Max',
        expression: 'feliz',
        text: '¡Listo, Hunter! ¡Ya reuní los 308 troncos del río para construir el puente!',
        voiceText: '¡Listo, Hunter! ¡Ya reuní los trescientos ocho troncos del río para construir el puente!',
        audioUrl: L2_AUDIO.chatReadyMax,
      },
      {
        id: 'l2-chat-ready-2',
        speaker: 'hunter',
        speakerName: 'Hunter',
        expression: 'riendo',
        text: '¡Fantástico, Max! Ven a la Máquina Sumadora para sumar tus 308 troncos con mis 125 del almacén.',
        voiceText:
          '¡Fantástico, Max! Ya trajiste todos los troncos del río. Ven a la Máquina Sumadora para hacer la suma paso a paso.',
        audioUrl: L2_AUDIO.readyMachine,
      },
    ];
  }

  const hintZone = remainingZones[0] ? ` Mira hacia ${remainingZones[0]}.` : '';
  return [
    {
      id: 'l2-chat-search-1',
      speaker: 'max',
      speakerName: 'Max',
      expression: 'hablando',
      text: `Hunter, ya recogí ${collectedTotal} de 308 troncos. ¿Dónde quedaron los otros?`,
      voiceText: 'Hunter, sigo pescando los troncos del río con mi Cuerda Mágica. ¿Dónde quedaron los otros?',
      audioUrl: L2_AUDIO.chatSearchMax,
    },
    {
      id: 'l2-chat-search-2',
      speaker: 'hunter',
      speakerName: 'Hunter',
      expression: 'alegre',
      text: `Faltan ${remaining} troncos para completar los 308. Salta por las rocas del río y lanza tu Cuerda Mágica [F].${hintZone}`,
      voiceText: 'Salta por las rocas del río y lanza tu Cuerda Mágica para atrapar todos los troncos que faltan.',
      audioUrl: L2_AUDIO.chatSearchHunter,
    },
  ];
}

export const RIVER_PLATFORMS: StaticPlatform[] = [
  // Wooden river docks along the south shore
  { id: 'dock-west', minX: -10.8, maxX: -6.4, minZ: 1.8, maxZ: 3.8, topY: 0.25, bottomY: 0, kind: 'dock' },
  { id: 'dock-east', minX: 6.4, maxX: 10.8, minZ: 1.8, maxZ: 3.8, topY: 0.25, bottomY: 0, kind: 'dock' },

  // Flat stepping boulders across the river
  { id: 'rock-w1', minX: -10.0, maxX: -7.0, minZ: -2.1, maxZ: 0.4, topY: 0.45, bottomY: -0.6, kind: 'rock' },
  { id: 'rock-c1', minX: -3.2, maxX: -0.2, minZ: -1.6, maxZ: 0.9, topY: 0.45, bottomY: -0.6, kind: 'rock' },
  { id: 'rock-e1', minX: 7.0, maxX: 10.0, minZ: -2.1, maxZ: 0.4, topY: 0.45, bottomY: -0.6, kind: 'rock' },

  // Elevated mossy river islets
  { id: 'island-w', minX: -11.5, maxX: -6.5, minZ: -7.2, maxZ: -3.4, topY: 0.65, bottomY: -0.6, kind: 'island' },
  { id: 'island-c', minX: -2.5, maxX: 2.5, minZ: -6.4, maxZ: -3.0, topY: 0.65, bottomY: -0.6, kind: 'island' },
  { id: 'island-e', minX: 6.5, maxX: 11.5, minZ: -7.2, maxZ: -3.4, topY: 0.65, bottomY: -0.6, kind: 'island' },
];

export const RIVER_SOLID_BOXES: SolidBox[] = [
  // Máquina Sumadora de Tolva y Engranajes at (0, 0, 4.7)
  { id: 'river-scale-console', minX: -2.2, maxX: 2.2, minZ: 3.85, maxZ: 5.55, topY: 3.6, bottomY: 0 },
  // Hunter's 125-log warehouse shed on east south bank
  { id: 'hunter-warehouse', minX: 4.9, maxX: 7.5, minZ: 5.2, maxZ: 7.4, topY: 2.8, bottomY: 0 },
  // Stone Totem at north-west bridgehead (-2.85, 0, -10.8) so Max crosses repaired bridge to place badge
  { id: 'river-totem', minX: -3.75, maxX: -1.95, minZ: -11.6, maxZ: -10.0, topY: 4.8, bottomY: 0 },
  // Animal sanctuary refuge ledge on north-east shore so Max cannot walk into or behind the trapped animals
  { id: 'north-animal-sanctuary', minX: 0.85, maxX: 14.5, minZ: -14.5, maxZ: -9.55, topY: 5.5, bottomY: 0 },
  // Steep western canyon cliff bordering north-west bridgehead
  { id: 'north-cliff-west', minX: -14.5, maxX: -4.45, minZ: -14.5, maxZ: -9.55, topY: 5.5, bottomY: 0 },
];

export const RIVER_SOLID_OBSTACLES: SolidObstacle[] = [
  { id: 'hunter-npc', x: 3.25, z: 5.25, radius: 0.68 },
  { id: 'south-boulder-sw', x: -12.4, z: 9.8, radius: 0.95 },
  { id: 'south-boulder-se', x: 12.2, z: 9.6, radius: 0.95 },
  { id: 'north-pillar-l', x: -4.2, z: -15.4, radius: 0.78 },
  { id: 'north-pillar-r', x: 4.2, z: -15.4, radius: 0.78 },
];

export function createRiverLogs(): RiverLogItem[] {
  return [
    // 3 Grandes Atados de 100 troncos (300)
    { id: 'log-c-w', kind: 'hundred', value: 100, x: -9.1, y: 0.65, z: -5.3, zoneLabel: 'Isla del oeste', inWater: false, collected: false },
    { id: 'log-c-m', kind: 'hundred', value: 100, x: 0.0, y: -0.22, z: -4.8, zoneLabel: 'Corriente central', inWater: true, collected: false },
    { id: 'log-c-e', kind: 'hundred', value: 100, x: 9.1, y: 0.65, z: -5.3, zoneLabel: 'Isla del este', inWater: false, collected: false },

    // 8 Troncos Individuales (8) -> Total = 308
    { id: 'log-u-01', kind: 'unit', value: 1, x: -8.6, y: 0.25, z: 2.8, zoneLabel: 'Muelle oeste', inWater: false, collected: false },
    { id: 'log-u-02', kind: 'unit', value: 1, x: -4.8, y: -0.22, z: 0.8, zoneLabel: 'Agua oeste', inWater: true, collected: false },
    { id: 'log-u-03', kind: 'unit', value: 1, x: -8.5, y: 0.45, z: -0.9, zoneLabel: 'Roca oeste', inWater: false, collected: false },
    { id: 'log-u-04', kind: 'unit', value: 1, x: -1.7, y: 0.45, z: -0.4, zoneLabel: 'Roca del puente', inWater: false, collected: false },
    { id: 'log-u-05', kind: 'unit', value: 1, x: 4.5, y: -0.22, z: -1.4, zoneLabel: 'Remolino del río', inWater: true, collected: false },
    { id: 'log-u-06', kind: 'unit', value: 1, x: 8.5, y: 0.45, z: -0.8, zoneLabel: 'Roca este', inWater: false, collected: false },
    { id: 'log-u-07', kind: 'unit', value: 1, x: 8.6, y: 0.25, z: 2.8, zoneLabel: 'Muelle este', inWater: false, collected: false },
    { id: 'log-u-08', kind: 'unit', value: 1, x: -4.6, y: -0.22, z: -5.9, zoneLabel: 'Espuma norte', inWater: true, collected: false },
  ];
}

export function computeRiverLogsSummary(logs: RiverLogItem[]) {
  let units = 0;
  let hundreds = 0;
  let foundCount = 0;

  for (const log of logs) {
    if (log.collected) {
      foundCount += 1;
      if (log.kind === 'unit') units += 1;
      else hundreds += 1;
    }
  }

  return {
    units,
    tens: 0,
    hundreds,
    total: hundreds * 100 + units,
    foundCount,
    totalCount: logs.length,
  };
}

export function createRiverScaleState(riverC: number, riverU: number): RiverScaleState {
  return {
    step: 'load',
    warehouseLoaded: false,
    riverLoaded: false,
    riverCollectedC: riverC,
    riverCollectedU: riverU,
    uHunterInBox: false,
    uMaxLogsInBox: 0,
    dCarryInBox: false,
    dHunterInBox: false,
    cHunterInBox: false,
    cMaxBlocksInBox: 0,
    inputBuffer: '',
    sumU: null,
    selectedUnitIndices: [],
    carriedTen: 0,
    resultU: null,
    resultD: null,
    resultC: null,
    hintStep: 0,
    wrongAttempts: 0,
    isShaking: false,
    feedbackText:
      '¡Tira de las dos palancas para bajar los 125 troncos del almacén de Hunter y tus troncos del río al Taller del Puente!',
    feedbackAudioUrl: L2_AUDIO.machineLoad,
    feedbackSpeaker: 'hunter',
    feedbackExpression: 'alegre',
    lastEvent: 'none',
    unlocked: false,
  };
}

export function computeRiverScaleTotal(state: RiverScaleState): number {
  const c = state.resultC ?? 0;
  const d = state.resultD ?? 0;
  const u = state.resultU ?? 0;
  return c * 100 + d * 10 + u;
}

export function isRiverScaleBalanced(state: RiverScaleState): boolean {
  return (
    state.unlocked &&
    state.resultC === 4 &&
    state.resultD === 3 &&
    state.resultU === 3 &&
    computeRiverScaleTotal(state) === LEVEL2_BRIDGE_TARGET
  );
}

export function loadHopperLogs(
  state: RiverScaleState,
  source: 'warehouse' | 'river',
): RiverScaleState {
  if (state.unlocked || state.step !== 'load') return state;

  const collectedTotal = state.riverCollectedC * 100 + state.riverCollectedU;
  if (source === 'river' && collectedTotal < LEVEL2_COLLECT_TARGET) {
    const missing = LEVEL2_COLLECT_TARGET - collectedTotal;
    return {
      ...state,
      isShaking: true,
      feedbackSpeaker: 'hunter',
      feedbackExpression: 'pensativo',
      lastEvent: 'encouragement',
      feedbackText: `Llevas ${collectedTotal} troncos del río. ¡Aún faltan ${missing} por pescar con la Cuerda Mágica!`,
      feedbackAudioUrl: L2_AUDIO.chatSearchHunter,
    };
  }

  const next: RiverScaleState = {
    ...state,
    warehouseLoaded: source === 'warehouse' ? true : state.warehouseLoaded,
    riverLoaded: source === 'river' ? true : state.riverLoaded,
    isShaking: false,
    lastEvent: 'place',
  };

  if (next.warehouseLoaded && next.riverLoaded) {
    next.step = 'add_u';
    next.inputBuffer = '';
    next.feedbackSpeaker = 'hunter';
    next.feedbackExpression = 'alegre';
    next.feedbackText =
      '¡Rampas activadas! Lanza mis 5 troncos sueltos y los 8 de Max hacia la balsa flotante de 10.';
    next.feedbackAudioUrl = L2_AUDIO.machineUnitsIntro;
  } else if (next.warehouseLoaded) {
    next.feedbackSpeaker = 'hunter';
    next.feedbackExpression = 'alegre';
    next.feedbackText =
      '¡Listo! Mis 125 troncos bajaron por la rampa azul. ¡Ahora tira de la palanca dorada de Max!';
    next.feedbackAudioUrl = L2_AUDIO.hopperWarehouseHunter;
  } else {
    next.feedbackSpeaker = 'max';
    next.feedbackExpression = 'feliz';
    next.feedbackText =
      '¡Guau! ¡Mis 308 troncos saltaron a la rampa! ¡Ahora tira de la palanca azul de Hunter!';
    next.feedbackAudioUrl = L2_AUDIO.hopperRiverMax;
  }

  return next;
}

export function moveUnitsToBox(
  state: RiverScaleState,
  source: 'hunter' | 'maxOne' | 'maxAll',
): RiverScaleState {
  if (state.unlocked || state.step !== 'add_u') return state;

  let nextHunter = state.uHunterInBox;
  let nextMax = state.uMaxLogsInBox;

  if (source === 'hunter') {
    if (nextHunter) return state;
    nextHunter = true;
  } else if (source === 'maxOne') {
    if (nextMax >= 8) return state;
    nextMax += 1;
  } else {
    if (nextMax >= 8) return state;
    nextMax = 8;
  }

  const allMoved = nextHunter && nextMax === 8;
  if (allMoved) {
    return {
      ...state,
      uHunterInBox: true,
      uMaxLogsInBox: 8,
      sumU: 13,
      step: 'tie_u',
      isShaking: false,
      hintStep: 0,
      feedbackSpeaker: 'hunter',
      feedbackExpression: 'sorprendido',
      lastEvent: 'place',
      feedbackText:
        '¡Uy, la balsa de 10 se llenó y sobran 3 en la orilla! Pasa tu Lazo Mágico sobre los 10 troncos para amarrar 1 decena.',
      feedbackAudioUrl: L2_AUDIO.machineTieReady,
    };
  }

  return {
    ...state,
    uHunterInBox: nextHunter,
    uMaxLogsInBox: nextMax,
    isShaking: false,
    lastEvent: 'none',
  };
}

export function moveTensToBox(
  state: RiverScaleState,
  source: 'carry' | 'hunter',
): RiverScaleState {
  if (state.unlocked || state.step !== 'add_d') return state;
  const nextCarry = source === 'carry' ? true : state.dCarryInBox;
  const nextHunter = source === 'hunter' ? true : state.dHunterInBox;
  if (nextCarry === state.dCarryInBox && nextHunter === state.dHunterInBox) return state;

  const allMoved = nextCarry && nextHunter;
  return {
    ...state,
    dCarryInBox: nextCarry,
    dHunterInBox: nextHunter,
    isShaking: false,
    lastEvent: allMoved ? 'place' : 'none',
    feedbackSpeaker: allMoved ? 'hunter' : state.feedbackSpeaker,
    feedbackExpression: allMoved ? 'alegre' : state.feedbackExpression,
    feedbackText: allMoved
      ? '¡Pasarela lista! Cuenta cuántos atados de Decena juntaste y clava el número en el puente.'
      : state.feedbackText,
    feedbackAudioUrl: allMoved ? L2_AUDIO.machineTensCount : state.feedbackAudioUrl,
  };
}

export function moveHundredsToBox(
  state: RiverScaleState,
  source: 'hunter' | 'maxOne' | 'maxAll',
): RiverScaleState {
  if (state.unlocked || state.step !== 'add_c') return state;
  let nextHunter = state.cHunterInBox;
  let nextMax = state.cMaxBlocksInBox;

  if (source === 'hunter') {
    if (nextHunter) return state;
    nextHunter = true;
  } else if (source === 'maxOne') {
    if (nextMax >= 3) return state;
    nextMax += 1;
  } else {
    if (nextMax >= 3) return state;
    nextMax = 3;
  }

  const allMoved = nextHunter && nextMax === 3;
  return {
    ...state,
    cHunterInBox: nextHunter,
    cMaxBlocksInBox: nextMax,
    isShaking: false,
    lastEvent: allMoved ? 'place' : 'none',
    feedbackSpeaker: allMoved ? 'max' : state.feedbackSpeaker,
    feedbackExpression: allMoved ? 'feliz' : state.feedbackExpression,
    feedbackText: allMoved
      ? '¡Mira esos pilares gigantes! Cuenta cuántos bloques de Centena armamos y clava el último número.'
      : state.feedbackText,
    feedbackAudioUrl: allMoved ? L2_AUDIO.machineHundredsCount : state.feedbackAudioUrl,
  };
}

export function appendMachineDigit(state: RiverScaleState, digit: string): RiverScaleState {
  if (state.unlocked) return state;
  if (!/^[0-9]$/.test(digit)) return state;
  return {
    ...state,
    inputBuffer: digit,
    isShaking: false,
  };
}

export function backspaceMachineInput(state: RiverScaleState): RiverScaleState {
  if (state.unlocked || state.inputBuffer.length === 0) return state;
  return {
    ...state,
    inputBuffer: state.inputBuffer.slice(0, -1),
    isShaking: false,
  };
}

export function clearMachineInput(state: RiverScaleState): RiverScaleState {
  if (state.unlocked) return state;
  return {
    ...state,
    inputBuffer: '',
    isShaking: false,
  };
}

export function submitMachineAnswer(state: RiverScaleState): RiverScaleState {
  if (state.unlocked || state.inputBuffer.trim() === '') return state;
  const value = Number.parseInt(state.inputBuffer, 10);
  if (Number.isNaN(value)) return state;

  if (state.step === 'confirm_u') {
    if (value === 3) {
      return {
        ...state,
        step: 'add_d',
        resultU: 3,
        inputBuffer: '',
        isShaking: false,
        hintStep: 0,
        feedbackSpeaker: 'hunter',
        feedbackExpression: 'alegre',
        lastEvent: 'place',
        feedbackText:
          '¡Clavado! Quedaron 3 troncos sueltos. Ahora baja con la grúa el atado que llevaste y mis 2 atados verdes para la pasarela.',
        feedbackAudioUrl: L2_AUDIO.machineTensIntro,
      };
    }
    return {
      ...state,
      wrongAttempts: state.wrongAttempts + 1,
      isShaking: true,
      inputBuffer: '',
      feedbackSpeaker: 'hunter',
      feedbackExpression: 'pensativo',
      lastEvent: 'encouragement',
      feedbackText: `Pusiste ${value}, pero cuenta con calma los troncos sueltos que quedaron fuera de la balsa de 10.`,
      feedbackAudioUrl: L2_AUDIO.machineErrCountAgain,
    };
  }

  if (state.step === 'add_d') {
    if (!state.dCarryInBox || !state.dHunterInBox) {
      return {
        ...state,
        isShaking: true,
        inputBuffer: '',
        feedbackSpeaker: 'hunter',
        feedbackExpression: 'pensativo',
        lastEvent: 'encouragement',
        feedbackText: '¡Primero baja el atado que llevaste y mis 2 atados verdes a la pasarela para contarlos juntos!',
        feedbackAudioUrl: L2_AUDIO.machineErrNeedMove,
      };
    }
    if (value === 3) {
      return {
        ...state,
        step: 'add_c',
        resultD: 3,
        inputBuffer: '',
        isShaking: false,
        hintStep: 0,
        feedbackSpeaker: 'max',
        feedbackExpression: 'feliz',
        lastEvent: 'place',
        feedbackText:
          '¡Pasarela firme con 3 decenas! Ahora bajemos con la grúa tu bloque gigante y mis 3 bloques de Centena para los pilares.',
        feedbackAudioUrl: L2_AUDIO.machineHundredsIntro,
      };
    }
    const forgotCarry = value === 2;
    return {
      ...state,
      wrongAttempts: state.wrongAttempts + 1,
      isShaking: true,
      inputBuffer: '',
      feedbackSpeaker: 'hunter',
      feedbackExpression: forgotCarry ? 'sorprendido' : 'pensativo',
      lastEvent: 'encouragement',
      feedbackText: forgotCarry
        ? '¡Ojo! Recuerda sumar el 1 atado que llevaste desde las unidades con los 2 de Hunter.'
        : 'Cuenta con calma cuántos atados de Decena hay juntos en la pasarela.',
      feedbackAudioUrl: forgotCarry ? L2_AUDIO.machineErrForgotCarry : L2_AUDIO.machineErrCountAgain,
    };
  }

  if (state.step === 'add_c') {
    if (!state.cHunterInBox || state.cMaxBlocksInBox < 3) {
      return {
        ...state,
        isShaking: true,
        inputBuffer: '',
        feedbackSpeaker: 'hunter',
        feedbackExpression: 'pensativo',
        lastEvent: 'encouragement',
        feedbackText: '¡Primero coloca todos los bloques de Centena sobre la base del puente para contarlos!',
        feedbackAudioUrl: L2_AUDIO.machineErrNeedMove,
      };
    }
    if (value === 4) {
      return {
        ...state,
        step: 'complete',
        resultC: 4,
        inputBuffer: '',
        isShaking: false,
        hintStep: 0,
        unlocked: true,
        feedbackSpeaker: 'hunter',
        feedbackExpression: 'riendo',
        lastEvent: 'victory',
        feedbackText:
          '¡Bravo, Max! ¡125 + 308 = 433 troncos firmes! ¡El puente del cañón quedó completado!',
        feedbackAudioUrl: L2_AUDIO.machineSolved,
      };
    }
    return {
      ...state,
      wrongAttempts: state.wrongAttempts + 1,
      isShaking: true,
      inputBuffer: '',
      feedbackSpeaker: 'hunter',
      feedbackExpression: 'pensativo',
      lastEvent: 'encouragement',
      feedbackText: 'Cuenta con calma cuántos bloques grandes de Centena juntaste sobre los pilares.',
      feedbackAudioUrl: L2_AUDIO.machineErrCountAgain,
    };
  }

  return state;
}

export function toggleSelectUnitLog(state: RiverScaleState, index: number): RiverScaleState {
  if (state.unlocked || state.step !== 'tie_u' || index < 0 || index >= 13) return state;
  const exists = state.selectedUnitIndices.includes(index);
  let nextSelected: number[];
  if (exists) {
    nextSelected = state.selectedUnitIndices.filter((i) => i !== index);
  } else {
    if (state.selectedUnitIndices.length >= 10) return state;
    nextSelected = [...state.selectedUnitIndices, index];
  }
  return {
    ...state,
    selectedUnitIndices: nextSelected,
    isShaking: false,
  };
}

export function addUnitToLassoSelection(state: RiverScaleState, index: number): RiverScaleState {
  if (state.unlocked || state.step !== 'tie_u' || index < 0 || index >= 13) return state;
  if (state.selectedUnitIndices.includes(index) || state.selectedUnitIndices.length >= 10) return state;
  return {
    ...state,
    selectedUnitIndices: [...state.selectedUnitIndices, index],
    isShaking: false,
  };
}

export function selectTenUnitsAuto(state: RiverScaleState): RiverScaleState {
  if (state.unlocked || state.step !== 'tie_u') return state;
  return {
    ...state,
    selectedUnitIndices: Array.from({ length: 10 }, (_, i) => i),
    isShaking: false,
  };
}

export function tieSelectedUnitsToTen(state: RiverScaleState): RiverScaleState {
  if (state.unlocked || state.step !== 'tie_u') return state;
  if (state.selectedUnitIndices.length !== 10) {
    return {
      ...state,
      wrongAttempts: state.wrongAttempts + 1,
      isShaking: true,
      feedbackSpeaker: 'hunter',
      feedbackExpression: 'pensativo',
      lastEvent: 'encouragement',
      feedbackText: `Seleccionaste ${state.selectedUnitIndices.length} troncos. Pasa el lazo por los 10 troncos de la balsa para amarrar 1 atado de Decena.`,
      feedbackAudioUrl: L2_AUDIO.machineErrNeedTie,
    };
  }
  return {
    ...state,
    step: 'confirm_u',
    selectedUnitIndices: [],
    carriedTen: 1,
    inputBuffer: '',
    isShaking: false,
    hintStep: 0,
    feedbackSpeaker: 'max',
    feedbackExpression: 'feliz',
    lastEvent: 'tied',
    feedbackText:
      '¡Yuju! Amarré 10 troncos y la grúa subió 1 atado a las Decenas. ¡Clava en el puente cuántos troncos sueltos quedaron!',
    feedbackAudioUrl: L2_AUDIO.machineTiedMax,
  };
}

export function verifyOrAdvanceRiverHint(state: RiverScaleState): RiverScaleState {
  if (state.unlocked) return state;
  const nextHint = state.hintStep < 3 ? ((state.hintStep + 1) as 1 | 2 | 3) : 3;

  if (state.step === 'load') {
    return {
      ...state,
      hintStep: nextHint,
      feedbackSpeaker: 'hunter',
      feedbackExpression: 'alegre',
      lastEvent: 'hint',
      feedbackText:
        'Pulsa los dos botones de tolva para echar los 125 troncos de Hunter y los 308 de Max en la Máquina Sumadora.',
      feedbackAudioUrl: L2_AUDIO.machineLoad,
    };
  }

  if (state.step === 'add_u') {
    return {
      ...state,
      hintStep: nextHint,
      feedbackSpeaker: 'hunter',
      feedbackExpression: LEVEL2_HINTS[nextHint].expression,
      lastEvent: 'hint',
      feedbackText:
        'Baja los 5 troncos de Hunter y los 8 troncos de Max al cajón para ver cuántos se juntan.',
      feedbackAudioUrl: L2_AUDIO.machineUnitsIntro,
    };
  }

  if (state.step === 'tie_u') {
    if (nextHint === 3) {
      return {
        ...state,
        hintStep: 3,
        selectedUnitIndices: Array.from({ length: 10 }, (_, i) => i),
        feedbackSpeaker: 'hunter',
        feedbackExpression: 'riendo',
        lastEvent: 'hint',
        feedbackText:
          '¡Ya quedaron marcados los 10 troncos! Ahora pulsa "Amarrar 10 con Cuerda → Llevo 1".',
        feedbackAudioUrl: L2_AUDIO.machineTieReady,
      };
    }
    return {
      ...state,
      hintStep: nextHint,
      feedbackSpeaker: 'hunter',
      feedbackExpression: LEVEL2_HINTS[nextHint].expression,
      lastEvent: 'hint',
      feedbackText:
        'Marca los 10 troncos del grupo dorado (o pulsa "Marcar grupo de 10") y amárralos con la Cuerda Mágica.',
      feedbackAudioUrl: L2_AUDIO.machineTieReady,
    };
  }

  if (state.step === 'confirm_u') {
    return {
      ...state,
      hintStep: nextHint,
      feedbackSpeaker: 'hunter',
      feedbackExpression: LEVEL2_HINTS[nextHint].expression,
      lastEvent: 'hint',
      feedbackText:
        'Mira el cajón: atamos 10 en un atado y quedaron 3 troncos sueltos sin atar. Elige el número 3.',
      feedbackAudioUrl: L2_AUDIO.machineErrCountAgain,
    };
  }

  if (state.step === 'add_d') {
    return {
      ...state,
      hintStep: nextHint,
      feedbackSpeaker: 'hunter',
      feedbackExpression: LEVEL2_HINTS[nextHint].expression,
      lastEvent: 'hint',
      feedbackText:
        'Baja al cajón el 1 atado que llevaste + los 2 atados de Hunter. ¿Cuántos atados hay juntos?',
      feedbackAudioUrl: L2_AUDIO.machineErrForgotCarry,
    };
  }

  return {
    ...state,
    hintStep: nextHint,
    feedbackSpeaker: 'hunter',
    feedbackExpression: LEVEL2_HINTS[nextHint].expression,
    lastEvent: 'hint',
    feedbackText:
      'Coloca 1 bloque de cien de Hunter + 3 bloques de cien de Max en la base. ¿Cuántos bloques de Centena son?',
    feedbackAudioUrl: L2_AUDIO.machineErrCountAgain,
  };
}

export function isOnDryRiverGround(
  x: number,
  z: number,
  y: number,
  bridgeBuilt: boolean,
): boolean {
  if (z >= 3.35 && z <= 14.5 && x >= -13.8 && x <= 13.8) return true;
  if (bridgeBuilt && z <= -9.8 && z >= -12.6 && x >= -4.5 && x <= 1.2) return true;
  if (bridgeBuilt && Math.abs(x) <= 2.15 && z >= -10.5 && z <= 3.7) return true;
  for (const p of RIVER_PLATFORMS) {
    if (x >= p.minX - 0.15 && x <= p.maxX + 0.15 && z >= p.minZ - 0.15 && z <= p.maxZ + 0.15) {
      if (y >= p.topY - 0.45) return true;
    }
  }
  return false;
}

export function getRiverFloorY(
  x: number,
  z: number,
  prevY: number,
  bridgeBuilt: boolean,
): { floorY: number; inRiverWater: boolean } {
  let highestY = -10;

  if (z >= 3.35 && z <= 14.5 && Math.abs(x) <= 14.2) {
    highestY = Math.max(highestY, 0);
  }
  if (bridgeBuilt && z <= -9.8 && z >= -12.6 && x >= -4.5 && x <= 1.2) {
    highestY = Math.max(highestY, 0);
  }
  if (bridgeBuilt && Math.abs(x) <= 2.1 && z >= -10.4 && z <= 3.6) {
    highestY = Math.max(highestY, 0.25);
  }

  for (const p of RIVER_PLATFORMS) {
    if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) {
      if (prevY >= p.topY - 0.42 && p.topY > highestY) {
        highestY = p.topY;
      }
    }
  }

  if (highestY > -5) {
    return { floorY: highestY, inRiverWater: false };
  }

  return { floorY: -0.45, inRiverWater: true };
}

export function resolveRiverCollisions(
  nextX: number,
  nextZ: number,
  playerRadius: number,
  bridgeBuilt: boolean,
  playerY = 0,
): { x: number; z: number } {
  // Before the 433-log bridge is built, Max is strictly blocked south of z=-7.6 so the north shore & animals are 100% isolated.
  // Once built, the back canyon cliff encloses the north plaza at z=-12.2 so nobody can circle behind the animals or cave.
  const minZ = bridgeBuilt ? -12.2 : -7.6;
  let x = Math.max(-13.7, Math.min(13.7, nextX));
  let z = Math.max(minZ, Math.min(14.0, nextZ));

  for (const box of RIVER_SOLID_BOXES) {
    if (playerY >= box.topY - 0.3) continue;
    const minX = box.minX - playerRadius;
    const maxX = box.maxX + playerRadius;
    const bMinZ = box.minZ - playerRadius;
    const bMaxZ = box.maxZ + playerRadius;

    if (x > minX && x < maxX && z > bMinZ && z < bMaxZ) {
      const penL = x - minX;
      const penR = maxX - x;
      const penT = z - bMinZ;
      const penB = bMaxZ - z;
      const m = Math.min(penL, penR, penT, penB);
      if (m === penL) x = minX;
      else if (m === penR) x = maxX;
      else if (m === penT) z = bMinZ;
      else z = bMaxZ;
    }
  }

  for (const obs of RIVER_SOLID_OBSTACLES) {
    const dx = x - obs.x;
    const dz = z - obs.z;
    const dist = Math.hypot(dx, dz);
    const minDist = obs.radius + playerRadius;
    if (dist < minDist) {
      if (dist < 0.0001) {
        z = obs.z + minDist;
      } else {
        const push = minDist / dist;
        x = obs.x + dx * push;
        z = obs.z + dz * push;
      }
    }
  }

  return { x, z };
}

export function findLassoTargetsInRange(
  logs: RiverLogItem[],
  playerX: number,
  playerZ: number,
  maxRange = 9.0,
): Array<{ log: RiverLogItem; dist: number }> {
  return logs
    .filter((l) => !l.collected)
    .map((l) => ({ log: l, dist: Math.hypot(l.x - playerX, l.z - playerZ) }))
    .filter((item) => item.dist <= maxRange)
    .sort((a, b) => a.dist - b.dist);
}

export function getLogKindLabel(kind: RiverLogKind): string {
  return kind === 'hundred' ? 'Atado de 100 troncos' : 'Tronco suelto (1)';
}

/** Exact measured duration of `public/assets/audio/l2-machine-solved.wav` (10.44 s). */
export const LEVEL2_SOLVED_AUDIO_DURATION_MS = 10_440;
export const LEVEL2_FAREWELL_POST_VOICE_DELAY_MS = 900;

export function getLevel2FarewellFallbackDelayMs(muted: boolean): number {
  return muted ? 3000 : LEVEL2_SOLVED_AUDIO_DURATION_MS + 6000;
}

