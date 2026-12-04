import { useCallback, useEffect, useRef, useState } from 'react';
import { CaveLightsGuideModal } from './components/CaveLightsVisualGuide';
import { CaveMapModal } from './components/CaveMapModal';
import { CharacterAvatar } from './components/CharacterAvatar';
import { DialogueBar } from './components/DialogueBar';
import { ExtractionTankModal } from './components/ExtractionTankModal';
import { FarewellVideoModal } from './components/FarewellVideoModal';
import { GameCanvas, type GameCanvasBridge, type VirtualInputState } from './components/GameCanvas';
import { GameHud } from './components/GameHud';
import { GateBadgeModal } from './components/GateBadgeModal';
import { MagicBasketModal, MeadowEqualGroupsModal } from './components/MeadowEqualGroupsModal';
import { MeadowMapModal } from './components/MeadowMapModal';
import { OakDivisionModal } from './components/OakDivisionModal';
import { OakMapModal } from './components/OakMapModal';
import { PauseModal } from './components/PauseModal';
import { RiverBalanceModal } from './components/RiverBalanceModal';
import { SortingMachineModal } from './components/SortingMachineModal';
import { TitleOverlay } from './components/TitleOverlay';
import { VictorySummaryModal } from './components/VictorySummaryModal';
import { VirtualControls } from './components/VirtualControls';
import { audioEngine } from './game/audioEngine';
import {
  addUnitToLassoSelection,
  appendMachineDigit,
  backspaceMachineInput,
  buildHunterChatDialogue,
  computeRiverLogsSummary,
  createRiverLogs,
  createRiverScaleState,
  getLevel2FarewellFallbackDelayMs,
  INITIAL_LEVEL2_DIALOGUES,
  L2_AUDIO,
  LEVEL2_COLLECT_TARGET,
  LEVEL2_FAREWELL_POST_VOICE_DELAY_MS,
  LEVEL2_HINTS,
  loadHopperLogs,
  moveHundredsToBox,
  moveTensToBox,
  moveUnitsToBox,
  selectTenUnitsAuto,
  submitMachineAnswer,
  tieSelectedUnitsToTen,
  toggleSelectUnitLog,
  verifyOrAdvanceRiverHint,
  VICTORY_LEVEL2_DIALOGUES,
} from './game/level2Rules';
import {
  answerUnderstandUnits,
  buildLunaChatDialogue,
  clearTankResultDigit,
  computeLeversSummary,
  createCaveLevers,
  createCaveSecrets,
  createExtractionTankState,
  extractFromTank,
  getLevel3FarewellFallbackDelayMs,
  INITIAL_LEVEL3_DIALOGUES,
  L3_AUDIO,
  L3_COLLECT_TOTAL_GOAL,
  L3_LUNA_INITIAL_POS,
  L3_SPAWN_POS,
  LEVEL3_FAREWELL_POST_VOICE_DELAY_MS,
  openCaveStation,
  returnToTankFromFunnel,
  revealTankFrostWithLantern,
  selectTankResultCol,
  setTankResultDigit,
  shatterHundredBoxOnAnvil,
  shatterTenBarOnAnvil,
  shouldWaitForLevel3VictoryVoice,
  submitTankVerification,
  syncTankCollection,
  triggerManualTankHint,
  VICTORY_LEVEL3_DIALOGUES,
} from './game/level3Rules';
import {
  addFoodToStationBin,
  adjustMagicBasketBin,
  buildLulaChatDialogue,
  computeMeadowFoodSummary,
  createMeadowFoods,
  createMeadowState,
  getLevel4FarewellFallbackDelayMs,
  getMeadowReadyAudioUrl,
  INITIAL_LEVEL4_DIALOGUES,
  L4_AUDIO,
  L4_LULA_INITIAL_POS,
  L4_SPAWN_POS,
  LEVEL4_FAREWELL_POST_VOICE_DELAY_MS,
  MEADOW_STATIONS,
  moveFoodBetweenStationBins,
  openMeadowStation,
  removeFoodFromStationBin,
  shouldWaitForLevel4VictoryVoice,
  syncMeadowCollection,
  triggerManualMeadowHint,
  updateMagicBasketCompartments,
  verifyMeadowStationGroups,
  VICTORY_LEVEL4_DIALOGUES,
} from './game/level4Rules';
import {
  activateOakElevator,
  buildSimbaChatDialogue,
  clearCutMarks,
  createInitialOakElevators,
  createOakState,
  evaluateSimbaContextEvent,
  formatUnits,
  getOakCelebrationDialogue,
  getOakElevatorY,
  INITIAL_LEVEL5_DIALOGUES,
  installOakPieceOnRefuge,
  interactWithPantryChest,
  L5_AUDIO,
  L5_MISSION_CARD,
  L5_SIMBA_INITIAL_POS,
  L5_SPAWN_POS,
  moveCutMark,
  OAK_ELEVATORS,
  OAK_STATIONS,
  openOakRound,
  performMagicSawCut,
  pickupOakWorkbenchPieces,
  restoreOakBeam,
  SIMBA_ALL_MISSIONS_COMPLETE_DIALOGUE,
  SIMBA_REMAINDER_DISCOVERY_DIALOGUE,
  toggleCutMark,
  triggerOakHint,
  VICTORY_LEVEL5_DIALOGUES,
} from './game/level5Rules';
import {
  loadProgress,
  recordLevelCompletion,
  saveProgress,
  type PlayerProgress,
} from './game/progressStore';
import {
  buildNalaChatDialogue,
  computeSeedsSummary,
  createInitialSeeds,
  createMachineState,
  fuseTenTensToFlor,
  fuseTenUnitsToBrote,
  HINT_MESSAGES,
  INITIAL_DIALOGUES,
  L1_AUDIO,
  placeSeedInTube,
  TARGET_TOTAL,
  ungroupHundredToTenTens,
  verifyOrAdvanceHint,
  VICTORY_DIALOGUE_LINES,
} from './game/mathRules';
import { resolveAssetUrl } from './game/assetUrl';
import { getInitialPortraits, loadCharacterPortraits, type PortraitMap } from './game/portraitCropping';
import type {
  CaveLeverItem,
  CaveSecretAlcove,
  DialogueLine,
  ExtractionTankState,
  GamePhase,
  HudSnapshot,
  LevelId,
  LulaContextEventType,
  LunaContextEventType,
  MachineState,
  MeadowFoodPickup,
  MeadowState,
  MeadowStationId,
  OakElevatorId,
  OakElevatorState,
  OakRoundId,
  OakState,
  RiverLogItem,
  RiverScaleState,
  SeedItem,
  SeedKind,
  SimbaContextEventType,
} from './game/types';

function getInitialLevel(): LevelId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('level') === '5') return 5;
    if (params.get('level') === '4') return 4;
    if (params.get('level') === '3') return 3;
    if (params.get('level') === '2') return 2;
  }
  return 1;
}

function getInitialPhase(): GamePhase {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      if ((params.get('level') === '1' || !params.get('level')) && params.get('intro') === '1') {
        return 'intro_video';
      }
      if ((params.get('level') === '1' || !params.get('level')) && params.get('farewell') === '1') {
        return 'farewell_video';
      }
      if ((params.get('level') === '1' || !params.get('level')) && params.get('gate') === '1') {
        return 'gate';
      }
      if (params.get('ready') === '1') {
        return 'mission_intro';
      }
      if (params.get('level') === '2' && params.get('farewell') === '1') return 'farewell_video';
      if (params.get('level') === '2' && params.get('final_sum') === '1') return 'machine';
      if (params.get('level') === '2' && params.get('gate') === '1') return 'gate';
      if (params.get('level') === '3' && params.get('farewell') === '1') return 'farewell_video';
      if (params.get('level') === '3' && params.get('gate') === '1') return 'gate';
      if (params.get('level') === '3' && params.get('tank') === '1') return 'machine';
      if (params.get('level') === '4' && params.get('farewell') === '1') return 'farewell_video';
      if (params.get('level') === '4' && params.get('gate') === '1') return 'gate';
      if (params.get('level') === '4' && params.get('station')) return 'machine';
      if (params.get('level') === '5' && params.get('farewell') === '1') return 'farewell_video';
      if (params.get('level') === '5' && params.get('gate') === '1') return 'gate';
      if (params.get('level') === '5' && params.get('modal') === '1') return 'machine';
      return 'playing';
    }
  }
  return 'title';
}

function buildCompletedRoundPieces(sp: (typeof OAK_STATIONS)[number]) {
  const pieces = Array.from({ length: sp.requiredPieces }, (_, i) => ({
    id: `r${sp.id}-p${i}`,
    length: sp.expectedPieceLength,
    status: 'installed' as const,
  }));
  if (sp.expectedRemainder > 0) {
    pieces.push({
      id: `r${sp.id}-p${sp.requiredPieces}`,
      length: sp.expectedRemainder,
      status: 'pantry' as const,
    } as never);
  }
  return pieces;
}

function buildExpectedCutMarks(sp: (typeof OAK_STATIONS)[number]): number[] {
  const marks: number[] = [];
  for (let i = 1; i <= sp.requiredPieces - (sp.expectedRemainder > 0 ? 0 : 1); i++) {
    const pos = i * sp.expectedPieceLength;
    if (pos < sp.beamLength) marks.push(pos);
  }
  return marks;
}

function createInitialOakStateForBoot(): OakState {
  let state = createOakState();
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && params.get('level') === '5') {
      const roundParam = Number(params.get('round'));
      const allRounds = params.get('allrounds') === '1' || params.get('gate') === '1';
      if (allRounds) {
        const nextRounds = { ...state.rounds };
        ([1, 2, 3, 4] as OakRoundId[]).forEach((rid) => {
          const sp = OAK_STATIONS.find((s) => s.id === rid)!;
          nextRounds[rid] = {
            ...nextRounds[rid],
            phase: 'completed',
            cutMarks: buildExpectedCutMarks(sp),
            hasCut: true,
            pieces: buildCompletedRoundPieces(sp),
            installedSlots: new Array(sp.requiredPieces).fill(sp.expectedPieceLength),
            pantryStoredUnits: sp.expectedRemainder,
            pantryDoorOpen: false,
            completed: true,
            unlocked: true,
          };
        });
        state = {
          ...state,
          activeRoundId: 4,
          rounds: nextRounds,
          sawIndicator: 'green',
          allCompleted: true,
          gateUnlocked: false,
        };
      } else if (roundParam >= 1 && roundParam <= 4) {
        const nextRounds = { ...state.rounds };
        for (let r = 1; r < roundParam; r++) {
          const rid = r as OakRoundId;
          const sp = OAK_STATIONS.find((s) => s.id === rid)!;
          nextRounds[rid] = {
            ...nextRounds[rid],
            phase: 'completed',
            cutMarks: buildExpectedCutMarks(sp),
            hasCut: true,
            pieces: buildCompletedRoundPieces(sp),
            installedSlots: new Array(sp.requiredPieces).fill(sp.expectedPieceLength),
            pantryStoredUnits: sp.expectedRemainder,
            pantryDoorOpen: false,
            completed: true,
            unlocked: true,
          };
        }
        nextRounds[roundParam as OakRoundId] = {
          ...nextRounds[roundParam as OakRoundId],
          unlocked: true,
        };
        state = openOakRound({ ...state, rounds: nextRounds }, roundParam as OakRoundId);
      }
    }
  }
  return state;
}

function createInitialOakElevatorsForBoot(): Record<OakElevatorId, OakElevatorState> {
  const elevs = createInitialOakElevators();
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (
      params.get('autostart') === '1' &&
      params.get('level') === '5' &&
      (params.get('round') === '4' || params.get('allrounds') === '1')
    ) {
      return {
        elev12: { ...elevs.elev12, unlocked: true },
        elev23: { ...elevs.elev23, unlocked: true },
        elev34: { ...elevs.elev34, unlocked: true },
      };
    }
  }
  return elevs;
}

function getInitialBasketOpen(): boolean {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    return (
      params.get('level') === '4' &&
      params.get('autostart') === '1' &&
      params.get('basket') === '1'
    );
  }
  return false;
}

function createInitialCaveLeversForBoot(): CaveLeverItem[] {
  const levers = createCaveLevers();
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && params.get('level') === '3' && params.get('tank') === '1') {
      return levers.map((l) => ({ ...l, activated: true, fogCleared: true, collected: true }));
    }
  }
  return levers;
}

function createInitialMeadowFoodsForBoot(): MeadowFoodPickup[] {
  const foods = createMeadowFoods();
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && params.get('level') === '4') {
      const stationParam = Number(params.get('station'));
      const allFood = params.get('allfood') === '1' || params.get('gate') === '1';
      if (allFood) {
        return foods.map((f) => ({ ...f, collected: true }));
      }
      if (stationParam >= 1 && stationParam <= 4) {
        return foods.map((f) =>
          f.stationId === stationParam ? { ...f, collected: true } : f,
        );
      }
    }
  }
  return foods;
}

function createInitialMeadowStateForBoot(foods: readonly MeadowFoodPickup[]): MeadowState {
  let state = syncMeadowCollection(createMeadowState(), foods);
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && params.get('level') === '4') {
      const stationParam = Number(params.get('station'));
      if (stationParam >= 1 && stationParam <= 4) {
        state = openMeadowStation(state, stationParam as MeadowStationId);
      }
      if (params.get('basket') === '1') {
        state = { ...state, basketUnlocked: true };
      }
      if (params.get('gate') === '1') {
        const completedStations = { ...state.stations };
        for (const spot of MEADOW_STATIONS) {
          completedStations[spot.id] = {
            ...completedStations[spot.id],
            bins: new Array(spot.groupCount).fill(spot.targetPerGroup),
            completed: true,
            showMultiplication: true,
          };
        }
        state = {
          ...state,
          stations: completedStations,
          allCompleted: true,
          basketUnlocked: true,
        };
      }
    }
  }
  return state;
}

function buildInitialHud(level: LevelId, phase: GamePhase): HudSnapshot {
  if (level === 5) {
    const oak = createInitialOakStateForBoot();
    const elevs = createInitialOakElevatorsForBoot();
    const doneList: [boolean, boolean, boolean, boolean] = [
      oak.rounds[1].completed,
      oak.rounds[2].completed,
      oak.rounds[3].completed,
      oak.rounds[4].completed,
    ];
    const doneCount = doneList.filter(Boolean).length;
    const isRound4 = oak.activeRoundId === 4 && !oak.allCompleted;
    return {
      level: 5,
      phase,
      collectedUnits: doneCount,
      collectedTens: 0,
      collectedHundreds: 0,
      collectedTotal: doneCount,
      seedsFoundCount: doneCount,
      seedsTotalCount: 4,
      sniffCooldown: 0,
      sniffActive: false,
      nearInteractable: null,
      elapsedSeconds: 0,
      sniffCount: 0,
      gateProgress: 0,
      sniffMarkers: [],
      playerX: isRound4 || oak.allCompleted ? 0 : L5_SPAWN_POS.x,
      playerY: isRound4 ? 9.6 : 0,
      playerZ: isRound4 ? 5.8 : oak.allCompleted ? 4.6 : L5_SPAWN_POS.z,
      playerYaw: 0,
      remainingSeeds: [],
      oakFloor: isRound4 ? 4 : 1,
      oakRoundsDone: doneList,
      oakActiveRound: oak.activeRoundId,
      oakAllCompleted: oak.allCompleted,
      oakSawIndicator: oak.sawIndicator,
      oakStaircaseGrown: oak.staircaseGrown,
      oakCarryingUnits: oak.carryingUnits,
      oakCarryingCount: oak.carryingCount,
      oakCarryingKind: oak.carryingKind,
      oakRoundInstalled: [
        oak.rounds[1].installedSlots.filter((s) => s !== null).length,
        oak.rounds[2].installedSlots.filter((s) => s !== null).length,
        oak.rounds[3].installedSlots.filter((s) => s !== null).length,
        oak.rounds[4].installedSlots.filter((s) => s !== null).length,
      ],
      oakRoundRequired: [
        OAK_STATIONS[0].requiredPieces,
        OAK_STATIONS[1].requiredPieces,
        OAK_STATIONS[2].requiredPieces,
        OAK_STATIONS[3].requiredPieces,
      ],
      oakRoundPhases: [
        oak.rounds[1].phase,
        oak.rounds[2].phase,
        oak.rounds[3].phase,
        oak.rounds[4].phase,
      ],
      oakPantryStoredUnits: oak.rounds[4].pantryStoredUnits,
      oakPantryDoorOpen: oak.rounds[4].pantryDoorOpen,
      simbaX: L5_SIMBA_INITIAL_POS.x,
      simbaY: L5_SIMBA_INITIAL_POS.y,
      simbaZ: L5_SIMBA_INITIAL_POS.z,
      oakElevatorsUnlocked: [elevs.elev12.unlocked, elevs.elev23.unlocked, elevs.elev34.unlocked],
    };
  }
  if (level === 4) {
    const initialFoods = createInitialMeadowFoodsForBoot();
    const summary = computeMeadowFoodSummary(initialFoods);
    return {
      level: 4,
      phase,
      collectedUnits: summary.carrots,
      collectedTens: summary.apples,
      collectedHundreds: summary.berries,
      collectedTotal: summary.totalCollected,
      seedsFoundCount: summary.foundCount,
      seedsTotalCount: summary.totalCount,
      sniffCooldown: 0,
      sniffActive: false,
      nearInteractable: null,
      elapsedSeconds: 0,
      sniffCount: 0,
      gateProgress: 0,
      sniffMarkers: [],
      playerX: L4_SPAWN_POS.x,
      playerY: L4_SPAWN_POS.y,
      playerZ: L4_SPAWN_POS.z,
      playerYaw: L4_SPAWN_POS.yaw,
      meadowCarrots: summary.carrots,
      meadowApples: summary.apples,
      meadowBerries: summary.berries,
      meadowSeeds: summary.seeds,
      meadowStationsDone: [false, false, false, false],
      meadowAllCompleted: false,
      meadowExploredPath: [{ x: L4_SPAWN_POS.x, z: L4_SPAWN_POS.z }],
      lulaX: L4_LULA_INITIAL_POS.x,
      lulaZ: L4_LULA_INITIAL_POS.z,
      remainingSeeds: initialFoods
        .filter((f) => !f.collected)
        .map((f) => ({
          id: f.id,
          kind: f.kind,
          x: f.x,
          z: f.z,
          zoneLabel: f.zoneLabel,
          sniffed: true,
        })),
    };
  }
  if (level === 3) {
    const initialLevers = createInitialCaveLeversForBoot();
    const summary = computeLeversSummary(initialLevers);
    return {
      level: 3,
      phase,
      collectedUnits: summary.units,
      collectedTens: summary.tens,
      collectedHundreds: summary.hundreds,
      collectedTotal: summary.collectedTotal,
      seedsFoundCount: summary.collectedCount,
      seedsTotalCount: summary.totalCount,
      sniffCooldown: 0,
      sniffActive: false,
      nearInteractable: null,
      elapsedSeconds: 0,
      sniffCount: 0,
      gateProgress: 0,
      sniffMarkers: [],
      playerX: L3_SPAWN_POS.x,
      playerY: L3_SPAWN_POS.y,
      playerZ: L3_SPAWN_POS.z,
      playerYaw: L3_SPAWN_POS.yaw,
      remainingSeeds: initialLevers
        .filter((l) => !l.collected)
        .map((l) => ({
          id: l.id,
          kind: l.kind,
          x: l.x,
          z: l.z,
          zoneLabel: l.zoneLabel,
          sniffed: true,
        })),
      caveStage: summary.readyToSolve ? 4 : 1,
      caveReadyToSolve: summary.readyToSolve,
      recoveredLights: 0,
      caveStage1Done: false,
      caveStage2Done: false,
      caveStage3Done: false,
      caveSecretsFound: 0,
      caveSecretsTotal: 2,
      caveExploredPath: [{ x: L3_SPAWN_POS.x, z: L3_SPAWN_POS.z }],
      lunaX: L3_LUNA_INITIAL_POS.x,
      lunaZ: L3_LUNA_INITIAL_POS.z,
    };
  }
  if (level === 2) {
    const initialLogs = createRiverLogs();
    return {
      level: 2,
      phase,
      collectedUnits: 0,
      collectedTens: 0,
      collectedHundreds: 0,
      collectedTotal: 0,
      seedsFoundCount: 0,
      seedsTotalCount: initialLogs.length,
      sniffCooldown: 0,
      sniffActive: false,
      nearInteractable: null,
      elapsedSeconds: 0,
      sniffCount: 0,
      gateProgress: 0,
      sniffMarkers: [],
      playerX: -1.6,
      playerZ: 9.2,
      playerYaw: 0.7,
      remainingSeeds: initialLogs.map((l) => ({
        id: l.id,
        kind: l.kind,
        x: l.x,
        z: l.z,
        zoneLabel: l.zoneLabel,
        sniffed: true,
      })),
    };
  }
  const initialSeeds = createInitialSeeds();
  return {
    level: 1,
    phase,
    collectedUnits: 0,
    collectedTens: 0,
    collectedHundreds: 0,
    collectedTotal: 0,
    seedsFoundCount: 0,
    seedsTotalCount: initialSeeds.length,
    sniffCooldown: 0,
    sniffActive: false,
    nearInteractable: null,
    elapsedSeconds: 0,
    sniffCount: 0,
    gateProgress: 0,
    sniffMarkers: [],
    playerX: -1.6,
    playerZ: 4.6,
    playerYaw: 0.9,
    remainingSeeds: initialSeeds.map((s) => ({
      id: s.id,
      kind: s.kind,
      x: s.x,
      z: s.z,
      zoneLabel: s.zoneLabel,
      sniffed: s.sniffed,
    })),
  };
}

export default function App() {
  const [level, setLevel] = useState<LevelId>(getInitialLevel);
  const [phase, setPhase] = useState<GamePhase>(getInitialPhase);
  const [portraits, setPortraits] = useState<PortraitMap>(() => getInitialPortraits());
  const [muted, setMuted] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.85);
  const [sfxVolume, setSfxVolume] = useState(0.9);
  const [resetCounter, setResetCounter] = useState(0);
  const [gateOpenProgress, setGateOpenProgress] = useState(0);
  const [pickupBanner, setPickupBanner] = useState<string | null>(null);

  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[]>(() => {
    const initLvl = getInitialLevel();
    return initLvl === 5
      ? INITIAL_LEVEL5_DIALOGUES
      : initLvl === 4
        ? INITIAL_LEVEL4_DIALOGUES
        : initLvl === 3
          ? INITIAL_LEVEL3_DIALOGUES
          : initLvl === 2
            ? INITIAL_LEVEL2_DIALOGUES
            : INITIAL_DIALOGUES;
  });
  const [dialogueIdx, setDialogueIdx] = useState(0);

  // Level 1 refs & state
  const seedsRef = useRef<SeedItem[]>(createInitialSeeds());
  const machineRef = useRef<MachineState>(createMachineState(0, 0, 0));
  const [machineState, setMachineState] = useState<MachineState>(machineRef.current);

  // Level 2 refs & state
  const riverLogsRef = useRef<RiverLogItem[]>(createRiverLogs());
  const riverScaleRef = useRef<RiverScaleState>(
    (() => {
      const base = createRiverScaleState(0, 0);
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (
          params.get('autostart') === '1' &&
          params.get('level') === '2' &&
          params.get('final_sum') === '1'
        ) {
          return {
            ...createRiverScaleState(3, 8),
            warehouseLoaded: true,
            riverLoaded: true,
            uHunterInBox: true,
            uMaxLogsInBox: 8,
            sumU: 13,
            carriedTen: 1,
            resultU: 3,
            dCarryInBox: true,
            dHunterInBox: true,
            resultD: 3,
            cHunterInBox: true,
            cMaxBlocksInBox: 3,
            step: 'add_c',
            feedbackSpeaker: 'max',
            feedbackText: '¡Ahora coloca la tablilla con el total de pilares de 100!',
          };
        }
      }
      return base;
    })(),
  );
  const [riverScaleState, setRiverScaleState] = useState<RiverScaleState>(riverScaleRef.current);

  // Level 3 refs & state
  const caveLeversRef = useRef<CaveLeverItem[]>(createInitialCaveLeversForBoot());
  const caveSecretsRef = useRef<CaveSecretAlcove[]>(createCaveSecrets());
  const [caveSecretsState, setCaveSecretsState] = useState<CaveSecretAlcove[]>(caveSecretsRef.current);
  const [mapOpen, setMapOpen] = useState(false);
  const [lightsGuideOpen, setLightsGuideOpen] = useState(false);
  const [lunaToast, setLunaToast] = useState<{ text: string; suggestMap?: boolean } | null>(null);
  const extractionTankRef = useRef<ExtractionTankState>(
    syncTankCollection(createExtractionTankState(), caveLeversRef.current),
  );
  const [extractionTankState, setExtractionTankState] = useState<ExtractionTankState>(
    extractionTankRef.current,
  );

  // Level 4 refs & state
  const meadowFoodsRef = useRef<MeadowFoodPickup[]>(createInitialMeadowFoodsForBoot());
  const meadowStateRef = useRef<MeadowState>(createInitialMeadowStateForBoot(meadowFoodsRef.current));
  const [meadowState, setMeadowState] = useState<MeadowState>(meadowStateRef.current);
  const [basketOpen, setBasketOpen] = useState<boolean>(getInitialBasketOpen);

  // Level 5 refs & state
  const oakStateRef = useRef<OakState>(createInitialOakStateForBoot());
  const [oakState, setOakState] = useState<OakState>(oakStateRef.current);
  const oakElevatorsRef = useRef<Record<OakElevatorId, OakElevatorState>>(
    createInitialOakElevatorsForBoot(),
  );

  const virtualInputRef = useRef<VirtualInputState>({ moveX: 0, moveY: 0 });
  const canvasBridgeRef = useRef<GameCanvasBridge | null>(null);

  const playStartTimeRef = useRef<number>(Date.now());
  const sniffCountRef = useRef<number>(0);
  const cinematicDoneRef = useRef<boolean>(false);
  const cinematicFallbackTimerRef = useRef<number | null>(null);
  const riverSolvedVideoTimerRef = useRef<number | null>(null);
  const level2FarewellLaunchedRef = useRef<boolean>(false);
  const level3FarewellTimerRef = useRef<number | null>(null);
  const level3FarewellLaunchedRef = useRef<boolean>(false);
  const level3CinematicAnimDoneRef = useRef<boolean>(false);
  const level3VictoryVoiceDoneRef = useRef<boolean>(false);
  const level3VoiceFallbackAtRef = useRef<number>(0);
  const level4FarewellTimerRef = useRef<number | null>(null);
  const level4FarewellLaunchedRef = useRef<boolean>(false);
  const level4CinematicAnimDoneRef = useRef<boolean>(false);
  const level4VictoryVoiceDoneRef = useRef<boolean>(false);
  const level4VoiceFallbackAtRef = useRef<number>(0);
  const lulaReadyTimerRef = useRef<number | null>(null);
  const [finalStats, setFinalStats] = useState({ elapsedSeconds: 0, sniffCount: 0 });
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const progressRef = useRef<PlayerProgress>(progress);
  progressRef.current = progress;

  const [hud, setHud] = useState<HudSnapshot>(() =>
    buildInitialHud(getInitialLevel(), getInitialPhase()),
  );

  useEffect(() => {
    void loadCharacterPortraits(setPortraits).then(setPortraits);
    if (
      typeof window !== 'undefined' &&
      /(?:^|\.)github\.io$/i.test(window.location.hostname)
    ) {
      audioEngine.disableTtsEndpoint();
      return;
    }
    void fetch(resolveAssetUrl('/api/health'))
      .then((r) => {
        if (!r.ok) {
          audioEngine.disableTtsEndpoint();
          return null;
        }
        return r.json() as Promise<{ ttsConfigured?: boolean; ttsQuotaAvailable?: boolean }>;
      })
      .then((d) => {
        if (!d) return;
        if (d.ttsConfigured === false) {
          audioEngine.markTtsCooldown(180_000, false);
        } else if (d.ttsQuotaAvailable === false) {
          audioEngine.markTtsCooldown(30_000, false);
        }
      })
      .catch(() => {
        audioEngine.disableTtsEndpoint();
      });
  }, []);

  useEffect(() => {
    const bodyState =
      phase === 'title'
        ? 'title'
        : phase === 'paused'
          ? 'paused'
          : phase === 'intro_video'
            ? 'intro_video'
            : phase === 'farewell_video'
              ? 'farewell_video'
              : phase === 'victory'
                ? 'gameover'
                : 'playing';
    document.body.dataset.state = bodyState;
    document.body.dataset.level = String(level);
  }, [phase, level]);

  useEffect(() => {
    const musicActive =
      !muted &&
      (phase === 'mission_intro' ||
        phase === 'dialogue' ||
        phase === 'playing' ||
        phase === 'machine' ||
        phase === 'gate' ||
        phase === 'cinematic');
    if (musicActive) {
      audioEngine.startLevelMusic(level);
    } else {
      audioEngine.stopLevelMusic();
    }
  }, [level, phase, muted]);

  useEffect(() => {
    if (level !== 5) {
      audioEngine.setMusicMood('explore');
      return;
    }
    if (phase === 'cinematic' || phase === 'victory') {
      audioEngine.setMusicMood('celebration');
    } else if (phase === 'machine') {
      audioEngine.setMusicMood('challenge');
    } else if (oakState.carryingKind !== null) {
      audioEngine.setMusicMood('reconstruct');
    } else {
      audioEngine.setMusicMood('explore');
    }
  }, [level, phase, oakState.carryingKind]);

  useEffect(() => {
    return () => {
      audioEngine.stopLevelMusic();
    };
  }, []);

  useEffect(() => {
    if (level !== 3 || phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyV') {
        e.preventDefault();
        setMapOpen(false);
        setLightsGuideOpen((prev) => !prev);
      } else if (e.code === 'Escape' && lightsGuideOpen) {
        setLightsGuideOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [level, phase, lightsGuideOpen]);

  useEffect(() => {
    if (!pickupBanner) return;
    const t = window.setTimeout(() => setPickupBanner(null), 2600);
    return () => window.clearTimeout(t);
  }, [pickupBanner]);

  useEffect(() => {
    if (!lunaToast) return;
    const t = window.setTimeout(() => setLunaToast(null), 5500);
    return () => window.clearTimeout(t);
  }, [lunaToast]);

  const startDialogue = useCallback((lines: DialogueLine[]) => {
    if (lulaReadyTimerRef.current !== null) {
      window.clearTimeout(lulaReadyTimerRef.current);
      lulaReadyTimerRef.current = null;
    }
    setDialogueQueue(lines);
    setDialogueIdx(0);
    setPhase('dialogue');
    const first = lines[0];
    if (first) {
      audioEngine.playDialogueVoice(first.speaker, first.voiceText || first.text, first.audioUrl);
    }
    const second = lines[1];
    if (second && !second.audioUrl) {
      audioEngine.prefetchVoiceLines([
        { speaker: second.speaker, text: second.voiceText || second.text },
      ]);
    }
  }, []);

  const resetLevelWorld = useCallback((targetLevel: LevelId) => {
    audioEngine.stopVoice();
    seedsRef.current = createInitialSeeds();
    const freshMachine = createMachineState(0, 0, 0);
    machineRef.current = freshMachine;
    setMachineState(freshMachine);

    riverLogsRef.current = createRiverLogs();
    const freshRiverScale = createRiverScaleState(0, 0);
    riverScaleRef.current = freshRiverScale;
    setRiverScaleState(freshRiverScale);

    caveLeversRef.current = createCaveLevers();
    const freshSecrets = createCaveSecrets();
    caveSecretsRef.current = freshSecrets;
    setCaveSecretsState(freshSecrets);
    setMapOpen(false);
    setLightsGuideOpen(false);
    setLunaToast(null);
    const freshTank = createExtractionTankState();
    extractionTankRef.current = freshTank;
    setExtractionTankState(freshTank);

    meadowFoodsRef.current = createMeadowFoods();
    const freshMeadow = createMeadowState();
    meadowStateRef.current = freshMeadow;
    setMeadowState(freshMeadow);
    setBasketOpen(false);

    const freshOak = createOakState();
    oakStateRef.current = freshOak;
    setOakState(freshOak);
    oakElevatorsRef.current = createInitialOakElevators();

    setGateOpenProgress(0);
    setPickupBanner(null);
    cinematicDoneRef.current = false;
    if (cinematicFallbackTimerRef.current !== null) {
      window.clearTimeout(cinematicFallbackTimerRef.current);
      cinematicFallbackTimerRef.current = null;
    }
    if (riverSolvedVideoTimerRef.current !== null) {
      window.clearTimeout(riverSolvedVideoTimerRef.current);
      riverSolvedVideoTimerRef.current = null;
    }
    level2FarewellLaunchedRef.current = false;
    if (level3FarewellTimerRef.current !== null) {
      window.clearTimeout(level3FarewellTimerRef.current);
      level3FarewellTimerRef.current = null;
    }
    level3FarewellLaunchedRef.current = false;
    level3CinematicAnimDoneRef.current = false;
    level3VictoryVoiceDoneRef.current = false;
    level3VoiceFallbackAtRef.current = 0;
    if (level4FarewellTimerRef.current !== null) {
      window.clearTimeout(level4FarewellTimerRef.current);
      level4FarewellTimerRef.current = null;
    }
    level4FarewellLaunchedRef.current = false;
    level4CinematicAnimDoneRef.current = false;
    level4VictoryVoiceDoneRef.current = false;
    level4VoiceFallbackAtRef.current = 0;
    if (lulaReadyTimerRef.current !== null) {
      window.clearTimeout(lulaReadyTimerRef.current);
      lulaReadyTimerRef.current = null;
    }
    playStartTimeRef.current = Date.now();
    sniffCountRef.current = 0;
    setResetCounter((c) => c + 1);
    setHud(buildInitialHud(targetLevel, 'mission_intro'));
  }, []);

  const prefetchIntroVoicesForLevel = useCallback((targetLevel: LevelId) => {
    const lines =
      targetLevel === 5
        ? INITIAL_LEVEL5_DIALOGUES
        : targetLevel === 4
          ? INITIAL_LEVEL4_DIALOGUES
          : targetLevel === 3
            ? INITIAL_LEVEL3_DIALOGUES
            : targetLevel === 2
              ? INITIAL_LEVEL2_DIALOGUES
              : INITIAL_DIALOGUES;
    audioEngine.prefetchVoiceLines(
      lines
        .slice(0, 4)
        .filter((l) => !l.audioUrl)
        .map((l) => ({
          speaker: l.speaker,
          text: l.voiceText || l.text,
        })),
    );
  }, []);

  const handleStartLevel = useCallback(
    (targetLevel: LevelId) => {
      audioEngine.unlock();
      audioEngine.preloadAudioUrls(
        targetLevel === 5
          ? Object.values(L5_AUDIO)
          : targetLevel === 4
            ? Object.values(L4_AUDIO)
            : targetLevel === 3
              ? Object.values(L3_AUDIO)
              : targetLevel === 2
                ? Object.values(L2_AUDIO)
                : Object.values(L1_AUDIO),
      );
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setLevel(targetLevel);
      resetLevelWorld(targetLevel);
      if (targetLevel === 1) {
        audioEngine.stopVoice();
        audioEngine.stopLevelMusic();
        setPhase('intro_video');
        return;
      }
      audioEngine.stopVoice();
      setPhase('mission_intro');
      prefetchIntroVoicesForLevel(targetLevel);
    },
    [prefetchIntroVoicesForLevel, resetLevelWorld],
  );

  const handleFinishIntroVideo = useCallback(() => {
    audioEngine.unlock();
    audioEngine.stopVoice();
    audioEngine.stopLevelMusic();
    setPhase('mission_intro');
    prefetchIntroVoicesForLevel(1);
  }, [prefetchIntroVoicesForLevel]);

  const handleRestart = useCallback(() => {
    resetLevelWorld(level);
    audioEngine.stopVoice();
    setPhase('mission_intro');
  }, [level, resetLevelWorld]);

  const handleBackToTitle = useCallback(() => {
    audioEngine.stopLevelMusic();
    resetLevelWorld(level);
    setPhase('title');
  }, [level, resetLevelWorld]);

  const handleNextDialogue = useCallback(() => {
    const nextIdx = dialogueIdx + 1;
    if (nextIdx < dialogueQueue.length) {
      setDialogueIdx(nextIdx);
      const nextLine = dialogueQueue[nextIdx];
      audioEngine.playDialogueVoice(
        nextLine.speaker,
        nextLine.voiceText || nextLine.text,
        nextLine.audioUrl,
      );
      const upcoming = dialogueQueue[nextIdx + 1];
      if (upcoming && !upcoming.audioUrl) {
        audioEngine.prefetchVoiceLines([
          { speaker: upcoming.speaker, text: upcoming.voiceText || upcoming.text },
        ]);
      }
    } else {
      audioEngine.stopVoice();
      setPhase('playing');
    }
  }, [dialogueIdx, dialogueQueue]);

  const handleReplayDialogueAudio = useCallback(() => {
    const line = dialogueQueue[dialogueIdx];
    if (line) {
      audioEngine.playDialogueVoice(line.speaker, line.voiceText || line.text, line.audioUrl);
    }
  }, [dialogueIdx, dialogueQueue]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      if (
        next &&
        level === 2 &&
        riverScaleRef.current.unlocked &&
        !level2FarewellLaunchedRef.current &&
        riverSolvedVideoTimerRef.current !== null
      ) {
        window.clearTimeout(riverSolvedVideoTimerRef.current);
        riverSolvedVideoTimerRef.current = window.setTimeout(() => {
          if (level2FarewellLaunchedRef.current) return;
          level2FarewellLaunchedRef.current = true;
          riverSolvedVideoTimerRef.current = null;
          const elapsedSeconds = Math.max(1, (Date.now() - playStartTimeRef.current) / 1000);
          const sniffCount = sniffCountRef.current;
          const updatedProgress = recordLevelCompletion(
            progressRef.current,
            2,
            elapsedSeconds,
            sniffCount,
          );
          saveProgress(updatedProgress);
          setProgress(updatedProgress);
          setFinalStats({ elapsedSeconds, sniffCount });
          audioEngine.stopVoice();
          audioEngine.stopLevelMusic();
          setPhase('farewell_video');
        }, 1500);
      }
      if (
        next &&
        level === 3 &&
        level3CinematicAnimDoneRef.current &&
        !level3FarewellLaunchedRef.current
      ) {
        if (level3FarewellTimerRef.current !== null) {
          window.clearTimeout(level3FarewellTimerRef.current);
        }
        level3FarewellTimerRef.current = window.setTimeout(() => {
          if (level3FarewellLaunchedRef.current) return;
          level3FarewellLaunchedRef.current = true;
          level3FarewellTimerRef.current = null;
          audioEngine.stopVoice();
          audioEngine.stopLevelMusic();
          setPhase('farewell_video');
        }, 1200);
      }
      if (
        next &&
        level === 4 &&
        level4CinematicAnimDoneRef.current &&
        !level4FarewellLaunchedRef.current
      ) {
        if (level4FarewellTimerRef.current !== null) {
          window.clearTimeout(level4FarewellTimerRef.current);
        }
        level4FarewellTimerRef.current = window.setTimeout(() => {
          if (level4FarewellLaunchedRef.current) return;
          level4FarewellLaunchedRef.current = true;
          level4FarewellTimerRef.current = null;
          audioEngine.stopVoice();
          audioEngine.stopLevelMusic();
          setPhase('farewell_video');
        }, 1200);
      }
      return next;
    });
  }, [level]);

  const handleMusicVolumeChange = useCallback((v: number) => {
    setMusicVolume(v);
    audioEngine.setMusicVolume(v);
  }, []);

  const handleSfxVolumeChange = useCallback((v: number) => {
    setSfxVolume(v);
    audioEngine.setSfxVolume(v);
  }, []);

  const handleTogglePause = useCallback(() => {
    setMapOpen(false);
    setLightsGuideOpen(false);
    setBasketOpen(false);
    setPhase((prev) => {
      if (prev === 'playing') {
        audioEngine.stopVoice();
        return 'paused';
      }
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  // Level 1 pickup
  const handleSeedCollected = useCallback((seed: SeedItem) => {
    const m = machineRef.current;
    const updated: MachineState = {
      ...m,
      trayUnits: m.trayUnits + (seed.kind === 'unit' ? 1 : 0),
      trayTens: m.trayTens + (seed.kind === 'ten' ? 1 : 0),
      trayHundreds: m.trayHundreds + (seed.kind === 'hundred' ? 1 : 0),
    };
    machineRef.current = updated;
    setMachineState(updated);

    const summary = computeSeedsSummary(seedsRef.current);
    const label =
      seed.kind === 'hundred'
        ? '+100 Flor de Centena en la bandeja'
        : seed.kind === 'ten'
          ? '+10 Brote de Decena en la bandeja'
          : '+1 Semilla suelta en la bandeja';
    setPickupBanner(`${label} · Total: ${summary.total}/${TARGET_TOTAL}`);

    if (summary.total === TARGET_TOTAL) {
      audioEngine.playDogHappyBark();
      window.setTimeout(() => {
        audioEngine.playDialogueVoice(
          'nala',
          '¡Muy bien, Max! Ya reuniste las 134 semillas. Ve a la Máquina Clasificadora del centro.',
          L1_AUDIO.collectedAll,
        );
      }, 340);
    } else if (seed.kind === 'hundred') {
      audioEngine.playDogHappyBark();
    }
  }, []);

  // Level 2 pickup
  const handleRiverLogCollected = useCallback((log: RiverLogItem) => {
    const rs = riverScaleRef.current;
    const updated: RiverScaleState = {
      ...rs,
      riverCollectedC: rs.riverCollectedC + (log.kind === 'hundred' ? 1 : 0),
      riverCollectedU: rs.riverCollectedU + (log.kind === 'unit' ? 1 : 0),
    };
    riverScaleRef.current = updated;
    setRiverScaleState(updated);

    const summary = computeRiverLogsSummary(riverLogsRef.current);
    const label =
      log.kind === 'hundred'
        ? '+100 Atado de Centena pescado'
        : '+1 Tronco individual pescado';
    setPickupBanner(`${label} · Total: ${summary.total}/${LEVEL2_COLLECT_TARGET}`);

    if (summary.total === LEVEL2_COLLECT_TARGET) {
      audioEngine.playDogHappyBark();
      window.setTimeout(() => {
        audioEngine.playDialogueVoice(
          'hunter',
          '¡Fantástico, Max! Ya trajiste todos los troncos del río. Ven a la Máquina Sumadora para hacer la suma paso a paso.',
          L2_AUDIO.readyMachine,
        );
      }, 340);
    } else if (log.kind === 'hundred') {
      audioEngine.playDogHappyBark();
    }
  }, []);

  const handleSniffOrLassoUsed = useCallback(() => {
    sniffCountRef.current += 1;
  }, []);

  // Level 3 Unified U/D/C pickup, Secrets, Map & Luna Guidance callbacks
  const handleCaveLeverLit = useCallback((lever: CaveLeverItem) => {
    const synced = syncTankCollection(extractionTankRef.current, caveLeversRef.current);
    extractionTankRef.current = synced;
    setExtractionTankState(synced);

    const summary = computeLeversSummary(caveLeversRef.current);
    const kindLabel =
      lever.kind === 'hundred'
        ? '+100 Centena dorada'
        : lever.kind === 'ten'
          ? '+10 Decena verde'
          : '+1 Unidad azul';
    setPickupBanner(`${kindLabel} · Total: ${summary.collectedTotal}/${L3_COLLECT_TOTAL_GOAL} luces`);

    if (summary.readyToSolve) {
      audioEngine.playDogHappyBark();
      setLunaToast({
        text: '¡Reuniste las 275 luces! Vuelve con Luna a la Máquina Central [E] para resolver 523 − 275.',
        suggestMap: true,
      });
    } else if (lever.kind === 'hundred') {
      audioEngine.playDogHappyBark();
    }
  }, []);

  const handleCaveSecretFound = useCallback((secret: CaveSecretAlcove, totalFound: number) => {
    setCaveSecretsState([...caveSecretsRef.current]);
    audioEngine.playSecretChime();
    setLunaToast({
      text: `¡Descubriste la ${secret.label}! (${totalFound}/2 secretos de la cueva)`,
    });
  }, []);

  const handleLunaGuidance = useCallback(
    (event: {
      type: LunaContextEventType | LulaContextEventType | SimbaContextEventType;
      text: string;
      audioUrl?: string;
      suggestMap?: boolean;
      silent?: boolean;
    }) => {
      setLunaToast({ text: event.text, suggestMap: event.suggestMap });
      if (!event.silent && !audioEngine.isVoiceSpeaking()) {
        const speaker = level === 5 ? 'simba' : level === 4 ? 'lula' : 'luna';
        audioEngine.playDialogueVoice(speaker, event.text, event.audioUrl);
      }
    },
    [level],
  );

  const handleToggleMap = useCallback(() => {
    setLightsGuideOpen(false);
    setBasketOpen(false);
    setMapOpen((prev) => !prev);
  }, []);

  const handleToggleLightsGuide = useCallback(() => {
    setMapOpen(false);
    setLightsGuideOpen((prev) => !prev);
  }, []);

  const commitOakState = useCallback((next: OakState) => {
    oakStateRef.current = next;
    setOakState(next);
  }, []);

  const handleTriggerLunaHint = useCallback(() => {
    if (level === 5) {
      if (phase === 'machine') {
        const next = triggerOakHint(oakStateRef.current);
        commitOakState(next);
        audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
      } else {
        startDialogue(buildSimbaChatDialogue(oakStateRef.current, hud.oakFloor));
      }
      return;
    }
    if (level === 4) {
      const lines = buildLulaChatDialogue(meadowStateRef.current, meadowFoodsRef.current);
      const line = lines[0];
      if (line) {
        setLunaToast({ text: line.text, suggestMap: true });
        audioEngine.playDialogueVoice('lula', line.voiceText || line.text, line.audioUrl);
      }
      return;
    }
    if (phase === 'machine') {
      const next = triggerManualTankHint(extractionTankRef.current);
      extractionTankRef.current = next;
      setExtractionTankState(next);
      audioEngine.playDialogueVoice(
        next.feedbackSpeaker,
        next.feedbackText,
        next.feedbackAudioUrl || undefined,
      );
      return;
    }
    const lvSummary = computeLeversSummary(caveLeversRef.current);
    startDialogue(
      buildLunaChatDialogue(
        extractionTankRef.current,
        lvSummary.activeCount,
        lvSummary.totalCount,
      ),
    );
  }, [commitOakState, hud.oakFloor, level, phase, startDialogue]);

  // Level 4 Meadow Food Pickup & Equal-Group Handlers
  const commitMeadowState = useCallback((next: MeadowState) => {
    meadowStateRef.current = next;
    setMeadowState(next);
  }, []);

  const handleMeadowFoodCollected = useCallback(
    (food: MeadowFoodPickup) => {
      const synced = syncMeadowCollection(meadowStateRef.current, meadowFoodsRef.current);
      commitMeadowState(synced);

      const summary = computeMeadowFoodSummary(meadowFoodsRef.current);
      const spot = MEADOW_STATIONS.find((s) => s.id === food.stationId);
      setPickupBanner(`+${food.label} · Total: ${summary.totalCollected}/${summary.totalGoal}`);

      if (spot && synced.collectedByKind[spot.foodKind] === spot.totalRequired) {
        audioEngine.playDogHappyBark();
        const readyText = `¡Reuniste las ${spot.totalRequired} ${spot.foodPlural}! Ve con la ${spot.familyName} en ${spot.zoneLabel} y pulsa [E] para acomodarlas en cada ${spot.containerLabel.toLowerCase()}.`;
        const readyAudioUrl = getMeadowReadyAudioUrl(spot.id);
        setLunaToast({
          text: readyText,
          suggestMap: true,
        });
        if (lulaReadyTimerRef.current !== null) {
          window.clearTimeout(lulaReadyTimerRef.current);
        }
        lulaReadyTimerRef.current = window.setTimeout(() => {
          lulaReadyTimerRef.current = null;
          audioEngine.queueDialogueVoiceAfterCurrent('lula', readyText, readyAudioUrl);
        }, 420);
      }
    },
    [commitMeadowState],
  );

  const handleSelectMeadowStation = useCallback(
    (stationId: MeadowStationId) => {
      const next = openMeadowStation(meadowStateRef.current, stationId);
      commitMeadowState(next);
      audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText, next.feedbackAudioUrl);
    },
    [commitMeadowState],
  );

  const handleAddFoodToBin = useCallback(
    (stationId: MeadowStationId, binIndex: number, amount = 1) => {
      const prev = meadowStateRef.current;
      const next = addFoodToStationBin(prev, stationId, binIndex, amount);
      if (next !== prev) {
        if (next.lastEvent === 'empty_supply') {
          audioEngine.playCreakWarning();
          audioEngine.playDialogueVoice(
            next.feedbackSpeaker,
            next.feedbackText,
            next.feedbackAudioUrl,
          );
        } else {
          audioEngine.playTubeDrop('U');
        }
        commitMeadowState(next);
      }
    },
    [commitMeadowState],
  );

  const handleRemoveFoodFromBin = useCallback(
    (stationId: MeadowStationId, binIndex: number, amount = 1) => {
      const prev = meadowStateRef.current;
      const next = removeFoodFromStationBin(prev, stationId, binIndex, amount);
      if (next !== prev) {
        audioEngine.playTubeDrop('D');
        commitMeadowState(next);
      }
    },
    [commitMeadowState],
  );

  const handleMoveFoodBetweenBins = useCallback(
    (stationId: MeadowStationId, fromIndex: number, toIndex: number) => {
      const prev = meadowStateRef.current;
      const next = moveFoodBetweenStationBins(prev, stationId, fromIndex, toIndex);
      if (next !== prev) {
        audioEngine.playTubeDrop('C');
        commitMeadowState(next);
      }
    },
    [commitMeadowState],
  );

  const handleVerifyMeadowStation = useCallback(
    (stationId: MeadowStationId) => {
      const prev = meadowStateRef.current;
      const next = verifyMeadowStationGroups(prev, stationId);
      if (next === prev) return;
      commitMeadowState(next);
      if (next.lastEvent === 'station_done' || next.lastEvent === 'all_done') {
        audioEngine.playMeadowStationComplete();
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl,
        );
      } else if (next.lastEvent === 'unequal_hint') {
        audioEngine.playCreakWarning();
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl,
        );
      }
    },
    [commitMeadowState],
  );

  const handleRequestMeadowHint = useCallback(
    (stationId: MeadowStationId) => {
      const next = triggerManualMeadowHint(meadowStateRef.current, stationId);
      commitMeadowState(next);
      audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText, next.feedbackAudioUrl);
    },
    [commitMeadowState],
  );

  const handleReplayMeadowVoice = useCallback(() => {
    const m = meadowStateRef.current;
    audioEngine.playDialogueVoice(m.feedbackSpeaker, m.feedbackText, m.feedbackAudioUrl);
  }, []);

  const getBasketVoiceText = useCallback((state: MeadowState) => {
    if (state.basket.isBalanced && state.basket.perCompartment !== null) {
      return state.allCompleted
        ? `¡Felicitaciones, guardianes! Completaron las cuatro familias de la pradera y formaron un reparto igual en la Cesta Mágica: ${state.basket.compartments} por ${state.basket.perCompartment} igual a ${state.basket.totalItems}.`
        : `¡Felicitaciones, guardianes! Formaron grupos iguales en la Cesta Mágica: ${state.basket.compartments} por ${state.basket.perCompartment} igual a ${state.basket.totalItems}.`;
    }
    return 'Elige cuántos grupos quieres formar para que todos tengan el reparto igual.';
  }, []);

  const getBasketVoiceAudioUrl = useCallback((state: MeadowState) => {
    if (state.basket.isBalanced && state.basket.perCompartment !== null) {
      return undefined;
    }
    return L4_AUDIO.basketPrompt;
  }, []);

  const handleOpenMagicBasket = useCallback(() => {
    setMapOpen(false);
    setBasketOpen(true);
    audioEngine.playDialogueVoice(
      'lula',
      getBasketVoiceText(meadowStateRef.current),
      getBasketVoiceAudioUrl(meadowStateRef.current),
    );
  }, [getBasketVoiceAudioUrl, getBasketVoiceText]);

  const handleReplayBasketVoice = useCallback(() => {
    audioEngine.playDialogueVoice(
      'lula',
      getBasketVoiceText(meadowStateRef.current),
      getBasketVoiceAudioUrl(meadowStateRef.current),
    );
  }, [getBasketVoiceAudioUrl, getBasketVoiceText]);

  const handleSetBasketCompartments = useCallback(
    (compartments: number) => {
      const prev = meadowStateRef.current;
      const next = updateMagicBasketCompartments(prev, compartments);
      commitMeadowState(next);
      if (!prev.basket.isBalanced && next.basket.isBalanced) {
        audioEngine.playMeadowStationComplete();
        audioEngine.playDialogueVoice('lula', getBasketVoiceText(next));
      } else {
        audioEngine.playTubeDrop('D');
      }
    },
    [commitMeadowState, getBasketVoiceText],
  );

  const handleAdjustBasketBin = useCallback(
    (index: number, delta: number) => {
      const prev = meadowStateRef.current;
      const next = adjustMagicBasketBin(prev, index, delta);
      commitMeadowState(next);
      if (!prev.basket.isBalanced && next.basket.isBalanced) {
        audioEngine.playMeadowStationComplete();
        audioEngine.playDialogueVoice('lula', getBasketVoiceText(next));
      } else {
        audioEngine.playTubeDrop(next.basket.isBalanced ? 'C' : 'U');
      }
    },
    [commitMeadowState, getBasketVoiceText],
  );

  // Level 5 Great Oak Carpentry & Magic Saw Handlers
  const handleSimbaContextEvent = useCallback((evt: SimbaContextEventType) => {
    const res = evaluateSimbaContextEvent(evt);
    setLunaToast({ text: res.text, suggestMap: true });
    if (!audioEngine.isVoiceSpeaking()) {
      audioEngine.playDialogueVoice('simba', res.text);
    }
  }, []);

  const handleOakOpenBasket = useCallback(() => {
    const ost = oakStateRef.current;
    const nextRound =
      OAK_STATIONS.find((s) => !ost.rounds[s.id].completed && ost.rounds[s.id].unlocked)?.id ??
      ost.activeRoundId;
    const opened = openOakRound(ost, nextRound);
    commitOakState(opened);
    setMapOpen(false);
    setPhase('machine');
    audioEngine.playDialogueVoice(opened.feedbackSpeaker, opened.feedbackText);
  }, [commitOakState]);

  const handleSelectOakRound = useCallback(
    (roundId: OakRoundId) => {
      const next = openOakRound(oakStateRef.current, roundId);
      if (next !== oakStateRef.current) {
        commitOakState(next);
        audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
      }
    },
    [commitOakState],
  );

  const handleToggleCutMark = useCallback(
    (mark: number) => {
      const prev = oakStateRef.current;
      const next = toggleCutMark(prev, mark);
      if (next === prev) return;
      audioEngine.playMarkTick();
      commitOakState(next);
    },
    [commitOakState],
  );

  const handleMoveCutMark = useCallback(
    (fromMark: number, toMark: number) => {
      const prev = oakStateRef.current;
      const next = moveCutMark(prev, fromMark, toMark);
      if (next === prev) return;
      audioEngine.playMarkTick();
      commitOakState(next);
    },
    [commitOakState],
  );

  const handleClearCutMarks = useCallback(() => {
    const prev = oakStateRef.current;
    const next = clearCutMarks(prev);
    if (next === prev) return;
    audioEngine.playMarkTick();
    commitOakState(next);
  }, [commitOakState]);

  const handlePerformMagicSawCut = useCallback(() => {
    const prev = oakStateRef.current;
    const next = performMagicSawCut(prev);
    if (next === prev) return;
    commitOakState(next);
    if (next.lastEvent === 'mismatch') {
      audioEngine.playCreakWarning();
      audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
      return;
    }
    audioEngine.playSawCut();
    window.setTimeout(() => audioEngine.playWoodSplit(), 160);
    if (next.sawIndicator === 'green') {
      audioEngine.playOakBasketCrystal(true);
    } else if (next.sawIndicator === 'amber') {
      audioEngine.playOakBasketCrystal(false);
    }
    audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
  }, [commitOakState]);

  const handleRestoreOakBeam = useCallback(() => {
    const prev = oakStateRef.current;
    const next = restoreOakBeam(prev);
    if (next === prev) return;
    audioEngine.playTubeDrop('D');
    commitOakState(next);
    audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
  }, [commitOakState]);

  const handlePickupOakPieces = useCallback(() => {
    const prev = oakStateRef.current;
    const next = pickupOakWorkbenchPieces(prev);
    if (next === prev) return;
    commitOakState(next);
    audioEngine.playWoodInstall();
    setPhase('playing');
    if (next.carryingKind === 'remainder') {
      setPickupBanner(`Sobrante en el hocico: ${formatUnits(next.carryingUnits ?? 2)} · Llévalo a la Despensa Comunitaria [E]`);
    } else {
      setPickupBanner(
        `Piezas recogidas: ${next.carryingCount} × ${formatUnits(next.carryingUnits ?? 0)} · Ve a los refugios y pulsa [E]`,
      );
    }
    audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText, next.feedbackAudioUrl);
  }, [commitOakState]);

  const handleRequestOakHint = useCallback(() => {
    const next = triggerOakHint(oakStateRef.current);
    commitOakState(next);
    audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
  }, [commitOakState]);

  const handleReplayOakVoice = useCallback(() => {
    const o = oakStateRef.current;
    audioEngine.playDialogueVoice(o.feedbackSpeaker, o.feedbackText);
  }, []);

  const handleOakRoundFinished = useCallback(
    (completedId: OakRoundId) => {
      const elevId: OakElevatorId | null =
        completedId === 1 ? 'elev12' : completedId === 2 ? 'elev23' : completedId === 3 ? 'elev34' : null;
      if (elevId) {
        oakElevatorsRef.current = {
          ...oakElevatorsRef.current,
          [elevId]: { ...oakElevatorsRef.current[elevId], unlocked: true },
        };
      }
      setPickupBanner(
        completedId === 4
          ? '¡Has cumplido todas las misiones! Lleva la insignia a la Puerta del Árbol Milenario (Planta 1)'
          : `¡Ronda ${completedId} completada! Montacargas a la Planta ${completedId + 1} desbloqueado`,
      );
      if (completedId === 4) {
        startDialogue(SIMBA_ALL_MISSIONS_COMPLETE_DIALOGUE);
        return;
      }
      const lines = getOakCelebrationDialogue(completedId);
      audioEngine.playDialogueVoice(lines[0].speaker, lines[0].text, lines[0].audioUrl, () => {
        if (lines[1]) {
          audioEngine.playDialogueVoice(lines[1].speaker, lines[1].text, lines[1].audioUrl);
        }
      });
    },
    [startDialogue],
  );

  const handleInteractTarget = useCallback(
    (
      target:
        | 'nala'
        | 'machine'
        | 'gate'
        | 'hunter'
        | 'scale'
        | 'totem'
        | 'luna'
        | 'tank'
        | 'station1'
        | 'station2'
        | 'station3'
        | 'bronzeDoor'
        | 'lula'
        | 'meadow1'
        | 'meadow2'
        | 'meadow3'
        | 'meadow4'
        | 'flowerArch'
        | 'simba'
        | 'oak1'
        | 'oak2'
        | 'oak3'
        | 'oak4'
        | 'refuge1'
        | 'refuge2'
        | 'refuge3'
        | 'refuge4'
        | 'pantryChest'
        | 'elev12'
        | 'elev23'
        | 'elev34'
        | 'oakMechanism',
    ) => {
      if (target === 'machine') {
        const snapshot = { ...machineRef.current };
        setMachineState(snapshot);
        setPhase('machine');
        if (snapshot.hintStep > 0) {
          const hint = HINT_MESSAGES[snapshot.hintStep as 1 | 2 | 3];
          audioEngine.playDialogueVoice('nala', hint.text, hint.audioUrl);
        } else {
          audioEngine.playDialogueVoice(
            snapshot.feedbackSpeaker,
            snapshot.feedbackText,
            snapshot.feedbackAudioUrl || L1_AUDIO.machineStart,
          );
        }
      } else if (target === 'gate' && machineRef.current.unlocked) {
        setPhase('gate');
        audioEngine.playDialogueVoice(
          'nala',
          'Arrastra la Insignia del Guardián hasta el relieve del portón para abrir la salida.',
          L1_AUDIO.gatePrompt,
        );
      } else if (target === 'nala') {
        const summary = computeSeedsSummary(seedsRef.current);
        const remainingZones = seedsRef.current
          .filter((s) => !s.collected)
          .map((s) => s.zoneLabel);
        startDialogue(
          buildNalaChatDialogue(summary.total, machineRef.current.unlocked, remainingZones),
        );
      } else if (target === 'scale') {
        const snapshot = { ...riverScaleRef.current };
        setRiverScaleState(snapshot);
        setPhase('machine');
        if (snapshot.hintStep > 0) {
          const hint = LEVEL2_HINTS[snapshot.hintStep as 1 | 2 | 3];
          audioEngine.playDialogueVoice('hunter', hint.text, hint.audioUrl);
        } else {
          audioEngine.playDialogueVoice(
            snapshot.feedbackSpeaker,
            snapshot.feedbackText,
            snapshot.feedbackAudioUrl || L2_AUDIO.machineLoad,
          );
        }
      } else if (target === 'totem' && riverScaleRef.current.unlocked) {
        setPhase('gate');
        audioEngine.playDialogueVoice(
          'hunter',
          '¡Ahora cruza el puente nuevo y coloca la insignia en el Tótem de Piedra para rescatar a los animales!',
          L2_AUDIO.totemPrompt,
        );
      } else if (target === 'hunter') {
        const summary = computeRiverLogsSummary(riverLogsRef.current);
        const remainingZones = riverLogsRef.current
          .filter((l) => !l.collected)
          .map((l) => l.zoneLabel);
        startDialogue(
          buildHunterChatDialogue(summary.total, riverScaleRef.current.unlocked, remainingZones),
        );
      } else if (
        target === 'tank' ||
        target === 'station1' ||
        target === 'station2' ||
        target === 'station3'
      ) {
        const synced = syncTankCollection(extractionTankRef.current, caveLeversRef.current);
        const opened = openCaveStation(synced, 'central');
        extractionTankRef.current = opened;
        setExtractionTankState(opened);
        setMapOpen(false);
        setLightsGuideOpen(false);
        setPhase('machine');
        audioEngine.playDialogueVoice(
          opened.feedbackSpeaker,
          opened.feedbackText,
          opened.feedbackAudioUrl || undefined,
        );
      } else if (target === 'bronzeDoor' && extractionTankRef.current.unlocked) {
        setMapOpen(false);
        setPhase('gate');
        audioEngine.prefetchVoiceLines([
          {
            speaker: 'luna',
            text: VICTORY_LEVEL3_DIALOGUES[0].voiceText || VICTORY_LEVEL3_DIALOGUES[0].text,
          },
        ]);
        audioEngine.playDialogueVoice(
          'luna',
          '¡Coloca la Insignia del Detective de los Enigmas y la Llave del Destello en la Puerta de Bronce para abrir el paso hacia la pradera!',
          L3_AUDIO.doorPrompt,
        );
      } else if (target === 'luna') {
        const lvSummary = computeLeversSummary(caveLeversRef.current);
        startDialogue(
          buildLunaChatDialogue(
            extractionTankRef.current,
            lvSummary.activeCount,
            lvSummary.totalCount,
          ),
        );
      } else if (
        target === 'meadow1' ||
        target === 'meadow2' ||
        target === 'meadow3' ||
        target === 'meadow4'
      ) {
        if (lulaReadyTimerRef.current !== null) {
          window.clearTimeout(lulaReadyTimerRef.current);
          lulaReadyTimerRef.current = null;
        }
        const stationId: MeadowStationId =
          target === 'meadow1' ? 1 : target === 'meadow2' ? 2 : target === 'meadow3' ? 3 : 4;
        const synced = syncMeadowCollection(meadowStateRef.current, meadowFoodsRef.current);
        const opened = openMeadowStation(synced, stationId);
        commitMeadowState(opened);
        setMapOpen(false);
        setBasketOpen(false);
        setPhase('machine');
        audioEngine.playDialogueVoice(opened.feedbackSpeaker, opened.feedbackText, opened.feedbackAudioUrl);
      } else if (target === 'flowerArch' && meadowStateRef.current.allCompleted) {
        setMapOpen(false);
        setBasketOpen(false);
        setPhase('gate');
        audioEngine.playDialogueVoice(
          'lula',
          '¡Coloca la Insignia del Guardián de la Cosecha en el Arco de Flores para abrir la salida hacia el Gran Refugio!',
          L4_AUDIO.gatePrompt,
        );
      } else if (target === 'lula') {
        startDialogue(buildLulaChatDialogue(meadowStateRef.current, meadowFoodsRef.current));
      } else if (
        target === 'oak1' ||
        target === 'oak2' ||
        target === 'oak3' ||
        target === 'oak4'
      ) {
        const roundId: OakRoundId =
          target === 'oak1' ? 1 : target === 'oak2' ? 2 : target === 'oak3' ? 3 : 4;
        const cur = oakStateRef.current;
        if (roundId === 4 && cur.rounds[4].phase === 'remainder_pickup') {
          const picked = pickupOakWorkbenchPieces(cur, 4);
          commitOakState(picked);
          audioEngine.playWoodInstall();
          setPickupBanner('¡Sobrante de 2 unidades recogido! Llévalo a la Despensa Comunitaria [E]');
          setLunaToast({
            text: '¡Muy bien, Max! Llevas la madera sobrante de 2 unidades. Guárdala en la Despensa Comunitaria de Emergencia [E].',
            suggestMap: true,
          });
          audioEngine.playDialogueVoice(
            picked.feedbackSpeaker,
            picked.feedbackText,
            picked.feedbackAudioUrl,
          );
          return;
        }
        const opened = openOakRound(cur, roundId);
        commitOakState(opened);
        setMapOpen(false);
        setPhase('machine');
        audioEngine.playDialogueVoice(opened.feedbackSpeaker, opened.feedbackText);
      } else if (
        target === 'refuge1' ||
        target === 'refuge2' ||
        target === 'refuge3' ||
        target === 'refuge4'
      ) {
        const roundId: OakRoundId =
          target === 'refuge1' ? 1 : target === 'refuge2' ? 2 : target === 'refuge3' ? 3 : 4;
        const prev = oakStateRef.current;
        const next = installOakPieceOnRefuge(prev, roundId);
        if (next === prev) return;
        commitOakState(next);

        if (next.lastEvent === 'install_piece') {
          audioEngine.playWoodInstall();
          setPickupBanner(next.feedbackText);
        } else if (next.lastEvent === 'mismatch') {
          audioEngine.playOakBasketCrystal(false);
          setLunaToast({ text: next.feedbackText, suggestMap: false });
          audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
        } else if (next.lastEvent === 'discovery_remainder') {
          audioEngine.playWoodInstall();
          setPickupBanner('¡4 cabañas reparadas! Quedó 1 pieza de 2 unidades sobrante en la mesa');
          startDialogue(SIMBA_REMAINDER_DISCOVERY_DIALOGUE);
        } else if (next.lastEvent === 'round_done') {
          audioEngine.playOakBasketCrystal(true);
          handleOakRoundFinished(roundId);
        }
      } else if (target === 'pantryChest') {
        const prev = oakStateRef.current;
        const next = interactWithPantryChest(prev);
        if (next === prev) return;
        commitOakState(next);
        if (next.lastEvent === 'all_done' || next.lastEvent === 'pantry_store') {
          audioEngine.playPantryChest(true);
          audioEngine.playOakBasketCrystal(true);
          handleOakRoundFinished(4);
        } else if (next.lastEvent === 'pantry_open') {
          audioEngine.playPantryChest(false);
          setLunaToast({ text: next.feedbackText, suggestMap: false });
          audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
        } else {
          setLunaToast({ text: next.feedbackText, suggestMap: false });
          audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText);
        }
      } else if (target === 'elev12' || target === 'elev23' || target === 'elev34') {
        const livePos = canvasBridgeRef.current?.getPlayerPos?.() ?? {
          x: hud.playerX,
          y: hud.playerY ?? 0,
          z: hud.playerZ,
        };
        const res = activateOakElevator(
          oakElevatorsRef.current,
          target,
          livePos.y,
          livePos.x,
          livePos.z,
        );
        if (res.action === 'locked') {
          audioEngine.playCreakWarning();
          const msg = 'Completa primero los refugios de esta planta para darle energía al montacargas.';
          setLunaToast({ text: msg, suggestMap: true });
          audioEngine.playDialogueVoice('simba', msg);
        } else {
          oakElevatorsRef.current = res.elevators;
          if (res.boardToPos) {
            canvasBridgeRef.current?.movePlayerTo?.(
              res.boardToPos.x,
              res.boardToPos.y,
              res.boardToPos.z,
            );
          }
          audioEngine.playMontacargasMove();
          setPickupBanner(
            res.action === 'summoned' ? 'Llamando al montacargas…' : 'Viajando en el montacargas…',
          );
        }
      } else if (target === 'oakMechanism' && oakStateRef.current.allCompleted) {
        setMapOpen(false);
        setPhase('gate');
        audioEngine.playDialogueVoice(
          'simba',
          '¡Coloca tu insignia Guardián del Reparto en la Puerta del Árbol Milenario para abrir las puertas y hacer crecer la escalera hacia la copa iluminada!',
        );
      } else if (target === 'simba') {
        startDialogue(buildSimbaChatDialogue(oakStateRef.current, hud.oakFloor));
      }
    },
    [commitMeadowState, commitOakState, handleOakRoundFinished, hud.oakFloor, hud.playerX, hud.playerY, hud.playerZ, startDialogue],
  );

  // Level 1 Machine handlers
  const commitMachine = useCallback((next: MachineState) => {
    machineRef.current = next;
    setMachineState(next);
  }, []);

  const speakMachineFeedback = useCallback((next: MachineState, prev: MachineState) => {
    if (next.lastEvent === 'victory' && !prev.unlocked) {
      audioEngine.playFusion();
      audioEngine.playDialogueVoice('nala', next.feedbackText, next.feedbackAudioUrl);
      return;
    }
    if (
      next.lastEvent === 'unit_done' ||
      next.lastEvent === 'ten_done' ||
      next.lastEvent === 'hundred_done' ||
      next.lastEvent === 'fused'
    ) {
      audioEngine.playFusion();
      audioEngine.playDialogueVoice('max', next.feedbackText, next.feedbackAudioUrl);
      return;
    }
    if (next.lastEvent === 'hint' || next.lastEvent === 'encouragement') {
      if (next.isCreakingU || next.isCreakingD) {
        audioEngine.playCreakWarning();
      }
      audioEngine.playDialogueVoice('nala', next.feedbackText, next.feedbackAudioUrl);
      return;
    }
    if (next.lastEvent === 'place' || next.lastEvent === 'none') return;
    audioEngine.playDialogueVoice(next.feedbackSpeaker, next.feedbackText, next.feedbackAudioUrl);
  }, []);

  const handlePlaceSeed = useCallback(
    (
      source: 'tray' | 'floatingTen' | 'floatingHundred',
      kind: SeedKind,
      targetTube: 'U' | 'D' | 'C',
    ) => {
      const prev = machineRef.current;
      const next = placeSeedInTube(prev, source, kind, targetTube);
      if (next === prev) return;
      if (next.lastEvent === 'place') audioEngine.playTubeDrop(targetTube);
      speakMachineFeedback(next, prev);
      commitMachine(next);
    },
    [commitMachine, speakMachineFeedback],
  );

  const handleFuseUnits = useCallback(() => {
    const prev = machineRef.current;
    const next = fuseTenUnitsToBrote(prev);
    speakMachineFeedback(next, prev);
    commitMachine(next);
  }, [commitMachine, speakMachineFeedback]);

  const handleFuseTens = useCallback(() => {
    const prev = machineRef.current;
    const next = fuseTenTensToFlor(prev);
    speakMachineFeedback(next, prev);
    commitMachine(next);
  }, [commitMachine, speakMachineFeedback]);

  const handleUngroupHundred = useCallback(() => {
    const prev = machineRef.current;
    const next = ungroupHundredToTenTens(prev);
    audioEngine.playTubeDrop('D');
    speakMachineFeedback(next, prev);
    commitMachine(next);
  }, [commitMachine, speakMachineFeedback]);

  const handleVerifyMachine = useCallback(() => {
    const prev = machineRef.current;
    const next = verifyOrAdvanceHint(prev);
    speakMachineFeedback(next, prev);
    commitMachine(next);
  }, [commitMachine, speakMachineFeedback]);

  const handleReplayMachineVoice = useCallback(() => {
    const m = machineRef.current;
    const activeHint = m.hintStep > 0 ? HINT_MESSAGES[m.hintStep as 1 | 2 | 3] : null;
    const speaker = activeHint ? 'nala' : m.feedbackSpeaker;
    const text = activeHint ? activeHint.text : m.feedbackText;
    const audioUrl = activeHint ? activeHint.audioUrl : m.feedbackAudioUrl || L1_AUDIO.machineStart;
    audioEngine.playDialogueVoice(speaker, text, audioUrl);
  }, []);

  // Level 2 Máquina Sumadora handlers
  const commitRiverScale = useCallback((next: RiverScaleState) => {
    riverScaleRef.current = next;
    setRiverScaleState(next);
  }, []);

  const launchLevel2FarewellVideo = useCallback(() => {
    if (level2FarewellLaunchedRef.current) return;
    level2FarewellLaunchedRef.current = true;
    if (riverSolvedVideoTimerRef.current !== null) {
      window.clearTimeout(riverSolvedVideoTimerRef.current);
      riverSolvedVideoTimerRef.current = null;
    }
    const elapsedSeconds = Math.max(1, (Date.now() - playStartTimeRef.current) / 1000);
    const sniffCount = sniffCountRef.current;
    const updatedProgress = recordLevelCompletion(
      progressRef.current,
      2,
      elapsedSeconds,
      sniffCount,
    );
    saveProgress(updatedProgress);
    setProgress(updatedProgress);
    setFinalStats({ elapsedSeconds, sniffCount });
    audioEngine.stopVoice();
    audioEngine.stopLevelMusic();
    setPhase('farewell_video');
  }, []);

  const waitAndLaunchLevel2Farewell = useCallback(() => {
    if (level2FarewellLaunchedRef.current) return;
    if (audioEngine.isVoiceSpeaking()) {
      riverSolvedVideoTimerRef.current = window.setTimeout(waitAndLaunchLevel2Farewell, 600);
      return;
    }
    launchLevel2FarewellVideo();
  }, [launchLevel2FarewellVideo]);

  const speakRiverFeedback = useCallback(
    (next: RiverScaleState, prev: RiverScaleState) => {
      if (next.lastEvent === 'victory' && !prev.unlocked) {
        audioEngine.playBridgeAssemble();
        if (riverSolvedVideoTimerRef.current !== null) {
          window.clearTimeout(riverSolvedVideoTimerRef.current);
        }
        const isMutedNow = audioEngine.isMuted();
        riverSolvedVideoTimerRef.current = window.setTimeout(
          waitAndLaunchLevel2Farewell,
          getLevel2FarewellFallbackDelayMs(isMutedNow),
        );
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl || L2_AUDIO.machineSolved,
          () => {
            if (level2FarewellLaunchedRef.current) return;
            if (riverSolvedVideoTimerRef.current !== null) {
              window.clearTimeout(riverSolvedVideoTimerRef.current);
            }
            riverSolvedVideoTimerRef.current = window.setTimeout(
              launchLevel2FarewellVideo,
              LEVEL2_FAREWELL_POST_VOICE_DELAY_MS,
            );
          },
        );
        return;
      }
    if (next.lastEvent === 'tied') {
      audioEngine.playRopeTie();
      audioEngine.playDialogueVoice(
        next.feedbackSpeaker,
        next.feedbackText,
        next.feedbackAudioUrl || L2_AUDIO.machineTiedMax,
      );
      return;
    }
    if (next.lastEvent === 'hint' || next.lastEvent === 'encouragement') {
      if (next.isShaking) {
        audioEngine.playCreakWarning();
      }
      audioEngine.playDialogueVoice(
        next.feedbackSpeaker,
        next.feedbackText,
        next.feedbackAudioUrl || L2_AUDIO.machineErrCountAgain,
      );
      return;
    }
    if (next.lastEvent === 'place') {
      audioEngine.playTubeDrop(next.step === 'add_c' ? 'C' : next.step === 'add_d' ? 'D' : 'U');
      audioEngine.playDialogueVoice(
        next.feedbackSpeaker,
        next.feedbackText,
        next.feedbackAudioUrl || L2_AUDIO.machineLoad,
      );
      return;
    }
    if (next.lastEvent === 'none') return;
      audioEngine.playDialogueVoice(
        next.feedbackSpeaker,
        next.feedbackText,
        next.feedbackAudioUrl || L2_AUDIO.machineLoad,
      );
    },
    [launchLevel2FarewellVideo, waitAndLaunchLevel2Farewell],
  );

  const handleLoadRiverHopper = useCallback(
    (source: 'warehouse' | 'river') => {
      const prev = riverScaleRef.current;
      const next = loadHopperLogs(prev, source);
      if (next === prev) return;
      audioEngine.playChuteSlide();
      speakRiverFeedback(next, prev);
      commitRiverScale(next);
    },
    [commitRiverScale, speakRiverFeedback],
  );

  const handleMoveRiverUnits = useCallback(
    (source: 'hunter' | 'maxOne' | 'maxAll') => {
      const prev = riverScaleRef.current;
      const next = moveUnitsToBox(prev, source);
      if (next === prev) return;
      audioEngine.playChuteSlide();
      if (next.lastEvent !== 'none') speakRiverFeedback(next, prev);
      commitRiverScale(next);
    },
    [commitRiverScale, speakRiverFeedback],
  );

  const handleSelectTenRiverAuto = useCallback(() => {
    const next = selectTenUnitsAuto(riverScaleRef.current);
    audioEngine.playLassoCast();
    commitRiverScale(next);
  }, [commitRiverScale]);

  const handleMoveRiverTens = useCallback(
    (source: 'carry' | 'hunter') => {
      const prev = riverScaleRef.current;
      const next = moveTensToBox(prev, source);
      if (next === prev) return;
      audioEngine.playChuteSlide();
      if (next.lastEvent !== 'none') speakRiverFeedback(next, prev);
      commitRiverScale(next);
    },
    [commitRiverScale, speakRiverFeedback],
  );

  const handleMoveRiverHundreds = useCallback(
    (source: 'hunter' | 'maxOne' | 'maxAll') => {
      const prev = riverScaleRef.current;
      const next = moveHundredsToBox(prev, source);
      if (next === prev) return;
      audioEngine.playChuteSlide();
      if (next.lastEvent !== 'none') speakRiverFeedback(next, prev);
      commitRiverScale(next);
    },
    [commitRiverScale, speakRiverFeedback],
  );

  const handleAppendRiverDigit = useCallback(
    (digit: string) => {
      const prev = riverScaleRef.current;
      const next = appendMachineDigit(prev, digit);
      if (next === prev) return;
      audioEngine.playTubeDrop('U');
      commitRiverScale(next);
    },
    [commitRiverScale],
  );

  const handleBackspaceRiverDigit = useCallback(() => {
    const prev = riverScaleRef.current;
    const next = backspaceMachineInput(prev);
    if (next !== prev) commitRiverScale(next);
  }, [commitRiverScale]);

  const handleSubmitRiverAnswer = useCallback(() => {
    const prev = riverScaleRef.current;
    const next = submitMachineAnswer(prev);
    if (next === prev) return;
    if (!next.isShaking) audioEngine.playWoodHammer();
    speakRiverFeedback(next, prev);
    commitRiverScale(next);
  }, [commitRiverScale, speakRiverFeedback]);

  const handleToggleSelectRiverUnit = useCallback(
    (idx: number) => {
      const next = toggleSelectUnitLog(riverScaleRef.current, idx);
      commitRiverScale(next);
    },
    [commitRiverScale],
  );

  const handleLassoRiverUnit = useCallback(
    (idx: number) => {
      const next = addUnitToLassoSelection(riverScaleRef.current, idx);
      commitRiverScale(next);
    },
    [commitRiverScale],
  );

  const handleTieRiverUnits = useCallback(() => {
    const prev = riverScaleRef.current;
    const next = tieSelectedUnitsToTen(prev);
    speakRiverFeedback(next, prev);
    commitRiverScale(next);
  }, [commitRiverScale, speakRiverFeedback]);

  const handleVerifyRiverScale = useCallback(() => {
    const prev = riverScaleRef.current;
    const next = verifyOrAdvanceRiverHint(prev);
    if (next.hintStep === 3 && prev.hintStep < 3) {
      audioEngine.playRopeTie();
    }
    speakRiverFeedback(next, prev);
    commitRiverScale(next);
  }, [commitRiverScale, speakRiverFeedback]);

  const handleReplayRiverVoice = useCallback(() => {
    const s = riverScaleRef.current;
    const isFinalSolved = s.unlocked && !level2FarewellLaunchedRef.current;
    if (isFinalSolved) {
      if (riverSolvedVideoTimerRef.current !== null) {
        window.clearTimeout(riverSolvedVideoTimerRef.current);
      }
      riverSolvedVideoTimerRef.current = window.setTimeout(
        waitAndLaunchLevel2Farewell,
        getLevel2FarewellFallbackDelayMs(audioEngine.isMuted()),
      );
    }
    audioEngine.playDialogueVoice(
      s.feedbackSpeaker,
      s.feedbackText,
      s.feedbackAudioUrl || L2_AUDIO.machineLoad,
      isFinalSolved
        ? () => {
            if (level2FarewellLaunchedRef.current) return;
            if (riverSolvedVideoTimerRef.current !== null) {
              window.clearTimeout(riverSolvedVideoTimerRef.current);
            }
            riverSolvedVideoTimerRef.current = window.setTimeout(
              launchLevel2FarewellVideo,
              LEVEL2_FAREWELL_POST_VOICE_DELAY_MS,
            );
          }
        : undefined,
    );
  }, [launchLevel2FarewellVideo, waitAndLaunchLevel2Farewell]);

  // Level 3 Tanque de Extracción handlers
  const commitExtractionTank = useCallback((next: ExtractionTankState) => {
    extractionTankRef.current = next;
    setExtractionTankState(next);
  }, []);

  const speakTankFeedback = useCallback(
    (next: ExtractionTankState, prev: ExtractionTankState) => {
      if (next.lastEvent === 'victory' && !prev.unlocked) {
        audioEngine.playFusion();
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl || undefined,
        );
        return;
      }
      if (next.lastEvent === 'illuminated') {
        audioEngine.playFlashlightPulse();
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl || undefined,
        );
        return;
      }
      if (next.lastEvent === 'shatter') {
        audioEngine.playCrystalShatter();
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl || undefined,
        );
        return;
      }
      if (next.lastEvent === 'phase_advance') {
        audioEngine.playFusion();
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl || undefined,
        );
        return;
      }
      if (next.lastEvent === 'extract') {
        audioEngine.playFunnelExtract();
        return;
      }
      if (next.lastEvent === 'hint' || next.lastEvent === 'encouragement') {
        if (next.isShaking) {
          audioEngine.playCreakWarning();
        }
        audioEngine.playDialogueVoice(
          next.feedbackSpeaker,
          next.feedbackText,
          next.feedbackAudioUrl || undefined,
        );
        return;
      }
      if (next.lastEvent === 'none') return;
      audioEngine.playDialogueVoice(
        next.feedbackSpeaker,
        next.feedbackText,
        next.feedbackAudioUrl || undefined,
      );
    },
    [],
  );

  const handleRevealFrost = useCallback(() => {
    const prev = extractionTankRef.current;
    const next = revealTankFrostWithLantern(prev);
    if (next === prev) return;
    speakTankFeedback(next, prev);
    commitExtractionTank(next);
  }, [commitExtractionTank, speakTankFeedback]);

  const handleAnswerUnderstandUnits = useCallback(
    (canSubtractWithoutRegrouping: boolean) => {
      const prev = extractionTankRef.current;
      const next = answerUnderstandUnits(prev, canSubtractWithoutRegrouping);
      if (next === prev) return;
      speakTankFeedback(next, prev);
      commitExtractionTank(next);
    },
    [commitExtractionTank, speakTankFeedback],
  );

  const handleShatterTenBar = useCallback(() => {
    const prev = extractionTankRef.current;
    const next = shatterTenBarOnAnvil(prev);
    if (next === prev) return;
    speakTankFeedback(next, prev);
    commitExtractionTank(next);
  }, [commitExtractionTank, speakTankFeedback]);

  const handleShatterHundredBox = useCallback(() => {
    const prev = extractionTankRef.current;
    const next = shatterHundredBoxOnAnvil(prev);
    if (next === prev) return;
    speakTankFeedback(next, prev);
    commitExtractionTank(next);
  }, [commitExtractionTank, speakTankFeedback]);

  const handleExtractCrystal = useCallback(
    (kind: 'U' | 'D' | 'C', amount = 1) => {
      const prev = extractionTankRef.current;
      const next = extractFromTank(prev, kind, amount);
      if (next === prev) return;
      speakTankFeedback(next, prev);
      commitExtractionTank(next);
    },
    [commitExtractionTank, speakTankFeedback],
  );

  const handleReturnFromFunnel = useCallback(
    (kind: 'U' | 'D' | 'C', amount = 1) => {
      const prev = extractionTankRef.current;
      const next = returnToTankFromFunnel(prev, kind, amount);
      if (next === prev) return;
      audioEngine.playTubeDrop(kind);
      commitExtractionTank(next);
    },
    [commitExtractionTank],
  );

  const handleSelectTankResultCol = useCallback(
    (col: 'C' | 'D' | 'U') => {
      const next = selectTankResultCol(extractionTankRef.current, col);
      commitExtractionTank(next);
    },
    [commitExtractionTank],
  );

  const handleSetTankResultDigit = useCallback(
    (digit: number, col?: 'C' | 'D' | 'U') => {
      const prev = extractionTankRef.current;
      const next = setTankResultDigit(prev, digit, col);
      if (next === prev) return;
      audioEngine.playTubeDrop(col ?? prev.activeResultCol);
      commitExtractionTank(next);
    },
    [commitExtractionTank],
  );

  const handleClearTankResultDigit = useCallback(
    (col?: 'C' | 'D' | 'U') => {
      const next = clearTankResultDigit(extractionTankRef.current, col);
      commitExtractionTank(next);
    },
    [commitExtractionTank],
  );

  const handleSubmitTankVerification = useCallback(() => {
    const prev = extractionTankRef.current;
    const next = submitTankVerification(prev);
    if (next === prev) return;
    if (!next.isShaking && next.unlocked) {
      audioEngine.playWoodHammer();
      audioEngine.prefetchVoiceLines([
        {
          speaker: 'luna',
          text: VICTORY_LEVEL3_DIALOGUES[0].voiceText || VICTORY_LEVEL3_DIALOGUES[0].text,
        },
      ]);
    }
    speakTankFeedback(next, prev);
    commitExtractionTank(next);
  }, [commitExtractionTank, speakTankFeedback]);

  const handleManualTankHint = useCallback(() => {
    const prev = extractionTankRef.current;
    const next = triggerManualTankHint(prev);
    speakTankFeedback(next, prev);
    commitExtractionTank(next);
  }, [commitExtractionTank, speakTankFeedback]);

  const handleReplayTankVoice = useCallback(() => {
    const t = extractionTankRef.current;
    audioEngine.playDialogueVoice(
      t.feedbackSpeaker,
      t.feedbackText,
      t.feedbackAudioUrl || undefined,
    );
  }, []);

  const launchLevel3FarewellVideo = useCallback(() => {
    if (level3FarewellLaunchedRef.current) return;
    level3FarewellLaunchedRef.current = true;
    if (level3FarewellTimerRef.current !== null) {
      window.clearTimeout(level3FarewellTimerRef.current);
      level3FarewellTimerRef.current = null;
    }
    audioEngine.stopVoice();
    audioEngine.stopLevelMusic();
    setPhase('farewell_video');
  }, []);

  const waitAndLaunchLevel3Farewell = useCallback(() => {
    if (level3FarewellLaunchedRef.current || !level3CinematicAnimDoneRef.current) return;
    const waitingForVoice = shouldWaitForLevel3VictoryVoice({
      muted: audioEngine.isMuted(),
      voiceEnded: level3VictoryVoiceDoneRef.current,
      isVoiceSpeaking: audioEngine.isVoiceSpeaking(),
    });
    const timedOut =
      level3VoiceFallbackAtRef.current > 0 && Date.now() >= level3VoiceFallbackAtRef.current;
    if (waitingForVoice && !timedOut) {
      level3FarewellTimerRef.current = window.setTimeout(waitAndLaunchLevel3Farewell, 450);
      return;
    }
    launchLevel3FarewellVideo();
  }, [launchLevel3FarewellVideo]);

  const launchLevel4FarewellVideo = useCallback(() => {
    if (level4FarewellLaunchedRef.current) return;
    level4FarewellLaunchedRef.current = true;
    if (level4FarewellTimerRef.current !== null) {
      window.clearTimeout(level4FarewellTimerRef.current);
      level4FarewellTimerRef.current = null;
    }
    audioEngine.stopVoice();
    audioEngine.stopLevelMusic();
    setPhase('farewell_video');
  }, []);

  const waitAndLaunchLevel4Farewell = useCallback(() => {
    if (level4FarewellLaunchedRef.current || !level4CinematicAnimDoneRef.current) return;
    const waitingForVoice = shouldWaitForLevel4VictoryVoice({
      muted: audioEngine.isMuted(),
      voiceEnded: level4VictoryVoiceDoneRef.current,
      isVoiceSpeaking: audioEngine.isVoiceSpeaking(),
    });
    const timedOut =
      level4VoiceFallbackAtRef.current > 0 && Date.now() >= level4VoiceFallbackAtRef.current;
    if (waitingForVoice && !timedOut) {
      level4FarewellTimerRef.current = window.setTimeout(waitAndLaunchLevel4Farewell, 450);
      return;
    }
    launchLevel4FarewellVideo();
  }, [launchLevel4FarewellVideo]);

  const finishCinematicVictory = useCallback(() => {
    if (cinematicDoneRef.current) return;
    cinematicDoneRef.current = true;
    if (cinematicFallbackTimerRef.current !== null) {
      window.clearTimeout(cinematicFallbackTimerRef.current);
      cinematicFallbackTimerRef.current = null;
    }
    const vLines =
      level === 5
        ? VICTORY_LEVEL5_DIALOGUES
        : level === 4
          ? VICTORY_LEVEL4_DIALOGUES
          : level === 3
            ? VICTORY_LEVEL3_DIALOGUES
            : level === 2
              ? VICTORY_LEVEL2_DIALOGUES
              : VICTORY_DIALOGUE_LINES;
    const elapsedSeconds = Math.max(1, (Date.now() - playStartTimeRef.current) / 1000);
    const sniffCount = sniffCountRef.current;
    const updatedProgress = recordLevelCompletion(
      progressRef.current,
      level,
      elapsedSeconds,
      sniffCount,
    );
    saveProgress(updatedProgress);
    setProgress(updatedProgress);

    setFinalStats({
      elapsedSeconds,
      sniffCount,
    });

    if (level === 2) {
      launchLevel2FarewellVideo();
      return;
    }

    if (level === 3) {
      level3CinematicAnimDoneRef.current = true;
      if (level3VictoryVoiceDoneRef.current || audioEngine.isMuted()) {
        if (level3FarewellTimerRef.current !== null) {
          window.clearTimeout(level3FarewellTimerRef.current);
        }
        level3FarewellTimerRef.current = window.setTimeout(
          launchLevel3FarewellVideo,
          audioEngine.isMuted() ? 600 : LEVEL3_FAREWELL_POST_VOICE_DELAY_MS,
        );
      } else {
        waitAndLaunchLevel3Farewell();
      }
      return;
    }

    if (level === 4) {
      level4CinematicAnimDoneRef.current = true;
      if (level4VictoryVoiceDoneRef.current || audioEngine.isMuted()) {
        if (level4FarewellTimerRef.current !== null) {
          window.clearTimeout(level4FarewellTimerRef.current);
        }
        level4FarewellTimerRef.current = window.setTimeout(
          launchLevel4FarewellVideo,
          audioEngine.isMuted() ? 600 : LEVEL4_FAREWELL_POST_VOICE_DELAY_MS,
        );
      } else {
        waitAndLaunchLevel4Farewell();
      }
      return;
    }

    if (level === 1 || level === 5) {
      audioEngine.stopVoice();
      audioEngine.stopLevelMusic();
      setPhase('farewell_video');
      return;
    }

    audioEngine.playVictoryFanfare();
    setPhase('victory');
    audioEngine.queueDialogueVoiceAfterCurrent(
      'max',
      vLines[1].voiceText || vLines[1].text,
      vLines[1].audioUrl,
    );
  }, [
    launchLevel2FarewellVideo,
    launchLevel3FarewellVideo,
    launchLevel4FarewellVideo,
    level,
    waitAndLaunchLevel3Farewell,
    waitAndLaunchLevel4Farewell,
  ]);

  const handleFinishFarewellVideo = useCallback(() => {
    if (level === 5) {
      handleBackToTitle();
      return;
    }
    if (level === 4) {
      handleStartLevel(5);
      return;
    }
    if (level === 1) {
      handleStartLevel(2);
      return;
    }
    if (level === 3) {
      handleStartLevel(4);
      return;
    }
    handleStartLevel(3);
  }, [handleBackToTitle, handleStartLevel, level]);

  const handleUnlockGate = useCallback(() => {
    if (level === 2) {
      launchLevel2FarewellVideo();
      return;
    }
    audioEngine.playGearTurn();
    cinematicDoneRef.current = false;
    if (level === 3) {
      if (level3FarewellTimerRef.current !== null) {
        window.clearTimeout(level3FarewellTimerRef.current);
        level3FarewellTimerRef.current = null;
      }
      level3FarewellLaunchedRef.current = false;
      level3CinematicAnimDoneRef.current = false;
      level3VictoryVoiceDoneRef.current = false;
      level3VoiceFallbackAtRef.current =
        Date.now() + getLevel3FarewellFallbackDelayMs(audioEngine.isMuted());
    }
    if (level === 4) {
      if (level4FarewellTimerRef.current !== null) {
        window.clearTimeout(level4FarewellTimerRef.current);
        level4FarewellTimerRef.current = null;
      }
      level4FarewellLaunchedRef.current = false;
      level4CinematicAnimDoneRef.current = false;
      level4VictoryVoiceDoneRef.current = false;
      level4VoiceFallbackAtRef.current =
        Date.now() + getLevel4FarewellFallbackDelayMs(audioEngine.isMuted());
    }
    if (level === 5) {
      commitOakState({
        ...oakStateRef.current,
        gateUnlocked: true,
        staircaseGrown: true,
      });
    } else if (level === 4) {
      commitMeadowState({
        ...meadowStateRef.current,
        gateUnlocked: true,
        basketUnlocked: true,
      });
    }
    setPhase('cinematic');

    const guideSpeaker =
      level === 5 ? 'simba' : level === 4 ? 'lula' : level === 3 ? 'luna' : 'nala';
    const vLines =
      level === 5
        ? VICTORY_LEVEL5_DIALOGUES
        : level === 4
          ? VICTORY_LEVEL4_DIALOGUES
          : level === 3
            ? VICTORY_LEVEL3_DIALOGUES
            : VICTORY_DIALOGUE_LINES;
    audioEngine.playDialogueVoice(
      guideSpeaker,
      vLines[0].voiceText || vLines[0].text,
      vLines[0].audioUrl,
      level === 3
        ? () => {
            level3VictoryVoiceDoneRef.current = true;
            if (level3CinematicAnimDoneRef.current && !level3FarewellLaunchedRef.current) {
              if (level3FarewellTimerRef.current !== null) {
                window.clearTimeout(level3FarewellTimerRef.current);
              }
              level3FarewellTimerRef.current = window.setTimeout(
                launchLevel3FarewellVideo,
                LEVEL3_FAREWELL_POST_VOICE_DELAY_MS,
              );
            }
          }
        : level === 4
          ? () => {
              level4VictoryVoiceDoneRef.current = true;
              if (level4CinematicAnimDoneRef.current && !level4FarewellLaunchedRef.current) {
                if (level4FarewellTimerRef.current !== null) {
                  window.clearTimeout(level4FarewellTimerRef.current);
                }
                level4FarewellTimerRef.current = window.setTimeout(
                  launchLevel4FarewellVideo,
                  LEVEL4_FAREWELL_POST_VOICE_DELAY_MS,
                );
              }
            }
          : undefined,
    );

    const start = performance.now();
    const duration = level === 5 ? 1600 : level === 4 ? 1500 : level === 3 ? 1500 : 1650;
    const delayMs = level === 5 ? 900 : level === 4 ? 1100 : level === 3 ? 1300 : 0;
    const animateGate = (now: number) => {
      const elapsed = now - start;
      const p = elapsed <= delayMs ? 0 : Math.min(1, (elapsed - delayMs) / duration);
      setGateOpenProgress(p);
      if (p < 1) {
        requestAnimationFrame(animateGate);
      }
    };
    requestAnimationFrame(animateGate);

    if (cinematicFallbackTimerRef.current !== null) {
      window.clearTimeout(cinematicFallbackTimerRef.current);
    }
    // Safety fallback if WebGL loop pauses/context loses; normal completion comes from GameCanvas onCinematicComplete
    cinematicFallbackTimerRef.current = window.setTimeout(
      finishCinematicVictory,
      level >= 2 ? 35000 : 12000,
    );
  }, [
    commitMeadowState,
    commitOakState,
    finishCinematicVictory,
    launchLevel2FarewellVideo,
    launchLevel3FarewellVideo,
    launchLevel4FarewellVideo,
    level,
  ]);

  const handleReplayVictoryVoice = useCallback(() => {
    const guideSpeaker =
      level === 5 ? 'simba' : level === 4 ? 'lula' : level === 3 ? 'luna' : level === 2 ? 'hunter' : 'nala';
    const vLines =
      level === 5
        ? VICTORY_LEVEL5_DIALOGUES
        : level === 4
          ? VICTORY_LEVEL4_DIALOGUES
          : level === 3
            ? VICTORY_LEVEL3_DIALOGUES
            : level === 2
              ? VICTORY_LEVEL2_DIALOGUES
              : VICTORY_DIALOGUE_LINES;
    audioEngine.playDialogueVoice(
      guideSpeaker,
      vLines[0].voiceText || vLines[0].text,
      vLines[0].audioUrl,
      () => {
        audioEngine.playDialogueVoice(
          'max',
          vLines[1].voiceText || vLines[1].text,
          vLines[1].audioUrl,
        );
      },
    );
  }, [level]);

  const handleHudUpdate = useCallback(
    (partial: Partial<HudSnapshot>) => {
      setHud((prev) => ({ ...prev, ...partial, level, phase }));
    },
    [level, phase],
  );

  const currentDialogue = dialogueQueue[dialogueIdx];

  const interactLabel =
    hud.nearInteractable === 'machine'
      ? 'Usar Máquina'
      : hud.nearInteractable === 'gate'
        ? 'Abrir Portón'
        : hud.nearInteractable === 'nala'
          ? 'Hablar con Nala'
          : hud.nearInteractable === 'scale'
            ? 'Máquina Sumadora'
            : hud.nearInteractable === 'totem'
              ? 'Colocar Insignia'
              : hud.nearInteractable === 'tank'
                ? 'Máquina Central'
                : hud.nearInteractable === 'bronzeDoor'
                  ? 'Puerta de Bronce'
                  : hud.nearInteractable === 'luna'
                    ? 'Hablar con Luna'
                    : hud.nearInteractable === 'lula'
                      ? 'Hablar con Lula'
                      : hud.nearInteractable === 'flowerArch'
                        ? 'Arco de Flores'
                        : hud.nearInteractable === 'meadow1' ||
                            hud.nearInteractable === 'meadow2' ||
                            hud.nearInteractable === 'meadow3' ||
                            hud.nearInteractable === 'meadow4'
                          ? 'Repartir Alimentos'
                          : hud.nearInteractable === 'simba'
                            ? 'Preguntar a Simba'
                            : hud.nearInteractable === 'oak1' ||
                                hud.nearInteractable === 'oak2' ||
                                hud.nearInteractable === 'oak3' ||
                                hud.nearInteractable === 'oak4'
                              ? 'Mesa de Carpintería'
                              : hud.nearInteractable === 'refuge1' ||
                                  hud.nearInteractable === 'refuge2' ||
                                  hud.nearInteractable === 'refuge3' ||
                                  hud.nearInteractable === 'refuge4'
                                ? 'Instalar en Refugio'
                                : hud.nearInteractable === 'pantryChest'
                                  ? oakState.carryingKind === 'remainder'
                                    ? 'Guardar sobrante en Despensa'
                                    : 'Despensa Comunitaria'
                                  : hud.nearInteractable === 'elev12' ||
                                      hud.nearInteractable === 'elev23' ||
                                      hud.nearInteractable === 'elev34'
                                    ? (() => {
                                        const eId = hud.nearInteractable;
                                        const eState = oakElevatorsRef.current[eId];
                                        const eSpec = OAK_ELEVATORS.find((e) => e.id === eId);
                                        if (!eState.unlocked || !eSpec) return 'Montacargas (Bloqueado)';
                                        const py = hud.playerY ?? 0;
                                        const atBottom = py < (eSpec.bottomY + eSpec.topY) * 0.5;
                                        const cageHere = atBottom ? eState.progress < 0.25 : eState.progress > 0.75;
                                        if (!cageHere) return 'Llamar Montacargas';
                                        const cageY = getOakElevatorY(eSpec, eState);
                                        const nextDir = eState.progress < 0.5 ? 'Subir' : 'Bajar';
                                        return Math.abs(py - cageY) < 1.0 ? `${nextDir} en Montacargas` : 'Usar Montacargas';
                                      })()
                                    : hud.nearInteractable === 'oakMechanism'
                                      ? 'Puerta del Árbol Milenario · Insignia'
                                      : 'Hablar con Hunter';

  const isUnlocked =
    level === 5
      ? oakState.allCompleted
      : level === 4
        ? meadowState.allCompleted
        : level === 3
          ? extractionTankState.unlocked
          : level === 2
            ? riverScaleState.unlocked
            : machineState.unlocked;

  return (
    <main className="relative w-full h-full overflow-hidden">
      <GameCanvas
        level={level}
        phase={phase}
        seedsRef={seedsRef}
        machineRef={machineRef}
        riverLogsRef={riverLogsRef}
        riverScaleRef={riverScaleRef}
        caveLeversRef={caveLeversRef}
        caveSecretsRef={caveSecretsRef}
        extractionTankRef={extractionTankRef}
        meadowFoodsRef={meadowFoodsRef}
        meadowStateRef={meadowStateRef}
        oakStateRef={oakStateRef}
        oakElevatorsRef={oakElevatorsRef}
        gateOpenProgress={gateOpenProgress}
        resetCounter={resetCounter}
        virtualInputRef={virtualInputRef}
        bridgeRef={canvasBridgeRef}
        onSeedCollected={handleSeedCollected}
        onSniffUsed={handleSniffOrLassoUsed}
        onRiverLogCollected={handleRiverLogCollected}
        onLassoUsed={handleSniffOrLassoUsed}
        onCaveLeverLit={handleCaveLeverLit}
        onCaveSecretFound={handleCaveSecretFound}
        onFlashlightUsed={handleSniffOrLassoUsed}
        onMeadowFoodCollected={handleMeadowFoodCollected}
        onPrecisionGlovesUsed={handleSniffOrLassoUsed}
        onSniffFeedback={(msg) => setPickupBanner(msg)}
        onLunaGuidance={handleLunaGuidance}
        onSimbaContextEvent={handleSimbaContextEvent}
        onOakOpenBasket={handleOakOpenBasket}
        onToggleMap={handleToggleMap}
        onInteractTarget={handleInteractTarget}
        onHudUpdate={handleHudUpdate}
        onTogglePause={handleTogglePause}
        onToggleMute={handleToggleMute}
        onCinematicComplete={finishCinematicVictory}
      />

      {phase === 'title' && <TitleOverlay progress={progress} onStartLevel={handleStartLevel} />}

      {phase === 'mission_intro' && level !== 5 && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#140e07]/52">
          <div
            role="dialog"
            aria-label={`Max y el Bosque Mágico · Nivel ${level}`}
            data-testid={`level${level}-mission-intro`}
            className="w-full max-w-lg rounded-2xl border-2 border-[#fbbf24]/85 bg-[#1c150e] text-[#faf4e6] shadow-2xl p-6 sm:p-7 text-center"
          >
            <div className="flex items-center justify-center gap-2.5 mb-3">
              <CharacterAvatar speaker="max" expression="feliz" portraits={portraits} size="md" />
              <CharacterAvatar
                speaker={level === 4 ? 'lula' : level === 3 ? 'luna' : level === 2 ? 'hunter' : 'nala'}
                expression={level === 4 ? 'alegre' : level === 3 ? 'sabia' : level === 2 ? 'alegre' : 'alegre'}
                portraits={portraits}
                size="md"
              />
            </div>
            <span className="inline-block px-3 py-1 rounded-lg bg-[#2f2314] border border-[#fbbf24]/50 text-[11px] font-bold uppercase tracking-wider text-[#fde047]">
              Max y el Bosque Mágico · Nivel {level}
            </span>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#fde047] leading-tight">
              {level === 2
                ? 'El Río de las Sumas'
                : level === 3
                  ? 'La Cueva de los Enigmas'
                  : level === 4
                    ? 'La Pradera de los Amigos Hambrientos'
                    : 'El Vivero de las Semillas Perdidas'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#f5ead4] leading-relaxed">
              {level === 2 ? (
                <>
                  ¿Listo para continuar la aventura? Pulsa <strong>Iniciar</strong> para llegar al río junto a Max y Hunter, pescar 308 troncos y reconstruir el puente.
                </>
              ) : level === 3 ? (
                <>
                  ¿Listo para explorar la cueva? Pulsa <strong>Iniciar</strong> para acompañar a Max y Luna con tu Linterna de Cristal y descifrar el enigma de los 523 cristales.
                </>
              ) : level === 4 ? (
                <>
                  ¿Listo para ayudar en la pradera? Pulsa <strong>Iniciar</strong> para explorar junto a Max y Lula y repartir los alimentos en grupos iguales para cada familia.
                </>
              ) : (
                <>
                  ¿Listo para comenzar la aventura? Pulsa <strong>Iniciar</strong> para entrar al vivero junto a Max y Nala y rescatar las 134 semillas mágicas.
                </>
              )}
            </p>
            <button
              type="button"
              data-start="true"
              data-testid={`start-level${level}-iniciar-btn`}
              onClick={() => {
                audioEngine.unlock();
                startDialogue(
                  level === 4
                    ? INITIAL_LEVEL4_DIALOGUES
                    : level === 3
                      ? INITIAL_LEVEL3_DIALOGUES
                      : level === 2
                        ? INITIAL_LEVEL2_DIALOGUES
                        : INITIAL_DIALOGUES,
                );
              }}
              className="mt-6 w-full py-3.5 px-6 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] active:scale-[0.98] text-[#181209] font-extrabold text-base sm:text-lg tracking-wide shadow-lg transition-transform cursor-pointer"
            >
              Iniciar
            </button>
          </div>
        </div>
      )}

      {phase === 'mission_intro' && level === 5 && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#140e07]/48">
          <div
            role="dialog"
            aria-label={L5_MISSION_CARD.title}
            data-testid="level5-mission-intro"
            className="w-full max-w-lg rounded-2xl border-2 border-[#fbbf24]/85 bg-[#1c150e] text-[#faf4e6] shadow-2xl p-6 sm:p-7 text-center"
          >
            <div className="flex items-center justify-center gap-2.5 mb-3">
              <CharacterAvatar speaker="max" expression="feliz" portraits={portraits} size="md" />
              <CharacterAvatar speaker="simba" expression="alegre" portraits={portraits} size="md" />
            </div>
            <span className="inline-block px-3 py-1 rounded-lg bg-[#2f2314] border border-[#fbbf24]/50 text-[11px] font-bold uppercase tracking-wider text-[#fde047]">
              Max y el Bosque Mágico · Nivel 5
            </span>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#fde047] leading-tight">
              {L5_MISSION_CARD.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#f5ead4] leading-relaxed">
              {L5_MISSION_CARD.body}
            </p>
            <button
              type="button"
              data-start="true"
              data-testid="start-level5-mission-btn"
              onClick={() => {
                audioEngine.unlock();
                startDialogue(INITIAL_LEVEL5_DIALOGUES);
              }}
              className="mt-6 w-full py-3.5 px-6 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.98] text-[#181209] font-extrabold text-base sm:text-lg tracking-wide shadow-lg transition-transform cursor-pointer"
            >
              Iniciar
            </button>
          </div>
        </div>
      )}

      {phase !== 'title' &&
        phase !== 'intro_video' &&
        phase !== 'mission_intro' &&
        phase !== 'farewell_video' &&
        phase !== 'victory' && (
        <GameHud
          hud={hud}
          muted={muted}
          machineUnlocked={isUnlocked}
          showMinimap={phase === 'playing'}
          onToggleMute={handleToggleMute}
          onTogglePause={handleTogglePause}
          onRestart={handleRestart}
          onOpenMap={level === 3 || level === 4 || level === 5 ? handleToggleMap : undefined}
          onOpenLightsGuide={level === 3 ? handleToggleLightsGuide : undefined}
          onTriggerLunaHint={
            level === 3 || level === 4 || level === 5 ? handleTriggerLunaHint : undefined
          }
          onRecenterCamera={
            level === 3 || level === 4 || level === 5
              ? () => canvasBridgeRef.current?.recenterCamera()
              : undefined
          }
          onOpenBasket={level === 4 ? handleOpenMagicBasket : undefined}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {phase === 'playing' && pickupBanner && (
        <div className="fixed top-[max(6.2rem,env(safe-area-inset-top))] sm:top-4 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-1.5rem)] sm:max-w-md px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#18150f]/92 border border-[#fde047]/65 text-xs sm:text-sm font-semibold text-[#fde047] shadow-xl pointer-events-none text-center">
          {pickupBanner}
        </div>
      )}

      {(level === 3 || level === 4 || level === 5) &&
        phase === 'playing' &&
        lunaToast &&
        !mapOpen &&
        !lightsGuideOpen &&
        !basketOpen && (
          <div
            data-testid="luna-guidance-toast"
            className={`fixed bottom-[max(6.4rem,env(safe-area-inset-bottom))] sm:bottom-24 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-1.5rem)] sm:max-w-lg px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm shadow-2xl flex items-center gap-2.5 pointer-events-auto ${
              level === 5
                ? 'bg-[#1f170f]/95 border border-[#fbbf24]/75 text-[#fef3c7]'
                : level === 4
                  ? 'bg-[#121e16]/95 border border-[#34d399]/70 text-[#ecfdf5]'
                  : 'bg-[#11172b]/95 border border-[#a78bfa]/70 text-[#e2e8f0]'
            }`}
          >
            <CharacterAvatar
              speaker={level === 5 ? 'simba' : level === 4 ? 'lula' : 'luna'}
              expression={level === 5 ? 'explicando' : level === 4 ? 'curiosa' : 'sabia'}
              portraits={portraits}
              size="sm"
            />
            <span
              className={`font-bold shrink-0 ${
                level === 5
                  ? 'text-[#fbbf24]'
                  : level === 4
                    ? 'text-[#fde047]'
                    : 'text-[#c4b5fd]'
              }`}
            >
              {level === 5 ? 'Simba:' : level === 4 ? 'Lula:' : 'Luna:'}
            </span>
            <span className="leading-snug flex-1">{lunaToast.text}</span>
            {lunaToast.suggestMap && (
              <button
                type="button"
                onClick={() => {
                  setLunaToast(null);
                  setMapOpen(true);
                }}
                className={`px-2.5 py-1 rounded-lg font-bold text-xs shrink-0 cursor-pointer ${
                  level === 5
                    ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#181209]'
                    : level === 4
                      ? 'bg-[#10b981] hover:bg-[#34d399] text-[#052e16]'
                      : 'bg-[#8b5cf6] hover:bg-[#a78bfa] text-[#090714]'
                }`}
              >
                Ver Mapa
              </button>
            )}
          </div>
        )}

      {level === 5 && phase === 'playing' && mapOpen && (
        <OakMapModal hud={hud} onClose={() => setMapOpen(false)} />
      )}

      {level === 3 && phase === 'playing' && mapOpen && (
        <CaveMapModal
          hud={hud}
          tank={extractionTankState}
          secrets={caveSecretsState}
          onClose={() => setMapOpen(false)}
        />
      )}

      {level === 4 && phase === 'playing' && mapOpen && (
        <MeadowMapModal
          hud={hud}
          meadow={meadowState}
          foods={meadowFoodsRef.current}
          onClose={() => setMapOpen(false)}
        />
      )}

      {level === 3 && phase === 'playing' && lightsGuideOpen && (
        <CaveLightsGuideModal
          hud={hud}
          tank={extractionTankState}
          onClose={() => setLightsGuideOpen(false)}
          onOpenMap={() => setMapOpen(true)}
        />
      )}

      {phase === 'playing' && (
        <VirtualControls
          level={level}
          virtualInputRef={virtualInputRef}
          onJump={() => canvasBridgeRef.current?.triggerJump()}
          onSniff={() => canvasBridgeRef.current?.triggerSniff()}
          onInteract={() => canvasBridgeRef.current?.triggerInteract()}
          canInteract={hud.nearInteractable !== null}
          interactLabel={interactLabel}
          lanternOn={hud.sniffActive}
        />
      )}

      {phase === 'dialogue' && currentDialogue && (
        <DialogueBar
          line={currentDialogue}
          portraits={portraits}
          stepIndex={dialogueIdx}
          totalSteps={dialogueQueue.length}
          onNext={handleNextDialogue}
          onReplayAudio={handleReplayDialogueAudio}
        />
      )}

      {phase === 'machine' && level === 1 && (
        <SortingMachineModal
          machine={machineState}
          portraits={portraits}
          onPlaceSeed={handlePlaceSeed}
          onFuseUnits={handleFuseUnits}
          onFuseTens={handleFuseTens}
          onUngroupHundred={handleUngroupHundred}
          onVerify={handleVerifyMachine}
          onReplayFeedbackVoice={handleReplayMachineVoice}
          onClose={() => {
            audioEngine.stopVoice();
            setPhase('playing');
          }}
          onProceedToGate={() => {
            setPhase('gate');
            audioEngine.playDialogueVoice(
              'nala',
              'Arrastra la Insignia del Guardián hasta el relieve del portón para abrir la salida.',
              L1_AUDIO.gatePrompt,
            );
          }}
        />
      )}

      {phase === 'machine' && level === 2 && (
        <RiverBalanceModal
          scale={riverScaleState}
          portraits={portraits}
          onLoadHopper={handleLoadRiverHopper}
          onMoveUnits={handleMoveRiverUnits}
          onToggleSelectUnit={handleToggleSelectRiverUnit}
          onLassoUnit={handleLassoRiverUnit}
          onSelectTenAuto={handleSelectTenRiverAuto}
          onTieSelectedUnits={handleTieRiverUnits}
          onMoveTens={handleMoveRiverTens}
          onMoveHundreds={handleMoveRiverHundreds}
          onAppendDigit={handleAppendRiverDigit}
          onBackspace={handleBackspaceRiverDigit}
          onSubmitAnswer={handleSubmitRiverAnswer}
          onVerifyHint={handleVerifyRiverScale}
          onReplayFeedbackVoice={handleReplayRiverVoice}
          onClose={() => {
            if (riverSolvedVideoTimerRef.current !== null) {
              window.clearTimeout(riverSolvedVideoTimerRef.current);
              riverSolvedVideoTimerRef.current = null;
            }
            audioEngine.stopVoice();
            setPhase('playing');
          }}
          onProceedToTotem={launchLevel2FarewellVideo}
        />
      )}

      {phase === 'machine' && level === 3 && (
        <ExtractionTankModal
          tank={extractionTankState}
          portraits={portraits}
          onRevealFrost={handleRevealFrost}
          onAnswerUnderstandUnits={handleAnswerUnderstandUnits}
          onShatterTenBar={handleShatterTenBar}
          onShatterHundredBox={handleShatterHundredBox}
          onExtract={handleExtractCrystal}
          onReturnFromFunnel={handleReturnFromFunnel}
          onSelectResultCol={handleSelectTankResultCol}
          onSetResultDigit={handleSetTankResultDigit}
          onClearResultDigit={handleClearTankResultDigit}
          onSubmitVerification={handleSubmitTankVerification}
          onManualHint={handleManualTankHint}
          onReplayVoice={handleReplayTankVoice}
          onClose={() => {
            audioEngine.stopVoice();
            setPhase('playing');
          }}
          onProceedToDoor={() => {
            setPhase('gate');
            audioEngine.prefetchVoiceLines([
              {
                speaker: 'luna',
                text: VICTORY_LEVEL3_DIALOGUES[0].voiceText || VICTORY_LEVEL3_DIALOGUES[0].text,
              },
            ]);
            audioEngine.playDialogueVoice(
              'luna',
              '¡Coloca la Insignia del Detective de los Enigmas y la Llave del Destello en la Puerta de Bronce para abrir el paso hacia la pradera!',
              L3_AUDIO.doorPrompt,
            );
          }}
        />
      )}

      {phase === 'machine' && level === 4 && (
        <MeadowEqualGroupsModal
          meadow={meadowState}
          portraits={portraits}
          onSelectStation={handleSelectMeadowStation}
          onAddToBin={handleAddFoodToBin}
          onRemoveFromBin={handleRemoveFoodFromBin}
          onMoveBetweenBins={handleMoveFoodBetweenBins}
          onVerifyStation={handleVerifyMeadowStation}
          onRequestHint={handleRequestMeadowHint}
          onReplayVoice={handleReplayMeadowVoice}
          onOpenMagicBasket={handleOpenMagicBasket}
          onClose={() => {
            audioEngine.stopVoice();
            setPhase('playing');
          }}
        />
      )}

      {phase === 'machine' && level === 5 && (
        <OakDivisionModal
          oak={oakState}
          portraits={portraits}
          onSelectRound={handleSelectOakRound}
          onToggleCutMark={handleToggleCutMark}
          onMoveCutMark={handleMoveCutMark}
          onClearCutMarks={handleClearCutMarks}
          onPerformSawCut={handlePerformMagicSawCut}
          onRestoreBeam={handleRestoreOakBeam}
          onPickupPieces={handlePickupOakPieces}
          onRequestHint={handleRequestOakHint}
          onReplayVoice={handleReplayOakVoice}
          onClose={() => {
            audioEngine.stopVoice();
            setPhase('playing');
          }}
        />
      )}

      {level === 4 && basketOpen && (
        <MagicBasketModal
          meadow={meadowState}
          portraits={portraits}
          onSetCompartments={handleSetBasketCompartments}
          onAdjustBin={handleAdjustBasketBin}
          onReplayVoice={handleReplayBasketVoice}
          onClose={() => setBasketOpen(false)}
        />
      )}

      {phase === 'gate' && (
        <GateBadgeModal
          level={level}
          portraits={portraits}
          onUnlockGate={handleUnlockGate}
        />
      )}

      {phase === 'paused' && (
        <PauseModal
          level={level}
          musicVolume={musicVolume}
          sfxVolume={sfxVolume}
          onMusicVolumeChange={handleMusicVolumeChange}
          onSfxVolumeChange={handleSfxVolumeChange}
          onResume={() => setPhase('playing')}
          onRestart={handleRestart}
          onSelectLevel={handleStartLevel}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {phase === 'intro_video' && level === 1 && (
        <FarewellVideoModal
          src={resolveAssetUrl('/assets/aistudio/presentacion_juego_157f1a04.mp4')}
          title="¡Bienvenidos a Max y el Bosque Mágico!"
          footerText="Max te presenta el Bosque Mágico, sus guardianes y las 5 misiones antes de iniciar el Nivel 1."
          continueLabel="Continuar"
          videoTestId="level1-preamble-video"
          initialMuted={muted}
          onComplete={handleFinishIntroVideo}
        />
      )}

      {phase === 'farewell_video' && level === 1 && (
        <FarewellVideoModal
          src={resolveAssetUrl('/assets/aistudio/Despedida_nivel_1_8fb1fc05.mp4')}
          title="¡Despedida del Nivel 1 · El Vivero de las Semillas Perdidas!"
          subtitle="Has completado el primer nivel"
          footerText="Nala entrega el lazo mágico a Max y abre la puerta hacia El Río de las Sumas."
          continueLabel="Ir al Nivel 2"
          videoTestId="level1-farewell-video"
          initialMuted={muted}
          onComplete={handleFinishFarewellVideo}
        />
      )}

      {phase === 'farewell_video' && level === 2 && (
        <FarewellVideoModal
          src={resolveAssetUrl('/assets/aistudio/despedida_nivel2_ea00317b.mp4')}
          title="¡Despedida del Nivel 2 · El Río de las Sumas!"
          subtitle="Has completado el segundo nivel"
          footerText="Hunter entrega la Linterna Mágica a Max y lo despide hacia La Cueva de los Enigmas."
          continueLabel="Ir al Nivel 3"
          videoTestId="level2-farewell-video"
          initialMuted={muted}
          onComplete={handleFinishFarewellVideo}
        />
      )}

      {phase === 'farewell_video' && level === 3 && (
        <FarewellVideoModal
          src={resolveAssetUrl('/assets/aistudio/despedida_nivel3_e7eb75ad.mp4')}
          title="¡Despedida del Nivel 3 · La Cueva de los Enigmas!"
          subtitle="Has completado el tercer nivel"
          footerText="Luna entrega los Guantes Mágicos de Recolección a Max y abre el camino hacia La Pradera."
          continueLabel="Ir al Nivel 4"
          videoTestId="level3-farewell-video"
          initialMuted={muted}
          onComplete={handleFinishFarewellVideo}
        />
      )}

      {phase === 'farewell_video' && level === 4 && (
        <FarewellVideoModal
          src={resolveAssetUrl('/assets/aistudio/WhatsApp_Video_2026-12-03_at_1.01.12_PM__1__c4eed4ab.mp4')}
          title="¡Despedida del Nivel 4 · La Pradera de los Grupos Iguales!"
          subtitle="Has completado el cuarto nivel"
          footerText="Lula entrega la Sierra Mágica de los Cortes Iguales a Max y juntos emprenden camino hacia El Gran Refugio."
          continueLabel="Ir al Nivel 5"
          videoTestId="level4-farewell-video"
          initialMuted={muted}
          onComplete={handleFinishFarewellVideo}
        />
      )}

      {phase === 'farewell_video' && level === 5 && (
        <FarewellVideoModal
          src={resolveAssetUrl('/assets/aistudio/Capitulo_Final_45ea6d64.mp4')}
          title="¡Capítulo Final · Guardián del Bosque Mágico!"
          subtitle="Has completado el quinto nivel · Gran Final"
          footerText="Max coloca la insignia de corazón en el Árbol Milenario y devuelve el equilibrio mágico a todo el bosque."
          continueLabel="Finalizar aventura"
          videoTestId="level5-final-video"
          initialMuted={muted}
          onComplete={handleFinishFarewellVideo}
        />
      )}

      {phase === 'victory' && (
        <VictorySummaryModal
          level={level}
          portraits={portraits}
          elapsedSeconds={finalStats.elapsedSeconds}
          sniffCount={finalStats.sniffCount}
          onReplayVictoryVoice={handleReplayVictoryVoice}
          onPlayAgain={handleRestart}
          onSelectLevel={handleStartLevel}
          onOpenMagicBasket={level === 4 ? handleOpenMagicBasket : undefined}
          onContinueFinalMission={level === 5 ? handleBackToTitle : undefined}
        />
      )}
    </main>
  );
}
