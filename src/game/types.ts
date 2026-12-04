export type LevelId = 1 | 2 | 3 | 4 | 5;

export type SeedKind = 'unit' | 'ten' | 'hundred';

export type RiverLogKind = 'unit' | 'hundred';

export type MeadowFoodKind = 'carrot' | 'apple' | 'berry' | 'seed';

export type OakMaterialKind = 'branch' | 'stone' | 'moss' | 'leaf';

export type GamePhase =
  | 'title'
  | 'intro_video'
  | 'mission_intro'
  | 'dialogue'
  | 'playing'
  | 'machine'
  | 'gate'
  | 'cinematic'
  | 'farewell_video'
  | 'paused'
  | 'victory';

export type SpeakerId = 'max' | 'nala' | 'hunter' | 'luna' | 'lula' | 'simba';

export type MaxExpression = 'hablando' | 'feliz' | 'sorpresa' | 'pista';
export type NalaExpression = 'alegre' | 'juguetona' | 'curiosa' | 'emocionada';
export type HunterExpression =
  | 'alegre'
  | 'sorprendido'
  | 'guino'
  | 'riendo'
  | 'neutral'
  | 'pensativo';
export type LunaExpression = 'sabia' | 'alegre' | 'sorprendida' | 'feliz';
export type LulaExpression = 'alegre' | 'curiosa' | 'preocupada' | 'emocionada';
export type SimbaExpression = 'alegre' | 'explicando' | 'preocupado' | 'emocionado';

export interface DialogueLine {
  id: string;
  speaker: SpeakerId;
  speakerName: string;
  expression:
    | MaxExpression
    | NalaExpression
    | HunterExpression
    | LunaExpression
    | LulaExpression
    | SimbaExpression;
  text: string;
  voiceText?: string;
  audioUrl?: string;
}

export interface SeedItem {
  id: string;
  kind: SeedKind;
  value: number;
  x: number;
  y: number;
  z: number;
  zoneLabel: string;
  collected: boolean;
  sniffed: boolean;
}

export interface RiverLogItem {
  id: string;
  kind: RiverLogKind;
  value: number;
  x: number;
  y: number;
  z: number;
  zoneLabel: string;
  inWater: boolean;
  collected: boolean;
}

export interface CaveLeverItem {
  id: string;
  kind: SeedKind;
  value: number;
  label: string;
  zoneLabel: string;
  x: number;
  y: number;
  z: number;
  activated: boolean;
  fogCleared: boolean;
  collected: boolean;
  isMagicLever?: boolean;
}

export interface CaveStalactite {
  id: string;
  x: number;
  z: number;
  radius: number;
  isHazard?: boolean;
}

export interface StaticPlatform {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
  bottomY: number;
  kind: 'shelf' | 'crate' | 'canopy' | 'pedestal' | 'rock' | 'dock' | 'island' | 'ledge';
}

export interface MovingBranch {
  id: string;
  baseX: number;
  baseY: number;
  baseZ: number;
  halfWidth: number;
  halfDepth: number;
  thickness: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
}

export interface SolidObstacle {
  id: string;
  x: number;
  z: number;
  radius: number;
  topY?: number;
}

export interface SolidBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
  bottomY: number;
}

export type MachineFeedbackEvent =
  | 'none'
  | 'place'
  | 'unit_done'
  | 'ten_done'
  | 'hundred_done'
  | 'fused'
  | 'encouragement'
  | 'hint'
  | 'victory';

export interface MachineState {
  trayUnits: number;
  trayTens: number;
  trayHundreds: number;
  tubeU: number;
  tubeD: number;
  tubeC: number;
  floatingTen: number;
  floatingHundred: number;
  hintStep: 0 | 1 | 2 | 3;
  isCreakingU: boolean;
  isCreakingD: boolean;
  highlightTenInU: boolean;
  feedbackText: string;
  feedbackAudioUrl?: string;
  feedbackSpeaker: 'max' | 'nala';
  feedbackExpression: MaxExpression | NalaExpression;
  lastEvent: MachineFeedbackEvent;
  unlocked: boolean;
}

export type RiverFeedbackEvent =
  | 'none'
  | 'place'
  | 'tied'
  | 'encouragement'
  | 'hint'
  | 'victory';

export type RiverMachineStep =
  | 'load'
  | 'add_u'
  | 'tie_u'
  | 'confirm_u'
  | 'add_d'
  | 'add_c'
  | 'complete';

export interface RiverScaleState {
  step: RiverMachineStep;
  // Two intake hoppers: Hunter's 125 warehouse logs & Max's 308 river logs
  warehouseLoaded: boolean;
  riverLoaded: boolean;
  riverCollectedC: number;
  riverCollectedU: number;
  // Tactile log-pouring & grouping trays inside Máquina Sumadora (125 + 308)
  uHunterInBox: boolean;
  uMaxLogsInBox: number;
  dCarryInBox: boolean;
  dHunterInBox: boolean;
  cHunterInBox: boolean;
  cMaxBlocksInBox: number;
  // Active vertical addition computation (125 + 308)
  inputBuffer: string;
  sumU: number | null;
  selectedUnitIndices: number[];
  carriedTen: number;
  resultU: number | null;
  resultD: number | null;
  resultC: number | null;
  hintStep: 0 | 1 | 2 | 3;
  wrongAttempts: number;
  isShaking: boolean;
  feedbackText: string;
  feedbackAudioUrl?: string;
  feedbackSpeaker: 'max' | 'hunter';
  feedbackExpression: MaxExpression | HunterExpression;
  lastEvent: RiverFeedbackEvent;
  unlocked: boolean;
}

export type CaveTankFeedbackEvent =
  | 'none'
  | 'illuminated'
  | 'phase_advance'
  | 'shatter'
  | 'extract'
  | 'lights_restored'
  | 'encouragement'
  | 'hint'
  | 'victory';

export type CaveStationId = 'station1' | 'station2' | 'station3' | 'central';

export type CaveZoneId = 'hub' | 'stage1' | 'stage2' | 'stage3' | 'door';

export type CaveTankStep =
  | 'illuminate'
  | 'understand_u'
  | 'unbundle_d'
  | 'extract_u'
  | 'light_u'
  | 'unbundle_c'
  | 'extract_d'
  | 'light_d'
  | 'extract_c'
  | 'light_c'
  | 'build_result'
  | 'complete';

export type CaveTankDemoType =
  | 'none'
  | 'unbundle_d'
  | 'extract_u'
  | 'unbundle_c'
  | 'extract_d'
  | 'extract_c';

export interface ExtractionTankState {
  activeStation: CaveStationId;
  step: CaveTankStep;
  frostRevealed: boolean;
  collectedU: number;
  collectedD: number;
  collectedC: number;
  collectedTotal: number;
  readyToSolve: boolean;
  tankC: number;
  tankD: number;
  tankU: number;
  unbundledDToU: boolean;
  unbundledCToD: boolean;
  extractedU: number;
  extractedD: number;
  extractedC: number;
  lightsU: number; // 0 -> 8
  lightsD: number; // 0 -> 40
  lightsC: number; // 0 -> 200
  recoveredLightsTotal: number; // 0 -> 248 on final key forge
  stage1Done: boolean;
  stage2Done: boolean;
  stage3Done: boolean;
  resultU: number | null;
  resultD: number | null;
  resultC: number | null;
  activeResultCol: 'C' | 'D' | 'U';
  inputBuffer: string;
  hintStep: 0 | 1 | 2 | 3;
  wrongAttempts: number;
  isShaking: boolean;
  blinkDecena: boolean;
  blinkCentena: boolean;
  blinkAnvil: boolean;
  blinkFunnel: boolean;
  demoAnimation: CaveTankDemoType;
  demoSeq: number;
  feedbackSpeaker: 'max' | 'luna';
  feedbackExpression: MaxExpression | LunaExpression;
  feedbackText: string;
  feedbackAudioUrl?: string;
  lastEvent: CaveTankFeedbackEvent;
  unlocked: boolean;
}

export interface CaveRamp {
  id: string;
  zone: CaveZoneId;
  axis: 'x' | 'z';
  // Walkable rectangle in XZ; height linearly interpolates from yStart (at axisStart) to yEnd (at axisEnd)
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axisStart: number;
  axisEnd: number;
  yStart: number;
  yEnd: number;
  label: string;
}

export interface CaveMovingPlatform {
  id: string;
  zone: CaveZoneId;
  baseX: number;
  baseY: number;
  baseZ: number;
  halfWidth: number;
  halfDepth: number;
  thickness: number;
  ampX: number;
  ampZ: number;
  speed: number;
  phase: number;
}

export interface CaveCheckpoint {
  id: string;
  zone: CaveZoneId;
  x: number;
  y: number;
  z: number;
  label: string;
}

export interface CaveStationSpot {
  id: CaveStationId;
  zone: CaveZoneId;
  x: number;
  y: number;
  z: number;
  perchX: number;
  perchY: number;
  perchZ: number;
  label: string;
  subtitle: string;
}

export interface CaveSecretAlcove {
  id: string;
  zone: CaveZoneId;
  x: number;
  y: number;
  z: number;
  label: string;
  discovered: boolean;
}

export type LunaContextEventType =
  | 'near_ramp'
  | 'near_jump'
  | 'near_station'
  | 'way_off'
  | 'idle'
  | 'secret'
  | 'fall_rescue'
  | 'stage_complete'
  | 'all_lit';

export interface CaveTrailPoint {
  x: number;
  z: number;
}

export type MeadowStationId = 1 | 2 | 3 | 4;

export interface MeadowFoodPickup {
  id: string;
  kind: MeadowFoodKind;
  stationId: MeadowStationId;
  value: number;
  label: string;
  zoneLabel: string;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface MeadowRamp {
  id: string;
  axis: 'x' | 'z';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axisStart: number;
  axisEnd: number;
  yStart: number;
  yEnd: number;
  label: string;
}

export interface MeadowStationSpot {
  id: MeadowStationId;
  foodKind: MeadowFoodKind;
  familyName: string;
  containerLabel: string;
  containerPlural: string;
  foodLabel: string;
  foodPlural: string;
  groupCount: number;
  targetPerGroup: number;
  totalRequired: number;
  x: number;
  y: number;
  z: number;
  zoneLabel: string;
}

export interface MeadowStationState {
  id: MeadowStationId;
  bins: number[];
  completed: boolean;
  wrongAttempts: number;
  hintStep: 0 | 1 | 2 | 3;
  unequalIndices: number[];
  showMultiplication: boolean;
}

export type MeadowFeedbackEvent =
  | 'none'
  | 'place'
  | 'remove'
  | 'empty_supply'
  | 'unequal_hint'
  | 'station_done'
  | 'all_done'
  | 'basket_update';

export interface MagicBasketState {
  compartments: number; // 2..6
  counts: number[];
  isBalanced: boolean;
  totalItems: number;
  perCompartment: number | null;
}

export interface MeadowState {
  activeStationId: MeadowStationId;
  collectedByKind: Record<MeadowFoodKind, number>;
  stations: Record<MeadowStationId, MeadowStationState>;
  basketUnlocked: boolean;
  allCompleted: boolean;
  gateUnlocked: boolean;
  basket: MagicBasketState;
  feedbackSpeaker: 'max' | 'lula';
  feedbackExpression: MaxExpression | LulaExpression;
  feedbackText: string;
  feedbackAudioUrl?: string;
  lastEvent: MeadowFeedbackEvent;
}

export type LulaContextEventType =
  | 'arrival'
  | 'near_garden'
  | 'near_orchard'
  | 'near_berries'
  | 'near_nests'
  | 'near_ramp'
  | 'near_bridge'
  | 'near_station'
  | 'fall_rescue'
  | 'station_ready'
  | 'all_fed'
  | 'idle';

export type OakRoundId = 1 | 2 | 3 | 4;
export type OakElevatorId = 'elev12' | 'elev23' | 'elev34';
export type OakSawIndicator = 'neutral' | 'amber' | 'green';

export type OakRoundPhase =
  | 'observe'
  | 'measure'
  | 'cut_done'
  | 'carrying'
  | 'remainder_pickup'
  | 'remainder_pantry'
  | 'completed';

export interface OakBeamPiece {
  id: string;
  length: number;
  status: 'workbench' | 'carrying' | 'installed' | 'pantry';
}

export interface OakElevatorSpec {
  id: OakElevatorId;
  fromFloor: 1 | 2 | 3;
  toFloor: 2 | 3 | 4;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  bottomY: number;
  topY: number;
  label: string;
}

export interface OakElevatorState {
  id: OakElevatorId;
  unlocked: boolean;
  target: 'bottom' | 'top';
  progress: number; // 0 (bottomY) -> 1 (topY)
  moving: boolean;
}

export interface OakRamp {
  id: string;
  axis: 'x' | 'z';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axisStart: number;
  axisEnd: number;
  yStart: number;
  yEnd: number;
  requiresRoundDone?: OakRoundId;
  label: string;
}

export interface OakStationSpot {
  id: OakRoundId;
  floor: 1 | 2 | 3 | 4;
  familyName: string;
  animalPlural: string;
  shortTitle: string;
  refugeLabel: string;
  refugePlural: string;
  beamLength: number;
  requiredPieces: number;
  expectedPieceLength: number;
  expectedRemainder: number;
  x: number;
  y: number;
  z: number;
  workbenchX: number;
  workbenchZ: number;
  refugeCenterX: number;
  refugeCenterZ: number;
  zoneLabel: string;
}

export interface OakRoundState {
  id: OakRoundId;
  phase: OakRoundPhase;
  unlocked: boolean;
  completed: boolean;
  cutMarks: number[];
  hasCut: boolean;
  pieces: OakBeamPiece[];
  installedSlots: (number | null)[];
  pantryStoredUnits: number;
  pantryDoorOpen: boolean;
  sawAnimationSeq: number;
  wrongAttempts: number;
  hintStep: 0 | 1 | 2 | 3;
  unequalPieceIndices: number[];
  highlightUnequalBeam: boolean;
  highlightRulerComparison: boolean;
  showEqualSpacingGuide: boolean;
  discoveryTriggered: boolean;
}

export type OakFeedbackEvent =
  | 'none'
  | 'mark_change'
  | 'saw_cut'
  | 'restore_beam'
  | 'pickup_piece'
  | 'install_piece'
  | 'mismatch'
  | 'discovery_remainder'
  | 'pantry_open'
  | 'pantry_store'
  | 'hint'
  | 'round_done'
  | 'all_done';

export interface OakState {
  activeRoundId: OakRoundId;
  rounds: Record<OakRoundId, OakRoundState>;
  sawIndicator: OakSawIndicator;
  carryingUnits: number | null;
  carryingCount: number;
  carryingKind: 'refuge' | 'remainder' | null;
  sawSwings: number;
  allCompleted: boolean;
  gateUnlocked: boolean;
  staircaseGrown: boolean;
  feedbackSpeaker: 'max' | 'simba';
  feedbackExpression: MaxExpression | SimbaExpression;
  feedbackText: string;
  feedbackAudioUrl?: string;
  lastEvent: OakFeedbackEvent;
}

export type SimbaContextEventType =
  | 'arrival_floor2'
  | 'arrival_floor3'
  | 'arrival_floor4'
  | 'elevator_unlocked'
  | 'remainder_discovery'
  | 'all_repaired'
  | 'near_mechanism';

export interface SniffMarker {
  id: string;
  kind: SeedKind | MeadowFoodKind;
  value: number;
  screenX: number;
  screenY: number;
  distance: number;
  visible: boolean;
}

export interface MinimapSeedPin {
  id: string;
  kind: SeedKind | MeadowFoodKind;
  x: number;
  z: number;
  zoneLabel: string;
  sniffed: boolean;
}

export interface HudSnapshot {
  level: LevelId;
  phase: GamePhase;
  collectedUnits: number;
  collectedTens: number;
  collectedHundreds: number;
  collectedTotal: number;
  seedsFoundCount: number;
  seedsTotalCount: number;
  sniffCooldown: number;
  sniffActive: boolean;
  nearInteractable:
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
    | 'oakMechanism'
    | null;
  elapsedSeconds: number;
  sniffCount: number;
  gateProgress: number;
  sniffMarkers: SniffMarker[];
  playerX: number;
  playerY?: number;
  playerZ: number;
  playerYaw: number;
  remainingSeeds: MinimapSeedPin[];
  // Level 3 Exploration & Central Enigma State
  caveStage?: 1 | 2 | 3 | 4;
  recoveredLights?: number;
  caveReadyToSolve?: boolean;
  caveStage1Done?: boolean;
  caveStage2Done?: boolean;
  caveStage3Done?: boolean;
  caveSecretsFound?: number;
  caveSecretsTotal?: number;
  caveExploredPath?: CaveTrailPoint[];
  lunaX?: number;
  lunaZ?: number;
  // Level 4 Meadow State
  meadowCarrots?: number;
  meadowApples?: number;
  meadowBerries?: number;
  meadowSeeds?: number;
  meadowStationsDone?: [boolean, boolean, boolean, boolean];
  meadowAllCompleted?: boolean;
  meadowExploredPath?: CaveTrailPoint[];
  lulaX?: number;
  lulaZ?: number;
  // Level 5 Oak Refugio State
  oakFloor?: 1 | 2 | 3 | 4;
  oakRoundsDone?: [boolean, boolean, boolean, boolean];
  oakActiveRound?: OakRoundId;
  oakAllCompleted?: boolean;
  oakSawIndicator?: OakSawIndicator;
  oakStaircaseGrown?: boolean;
  oakCarryingUnits?: number | null;
  oakCarryingCount?: number;
  oakCarryingKind?: 'refuge' | 'remainder' | null;
  oakRoundInstalled?: [number, number, number, number];
  oakRoundRequired?: [number, number, number, number];
  oakRoundPhases?: [OakRoundPhase, OakRoundPhase, OakRoundPhase, OakRoundPhase];
  oakPantryStoredUnits?: number;
  oakPantryDoorOpen?: boolean;
  simbaX?: number;
  simbaY?: number;
  simbaZ?: number;
  oakElevatorsUnlocked?: [boolean, boolean, boolean];
}


