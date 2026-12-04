import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { audioEngine } from '../game/audioEngine';
import {
  buildCaveWorld,
  type CaveWorldHandles,
} from '../game/caveWorldBuilder';
import {
  createCarriedWoodBeamMesh,
  createHunterModel,
  createLulaModel,
  createLunaModel,
  createMaxModel,
  createMeadowFoodMesh,
  createNalaModel,
  createRiverLogMesh,
  createSeedMesh,
  createSimbaModel,
  type HunterRig,
  type LulaRig,
  type LunaRig,
  type NalaRig,
  type SimbaRig,
} from '../game/characters3d';
import {
  computeRiverLogsSummary,
  findLassoTargetsInRange,
  getRiverFloorY,
  resolveRiverCollisions,
} from '../game/level2Rules';
import {
  CAVE_STATIONS,
  computeLeversSummary,
  computeLunaCompanionTarget,
  computeSmartCaveCamera,
  findCaveLanternTargets,
  getActiveCaveObjective,
  getCaveFloorY,
  L3_BRONZE_DOOR_POS,
  L3_CENTRAL_TANK_POS,
  L3_LUNA_INITIAL_POS,
  L3_SPAWN_POS,
  resolveCaveCollisions,
} from '../game/level3Rules';
import {
  computeLulaCompanionTarget,
  computeMeadowFoodSummary,
  evaluateLulaContextEvent,
  findMeadowPrecisionGloveTargets,
  getActiveMeadowObjective,
  getMeadowFloorY,
  L4_FLOWER_ARCH_POS,
  L4_LULA_INITIAL_POS,
  L4_SPAWN_POS,
  MEADOW_STATIONS,
  resolveMeadowCollisions,
} from '../game/level4Rules';
import {
  advanceSimbaOakTarget,
  getOakElevatorY,
  getOakFloorFromY,
  getOakFloorY,
  isInsideElevatorXZ,
  L5_MECHANISM_POS,
  L5_PANTRY_POS,
  L5_SIMBA_INITIAL_POS,
  L5_SPAWN_POS,
  OAK_ELEVATORS,
  OAK_STATIONS,
  resolveOakCollisions,
  stepOakElevators,
} from '../game/level5Rules';
import {
  computeSeedsSummary,
  getMovingBranchPosition,
  getSupportingFloorY,
  MOVING_BRANCHES,
  resolveHorizontalCollisions,
} from '../game/mathRules';
import { buildMeadowWorld, type MeadowWorldHandles } from '../game/meadowWorldBuilder';
import { buildOakWorld, type OakWorldHandles } from '../game/oakWorldBuilder';
import { buildRiverWorld, type RiverWorldHandles } from '../game/riverWorldBuilder';
import { createGameTextures } from '../game/textures';
import type {
  CaveLeverItem,
  CaveSecretAlcove,
  CaveTrailPoint,
  ExtractionTankState,
  GamePhase,
  HudSnapshot,
  LevelId,
  LulaContextEventType,
  LunaContextEventType,
  MachineState,
  MeadowFoodPickup,
  MeadowState,
  OakElevatorId,
  OakElevatorState,
  OakState,
  RiverLogItem,
  RiverScaleState,
  SeedItem,
  SimbaContextEventType,
  SniffMarker,
} from '../game/types';
import { buildGreenhouseWorld, type WorldHandles } from '../game/worldBuilder';

export interface VirtualInputState {
  moveX: number;
  moveY: number;
}

export interface GameCanvasBridge {
  triggerJump: () => void;
  triggerSniff: () => void;
  triggerInteract: () => void;
  recenterCamera: () => void;
  movePlayerTo?: (x: number, y: number, z: number) => void;
  getPlayerPos?: () => { x: number; y: number; z: number };
}

interface GameCanvasProps {
  level: LevelId;
  phase: GamePhase;
  seedsRef: React.MutableRefObject<SeedItem[]>;
  machineRef: React.MutableRefObject<MachineState>;
  riverLogsRef: React.MutableRefObject<RiverLogItem[]>;
  riverScaleRef: React.MutableRefObject<RiverScaleState>;
  caveLeversRef: React.MutableRefObject<CaveLeverItem[]>;
  caveSecretsRef: React.MutableRefObject<CaveSecretAlcove[]>;
  extractionTankRef: React.MutableRefObject<ExtractionTankState>;
  meadowFoodsRef: React.MutableRefObject<MeadowFoodPickup[]>;
  meadowStateRef: React.MutableRefObject<MeadowState>;
  oakStateRef: React.MutableRefObject<OakState>;
  oakElevatorsRef: React.MutableRefObject<Record<OakElevatorId, OakElevatorState>>;
  gateOpenProgress: number;
  resetCounter: number;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  bridgeRef: React.MutableRefObject<GameCanvasBridge | null>;
  onSeedCollected: (seed: SeedItem) => void;
  onSniffUsed: () => void;
  onRiverLogCollected: (log: RiverLogItem) => void;
  onLassoUsed: () => void;
  onCaveLeverLit: (lever: CaveLeverItem, activeCount: number) => void;
  onCaveSecretFound?: (secret: CaveSecretAlcove, totalFound: number) => void;
  onFlashlightUsed: () => void;
  onMeadowFoodCollected: (food: MeadowFoodPickup) => void;
  onPrecisionGlovesUsed: () => void;
  onSniffFeedback?: (message: string) => void;
  onLunaGuidance?: (event: {
    type: LunaContextEventType | LulaContextEventType | SimbaContextEventType;
    text: string;
    audioUrl?: string;
    suggestMap?: boolean;
    silent?: boolean;
  }) => void;
  onSimbaContextEvent?: (event: SimbaContextEventType) => void;
  onOakOpenBasket?: () => void;
  onToggleMap?: () => void;
  onInteractTarget: (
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
  ) => void;
  onHudUpdate: (snapshot: Partial<HudSnapshot>) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onCinematicComplete?: () => void;
}

const _camDesiredPos = new THREE.Vector3();
const _camDesiredLook = new THREE.Vector3();
const _camCurrentPos = new THREE.Vector3(0, 4.6, 13.5);
const _camCurrentLook = new THREE.Vector3(0, 1.4, 0);
const _projVec = new THREE.Vector3();
const _dummyMatrix = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3(1, 1, 1);
const _lassoStart = new THREE.Vector3();
const _lassoEnd = new THREE.Vector3();
const _lassoDir = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

export function GameCanvas({
  level,
  phase,
  seedsRef,
  machineRef,
  riverLogsRef,
  riverScaleRef,
  caveLeversRef,
  caveSecretsRef,
  extractionTankRef,
  meadowFoodsRef,
  meadowStateRef,
  oakStateRef,
  oakElevatorsRef,
  gateOpenProgress,
  resetCounter,
  virtualInputRef,
  bridgeRef,
  onSeedCollected,
  onSniffUsed,
  onRiverLogCollected,
  onLassoUsed,
  onCaveLeverLit,
  onCaveSecretFound,
  onFlashlightUsed,
  onMeadowFoodCollected,
  onPrecisionGlovesUsed,
  onSniffFeedback,
  onLunaGuidance,
  onSimbaContextEvent,
  onOakOpenBasket,
  onToggleMap,
  onInteractTarget,
  onHudUpdate,
  onTogglePause,
  onToggleMute,
  onCinematicComplete,
}: GameCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const gateOpenRef = useRef(gateOpenProgress);
  gateOpenRef.current = gateOpenProgress;

  const callbacksRef = useRef({
    onSeedCollected,
    onSniffUsed,
    onRiverLogCollected,
    onLassoUsed,
    onCaveLeverLit,
    onCaveSecretFound,
    onFlashlightUsed,
    onMeadowFoodCollected,
    onPrecisionGlovesUsed,
    onSniffFeedback,
    onLunaGuidance,
    onSimbaContextEvent,
    onOakOpenBasket,
    onToggleMap,
    onInteractTarget,
    onHudUpdate,
    onTogglePause,
    onToggleMute,
    onCinematicComplete,
  });
  callbacksRef.current = {
    onSeedCollected,
    onSniffUsed,
    onRiverLogCollected,
    onLassoUsed,
    onCaveLeverLit,
    onCaveSecretFound,
    onFlashlightUsed,
    onMeadowFoodCollected,
    onPrecisionGlovesUsed,
    onSniffFeedback,
    onLunaGuidance,
    onSimbaContextEvent,
    onOakOpenBasket,
    onToggleMap,
    onInteractTarget,
    onHudUpdate,
    onTogglePause,
    onToggleMute,
    onCinematicComplete,
  };

  const resetFlagRef = useRef(resetCounter);
  const needsWorldSyncRef = useRef(false);

  useEffect(() => {
    if (resetFlagRef.current !== resetCounter) {
      resetFlagRef.current = resetCounter;
      needsWorldSyncRef.current = true;
    }
  }, [resetCounter]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isLevel2 = level === 2;
    const isLevel3 = level === 3;
    const isLevel4 = level === 4;
    const isLevel5 = level === 5;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      140,
    );

    if (isLevel5) {
      _camCurrentPos.set(-1.8, 2.0, 10.6);
      _camCurrentLook.set(0, 1.05, 4.2);
    } else if (isLevel4) {
      _camCurrentPos.set(0, 4.2, L4_SPAWN_POS.z + 6.5);
      _camCurrentLook.set(0, 1.4, 2.0);
    } else if (isLevel3) {
      _camCurrentPos.set(0.8, 3.4, L3_SPAWN_POS.z + 3.2);
      _camCurrentLook.set(0, 1.4, -2.5);
    } else if (isLevel2) {
      _camCurrentPos.set(2.4, 2.3, 12.2);
      _camCurrentLook.set(1.8, 1.0, 5.2);
    } else {
      _camCurrentPos.set(0, 4.6, 13.5);
      _camCurrentLook.set(0, 1.4, 0);
    }
    camera.position.copy(_camCurrentPos);
    camera.lookAt(_camCurrentLook);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const textures = createGameTextures(renderer.capabilities.getMaxAnisotropy());

    let greenhouseWorld: WorldHandles | null = null;
    let riverWorld: RiverWorldHandles | null = null;
    let caveWorld: CaveWorldHandles | null = null;
    let meadowWorld: MeadowWorldHandles | null = null;
    let oakWorld: OakWorldHandles | null = null;
    let nalaRig: NalaRig | null = null;
    let hunterRig: HunterRig | null = null;
    let lunaRig: LunaRig | null = null;
    let lulaRig: LulaRig | null = null;
    let simbaRig: SimbaRig | null = null;

    // Max preserves all tools across levels: Cuerda (L2+), Linterna (L3+), Guantes (L3 cinematic / L4+), Cesta (L5)
    const maxRig = createMaxModel(
      textures,
      isLevel2 || isLevel3 || isLevel4 || isLevel5,
      isLevel3 || isLevel4 || isLevel5,
      isLevel3 || isLevel4 || isLevel5,
      isLevel5,
    );
    maxRig.gloveEquipObjects?.forEach((obj) => {
      obj.visible = !isLevel3;
    });

    const bootParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const isL5Round4Boot =
      isLevel5 && bootParams?.get('autostart') === '1' && bootParams?.get('round') === '4';
    const isL5AllDoneBoot =
      isLevel5 && bootParams?.get('autostart') === '1' && bootParams?.get('allrounds') === '1';

    const startX = isLevel5
      ? isL5Round4Boot
        ? -1.2
        : isL5AllDoneBoot
          ? 0
          : L5_SPAWN_POS.x
      : isLevel4
        ? L4_SPAWN_POS.x
        : isLevel3
          ? L3_SPAWN_POS.x
          : isLevel2
            ? -0.4
            : -1.6;
    const startY = isLevel5 && isL5Round4Boot ? 9.6 : 0;
    const startZ = isLevel5
      ? isL5Round4Boot
        ? 5.8
        : isL5AllDoneBoot
          ? 4.6
          : L5_SPAWN_POS.z
      : isLevel4
        ? L4_SPAWN_POS.z
        : isLevel3
          ? L3_SPAWN_POS.z
          : isLevel2
            ? 7.6
            : 4.6;
    const startYaw = isLevel5
      ? isL5Round4Boot
        ? 0.28
        : isL5AllDoneBoot
          ? Math.PI
          : Math.atan2(0 - L5_SPAWN_POS.x, L5_MECHANISM_POS.z - L5_SPAWN_POS.z)
      : isLevel4
        ? L4_SPAWN_POS.yaw
        : isLevel3
          ? L3_SPAWN_POS.yaw
          : isLevel2
            ? Math.atan2(2.45 - startX, 5.35 - startZ)
            : Math.atan2(1.05 - startX, 1.85 - startZ);
    const initialCamYaw = isL5Round4Boot ? Math.PI - 0.14 : 0;
    if (isL5Round4Boot) {
      _camCurrentPos.set(
        startX + Math.sin(initialCamYaw) * 4.2,
        startY + 2.55,
        startZ + Math.cos(initialCamYaw) * 4.2,
      );
      _camCurrentLook.set(
        startX - Math.sin(initialCamYaw) * 1.4,
        startY + 0.85,
        startZ - Math.cos(initialCamYaw) * 1.4,
      );
      camera.position.copy(_camCurrentPos);
      camera.lookAt(_camCurrentLook);
    }
    maxRig.root.position.set(startX, startY, startZ);
    maxRig.root.rotation.y = startYaw;
    scene.add(maxRig.root);

    // 3D Animated Golden Lasso Rope (Level 2)
    const lassoGroup = new THREE.Group();
    lassoGroup.visible = false;
    const lassoMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      roughness: 0.28,
    });
    const lassoCord = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1, 8), lassoMat);
    const lassoHoop = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 8, 20), lassoMat);
    lassoHoop.rotation.x = Math.PI / 2;
    scene.add(lassoGroup, lassoCord, lassoHoop);
    lassoCord.visible = false;
    lassoHoop.visible = false;

    if (isLevel5) {
      oakWorld = buildOakWorld(scene, textures, isSoftwareGl);
      simbaRig = createSimbaModel(textures);
      simbaRig.root.position.set(L5_SIMBA_INITIAL_POS.x, L5_SIMBA_INITIAL_POS.y, L5_SIMBA_INITIAL_POS.z);
      simbaRig.root.rotation.y = -0.65;
      scene.add(simbaRig.root);
    } else if (isLevel4) {
      meadowWorld = buildMeadowWorld(scene, textures, meadowFoodsRef.current, isSoftwareGl);
      lulaRig = createLulaModel(textures);
      lulaRig.root.position.set(
        L4_LULA_INITIAL_POS.x,
        L4_LULA_INITIAL_POS.y,
        L4_LULA_INITIAL_POS.z,
      );
      lulaRig.root.rotation.y = -0.55;
      scene.add(lulaRig.root);
    } else if (isLevel3) {
      caveWorld = buildCaveWorld(scene, textures, caveLeversRef.current, isSoftwareGl);
      lunaRig = createLunaModel(textures);
      lunaRig.root.position.set(L3_LUNA_INITIAL_POS.x, L3_LUNA_INITIAL_POS.y, L3_LUNA_INITIAL_POS.z);
      lunaRig.root.rotation.y = 0.52;
      scene.add(lunaRig.root);
    } else if (isLevel2) {
      riverWorld = buildRiverWorld(scene, textures, riverLogsRef.current, isSoftwareGl);
      hunterRig = createHunterModel(textures);
      hunterRig.root.position.set(3.25, 0, 5.25);
      hunterRig.root.rotation.y = -0.35;
      scene.add(hunterRig.root);
    } else {
      greenhouseWorld = buildGreenhouseWorld(scene, textures, seedsRef.current, isSoftwareGl);
      nalaRig = createNalaModel(textures);
      nalaRig.root.position.set(2.4, 0.72, 1.35);
      nalaRig.root.rotation.y = -0.35;
      scene.add(nalaRig.root);

      const nalaStump = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.56, 0.72, 12),
        new THREE.MeshStandardMaterial({ color: 0x6b4c32, roughness: 0.88 }),
      );
      nalaStump.position.set(2.4, 0.36, 1.35);
      nalaStump.castShadow = !isSoftwareGl;
      nalaStump.receiveShadow = true;
      scene.add(nalaStump);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const player = {
      x: startX,
      y: startY,
      z: startZ,
      vx: 0,
      vz: 0,
      vy: 0,
      yaw: startYaw,
      grounded: true,
      coyoteTimer: 0,
      jumpBuffer: 0,
      gaitPhase: 0,
      squashY: 1,
      squashXZ: 1,
      landingAnimTimer: 0,
      sniffTimer: 0,
      sniffCooldown: 0,
      sniffHintCooldown: 0,
      lanternOn: false,
      lanternPulseTimer: 0,
      snoutCarryTimer: 0,
      lassoAnimTimer: 0,
      lassoTargetX: 0,
      lassoTargetY: 0,
      lassoTargetZ: 0,
      lastDryX: startX,
      lastDryY: startY,
      lastDryZ: startZ,
      camYaw: initialCamYaw,
      cameraRecenterTimer: 0,
      idleTimer: 0,
      lunaCheckTimer: 0,
      lunaCooldowns: new Map<LunaContextEventType, number>(),
      lulaCheckTimer: 0,
      lulaCooldowns: new Map<LulaContextEventType, number>(),
      lastOakFloor: getOakFloorFromY(startY) as 1 | 2 | 3 | 4,
      oakVisitedFloors: new Set<number>([getOakFloorFromY(startY)]),
      oakStairGrowth: 0,
      oakMechSpin: 0,
      oakStairSoundPlayed: false,
      sawSwingTimer: 0,
      lastOakCarryKey: '',
      caveTrail: [{ x: startX, z: startZ }] as CaveTrailPoint[],
      meadowTrail: [{ x: startX, z: startZ }] as CaveTrailPoint[],
      elapsedSim: 0,
      prevElapsedSim: 0,
      lastMachineKey: '',
      lastGateKey: '',
      lastTrayPipCount: -1,
      cinematicTimer: 0,
      cinematicCompleted: false,
      gloveHandoverSoundPlayed: false,
    };

    const keysDown = new Set<string>();
    let jumpJustPressed = false;
    let sniffJustPressed = false;
    let interactJustPressed = false;

    const triggerJump = () => {
      jumpJustPressed = true;
    };
    const triggerSniff = () => {
      sniffJustPressed = true;
    };
    const triggerInteract = () => {
      interactJustPressed = true;
    };
    const recenterCamera = () => {
      player.cameraRecenterTimer = 0.55;
    };
    const movePlayerTo = (x: number, y: number, z: number) => {
      player.x = x;
      player.y = y;
      player.z = z;
      player.vx = 0;
      player.vy = 0;
      player.vz = 0;
      player.grounded = true;
    };

    const getPlayerPos = () => ({ x: player.x, y: player.y, z: player.z });

    bridgeRef.current = {
      triggerJump,
      triggerSniff,
      triggerInteract,
      recenterCamera,
      movePlayerTo,
      getPlayerPos,
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      audioEngine.unlock();
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
        if (phaseRef.current === 'playing') e.preventDefault();
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          callbacksRef.current.onTogglePause();
          return;
        }
      }
      if (code === 'KeyM') {
        callbacksRef.current.onToggleMute();
        return;
      }
      if ((isLevel3 || isLevel4 || isLevel5) && code === 'Tab' && phaseRef.current === 'playing') {
        callbacksRef.current.onToggleMap?.();
        return;
      }
      if ((isLevel3 || isLevel4 || isLevel5) && code === 'KeyC' && phaseRef.current === 'playing') {
        recenterCamera();
        return;
      }
      if (isLevel5 && code === 'KeyH' && phaseRef.current === 'playing') {
        const ost = oakStateRef.current;
        if (ost.allCompleted) {
          callbacksRef.current.onSimbaContextEvent?.('near_mechanism');
        } else {
          const targetStation = OAK_STATIONS.find((s) => !ost.rounds[s.id].completed) ?? OAK_STATIONS[0];
          callbacksRef.current.onLunaGuidance?.({
            type: 'near_mechanism',
            text: `¡Vamos a la ${targetStation.zoneLabel}! Pulsa [E] en la mesa de carpintería o [F] para usar tu Sierra Mágica.`,
            suggestMap: true,
          });
        }
        return;
      }
      if (isLevel3 && code === 'KeyH' && phaseRef.current === 'playing') {
        callbacksRef.current.onInteractTarget('luna');
        return;
      }
      if (isLevel4 && code === 'KeyH' && phaseRef.current === 'playing') {
        const obj = getActiveMeadowObjective(meadowStateRef.current, meadowFoodsRef.current);
        callbacksRef.current.onLunaGuidance?.({
          type: 'idle',
          text: `Busca en ${obj.label} y pulsa [F] con tus Guantes de Recolección para recoger los alimentos.`,
          suggestMap: true,
        });
        return;
      }

      if (phaseRef.current === 'playing' && !keysDown.has(code)) {
        if (code === 'Space') jumpJustPressed = true;
        if (code === 'KeyF' || code === 'ShiftLeft' || code === 'ShiftRight') {
          sniffJustPressed = true;
        }
        if (code === 'KeyE' || code === 'Enter') interactJustPressed = true;
      }
      keysDown.add(code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
      if (e.code === 'Space' && player.vy > 0 && phaseRef.current === 'playing') {
        player.vy *= 0.48;
      }
    };

    const clearInputs = () => {
      keysDown.clear();
      jumpJustPressed = false;
      sniffJustPressed = false;
      interactJustPressed = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect < 1 ? THREE.MathUtils.clamp(52 + (1 - aspect) * 34, 52, 74) : 52;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    const syncResetState = () => {
      player.x = isLevel5 ? L5_SPAWN_POS.x : startX;
      player.y = isLevel5 ? 0 : startY;
      player.z = isLevel5 ? L5_SPAWN_POS.z : startZ;
      player.lastDryX = player.x;
      player.lastDryY = player.y;
      player.lastDryZ = player.z;
      player.vx = 0;
      player.vz = 0;
      player.vy = 0;
      player.yaw = isLevel5
        ? Math.atan2(0 - L5_SPAWN_POS.x, L5_MECHANISM_POS.z - L5_SPAWN_POS.z)
        : startYaw;
      player.camYaw = 0;
      player.cameraRecenterTimer = 0;
      player.grounded = true;
      player.landingAnimTimer = 0;
      player.sniffTimer = 0;
      player.sniffCooldown = 0;
      player.sniffHintCooldown = 0;
      player.lanternOn = false;
      player.lanternPulseTimer = 0;
      player.idleTimer = 0;
      player.lunaCheckTimer = 0;
      player.lunaCooldowns.clear();
      player.lulaCheckTimer = 0;
      player.lulaCooldowns.clear();
      player.lastOakFloor = 1;
      player.oakVisitedFloors = new Set<number>([1]);
      player.oakStairGrowth = 0;
      player.oakMechSpin = 0;
      player.oakStairSoundPlayed = false;
      player.caveTrail = [{ x: player.x, z: player.z }];
      player.meadowTrail = [{ x: player.x, z: player.z }];
      player.snoutCarryTimer = 0;
      player.lassoAnimTimer = 0;
      player.lastMachineKey = '';
      player.lastGateKey = '';
      player.lastTrayPipCount = -1;
      player.cinematicTimer = 0;
      player.cinematicCompleted = false;
      player.gloveHandoverSoundPlayed = false;
      maxRig.gloveEquipObjects?.forEach((obj) => {
        obj.visible = !isLevel3;
      });
      if (simbaRig) {
        simbaRig.root.position.set(L5_SIMBA_INITIAL_POS.x, L5_SIMBA_INITIAL_POS.y, L5_SIMBA_INITIAL_POS.z);
        simbaRig.root.rotation.y = -0.65;
      }
      if (lunaRig) {
        lunaRig.root.position.set(L3_LUNA_INITIAL_POS.x, L3_LUNA_INITIAL_POS.y, L3_LUNA_INITIAL_POS.z);
        lunaRig.root.rotation.y = 0.52;
      }
      if (lulaRig) {
        lulaRig.root.position.set(
          L4_LULA_INITIAL_POS.x,
          L4_LULA_INITIAL_POS.y,
          L4_LULA_INITIAL_POS.z,
        );
        lulaRig.root.rotation.y = -0.55;
      }
      lassoCord.visible = false;
      lassoHoop.visible = false;
      while (maxRig.snoutCarry.children.length > 0) {
        maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
      }
      while (maxRig.trayPips.children.length > 0) {
        maxRig.trayPips.remove(maxRig.trayPips.children[0]);
      }
      if (greenhouseWorld) {
        seedsRef.current.forEach((seed) => {
          const mesh = greenhouseWorld?.seedMeshes.get(seed.id);
          if (mesh) mesh.visible = !seed.collected;
        });
      }
      if (riverWorld) {
        riverLogsRef.current.forEach((log) => {
          const mesh = riverWorld?.logMeshes.get(log.id);
          if (mesh) mesh.visible = !log.collected;
        });
      }
      if (caveWorld) {
        caveLeversRef.current.forEach((lv) => {
          const vis = caveWorld?.leverMeshes.get(lv.id);
          if (vis) vis.group.visible = !lv.collected;
        });
      }
      if (meadowWorld) {
        meadowFoodsRef.current.forEach((food) => {
          const mesh = meadowWorld?.foodMeshes.get(food.id);
          if (mesh) mesh.visible = !food.collected;
        });
      }
    };

    const updateTrayVisuals = () => {
      if (isLevel3 || isLevel5) {
        maxRig.trayGroup.visible = false;
        return;
      }
      maxRig.trayGroup.visible = true;

      if (isLevel4) {
        const summary = computeMeadowFoodSummary(meadowFoodsRef.current);
        if (summary.foundCount === player.lastTrayPipCount) return;
        player.lastTrayPipCount = summary.foundCount;
        while (maxRig.trayPips.children.length > 0) {
          maxRig.trayPips.remove(maxRig.trayPips.children[0]);
        }
        const collectedFoods = meadowFoodsRef.current.filter((f) => f.collected);
        const pipCount = Math.min(collectedFoods.length, 9);
        for (let i = 0; i < pipCount; i++) {
          const f = collectedFoods[collectedFoods.length - 1 - i];
          const angle = (i / Math.max(1, pipCount)) * Math.PI * 2;
          const r = i === 0 && pipCount === 1 ? 0 : 0.13;
          const color =
            f.kind === 'carrot'
              ? 0xf97316
              : f.kind === 'apple'
                ? 0xef4444
                : f.kind === 'berry'
                  ? 0xa855f7
                  : 0xfbbf24;
          const dot = new THREE.Mesh(
            new THREE.SphereGeometry(0.044, 6, 6),
            new THREE.MeshBasicMaterial({ color }),
          );
          dot.position.set(Math.cos(angle) * r, 0.025 + (i % 2) * 0.02, Math.sin(angle) * r);
          maxRig.trayPips.add(dot);
        }
        return;
      }

      if (isLevel2) {
        const summary = computeRiverLogsSummary(riverLogsRef.current);
        if (summary.foundCount === player.lastTrayPipCount) return;
        player.lastTrayPipCount = summary.foundCount;
        while (maxRig.trayPips.children.length > 0) {
          maxRig.trayPips.remove(maxRig.trayPips.children[0]);
        }
        const pipCount = Math.min(summary.foundCount, 9);
        for (let i = 0; i < pipCount; i++) {
          const angle = (i / Math.max(1, pipCount)) * Math.PI * 2;
          const r = i === 0 && pipCount === 1 ? 0 : 0.13;
          const dot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.032, 0.032, 0.08, 6),
            new THREE.MeshBasicMaterial({
              color: i < summary.hundreds ? 0xf59e0b : 0x38bdf8,
            }),
          );
          dot.rotation.z = Math.PI / 2;
          dot.position.set(Math.cos(angle) * r, 0.03 + (i % 2) * 0.02, Math.sin(angle) * r);
          maxRig.trayPips.add(dot);
        }
        return;
      }

      const summary = computeSeedsSummary(seedsRef.current);
      if (summary.foundCount === player.lastTrayPipCount) return;
      player.lastTrayPipCount = summary.foundCount;
      while (maxRig.trayPips.children.length > 0) {
        maxRig.trayPips.remove(maxRig.trayPips.children[0]);
      }
      const pipCount = Math.min(summary.foundCount, 9);
      for (let i = 0; i < pipCount; i++) {
        const angle = (i / Math.max(1, pipCount)) * Math.PI * 2;
        const r = i === 0 && pipCount === 1 ? 0 : 0.13;
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 6, 6),
          new THREE.MeshBasicMaterial({
            color:
              i < summary.hundreds
                ? 0xf59e0b
                : i < summary.hundreds + summary.tens
                  ? 0x10b981
                  : 0xfde047,
          }),
        );
        dot.position.set(Math.cos(angle) * r, 0.02 + (i % 2) * 0.02, Math.sin(angle) * r);
        maxRig.trayPips.add(dot);
      }
    };

    let lastTime = performance.now();
    let hudTimer = 0;
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const activePhase = phaseRef.current;
      const dt = Math.min(Math.max(rawDt, 0.001), activePhase === 'cinematic' ? 0.35 : 0.05);

      if (needsWorldSyncRef.current) {
        needsWorldSyncRef.current = false;
        syncResetState();
      }

      if (activePhase !== 'paused') {
        player.prevElapsedSim = player.elapsedSim;
        player.elapsedSim += dt;
      }

      const gProg = gateOpenRef.current;

      // Level-specific world sync & environment animations
      if (greenhouseWorld) {
        const m = machineRef.current;
        const machineKey = `${m.tubeC}:${m.tubeD}:${m.tubeU}:${m.unlocked}`;
        if (machineKey !== player.lastMachineKey) {
          player.lastMachineKey = machineKey;
          greenhouseWorld.updateMachineVisuals(m.tubeC, m.tubeD, m.tubeU, m.unlocked);
        }

        const gateKey = `${gProg.toFixed(3)}:${m.unlocked}`;
        if (gateKey !== player.lastGateKey) {
          player.lastGateKey = gateKey;
          greenhouseWorld.updateGateVisuals(gProg, m.unlocked);
        }

        MOVING_BRANCHES.forEach((branch) => {
          const grp = greenhouseWorld?.movingBranchMeshes.get(branch.id);
          if (grp) {
            const p = getMovingBranchPosition(branch, player.elapsedSim);
            grp.position.set(p.x, p.y, p.z);
          }
        });

        seedsRef.current.forEach((seed, idx) => {
          const mesh = greenhouseWorld?.seedMeshes.get(seed.id);
          if (!mesh) return;
          mesh.visible = !seed.collected;
          if (!seed.collected) {
            const visualChild = mesh.children[0];
            const beaconRing = mesh.children[1];
            const beaconBeam = mesh.children[2];
            const camoTuft = mesh.children[3];

            if (beaconRing) beaconRing.visible = seed.sniffed;
            if (beaconBeam) beaconBeam.visible = seed.sniffed;
            if (camoTuft) camoTuft.visible = !seed.sniffed && seed.y === 0;

            if (visualChild) {
              const targetScale = seed.sniffed ? 1 : seed.y === 0 ? 0.44 : 0.72;
              const curScale = THREE.MathUtils.damp(visualChild.scale.x, targetScale, 8, dt);
              visualChild.scale.setScalar(curScale);
              visualChild.position.y = seed.sniffed
                ? Math.sin(player.elapsedSim * 2.4 + idx) * 0.1 + 0.14
                : seed.y === 0
                  ? 0.01
                  : 0.08 + Math.sin(player.elapsedSim * 1.6 + idx) * 0.04;
              visualChild.rotation.y =
                player.elapsedSim * (seed.sniffed ? 1.15 : 0.35) + idx * 0.4;
            }
            if (beaconRing && seed.sniffed) {
              const pulse = 1 + Math.sin(player.elapsedSim * 3.5 + idx) * 0.14;
              beaconRing.scale.setScalar(pulse);
            }
          }
        });

        greenhouseWorld.updateCelebration(
          activePhase === 'cinematic',
          player.elapsedSim,
          dt,
          () => audioEngine.playFireworkBurst(),
        );

        const motesCount = greenhouseWorld.moteData.length / 4;
        for (let i = 0; i < motesCount; i++) {
          const bx = greenhouseWorld.moteData[i * 4 + 0];
          const by = greenhouseWorld.moteData[i * 4 + 1];
          const bz = greenhouseWorld.moteData[i * 4 + 2];
          const ph = greenhouseWorld.moteData[i * 4 + 3];
          _dummyPos.set(
            bx + Math.sin(player.elapsedSim * 0.6 + ph) * 0.45,
            by + Math.sin(player.elapsedSim * 0.9 + ph * 1.3) * 0.35,
            bz + Math.cos(player.elapsedSim * 0.5 + ph) * 0.45,
          );
          _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
          greenhouseWorld.moteInstanced.setMatrixAt(i, _dummyMatrix);
        }
        greenhouseWorld.moteInstanced.instanceMatrix.needsUpdate = true;
        greenhouseWorld.machineCrystal.rotation.y = player.elapsedSim * 0.8;
      }

      if (riverWorld) {
        const rs = riverScaleRef.current;
        const machineKey = `${rs.warehouseLoaded}:${rs.riverLoaded}:${rs.resultC}:${rs.resultD}:${rs.resultU}:${rs.unlocked}`;
        if (machineKey !== player.lastMachineKey) {
          player.lastMachineKey = machineKey;
          riverWorld.updateAddingMachineVisuals(
            rs.warehouseLoaded,
            rs.riverLoaded,
            rs.resultC,
            rs.resultD,
            rs.resultU,
            rs.unlocked,
          );
        }

        const gateKey = `${gProg.toFixed(3)}:${rs.unlocked}`;
        if (gateKey !== player.lastGateKey) {
          player.lastGateKey = gateKey;
          riverWorld.updateBridgeAndTotem(rs.unlocked, gProg);
        }

        riverWorld.updateWaterFlow(dt, player.elapsedSim);

        const stormCleared =
          activePhase === 'cinematic' ||
          activePhase === 'farewell_video' ||
          activePhase === 'victory' ||
          gProg > 0.25;
        const crossingProgress =
          activePhase === 'victory' || activePhase === 'farewell_video'
            ? 1
            : activePhase === 'cinematic'
              ? THREE.MathUtils.clamp((player.cinematicTimer - 1.35) / 3.4, 0, 1)
              : 0;
        riverWorld.updateAnimalsCrossing(
          crossingProgress,
          player.elapsedSim,
          !stormCleared,
        );

        riverLogsRef.current.forEach((log, idx) => {
          const mesh = riverWorld?.logMeshes.get(log.id);
          if (!mesh) return;
          mesh.visible = !log.collected;
          if (!log.collected) {
            if (log.inWater) {
              mesh.position.y = log.y + Math.sin(player.elapsedSim * 2.2 + idx) * 0.06;
              mesh.rotation.z = Math.sin(player.elapsedSim * 1.6 + idx) * 0.07;
            }
            const ring = mesh.children[1];
            if (ring) {
              ring.scale.setScalar(1 + Math.sin(player.elapsedSim * 3.2 + idx) * 0.14);
            }
          }
        });

        riverWorld.updateCelebration(
          activePhase === 'cinematic',
          stormCleared,
          player.elapsedSim,
          dt,
          () => audioEngine.playFireworkBurst(),
        );

        const motesCount = riverWorld.moteData.length / 4;
        for (let i = 0; i < motesCount; i++) {
          const bx = riverWorld.moteData[i * 4 + 0];
          const by = riverWorld.moteData[i * 4 + 1];
          const bz = riverWorld.moteData[i * 4 + 2];
          const ph = riverWorld.moteData[i * 4 + 3];
          const dropY = 9.5 - ((by + player.elapsedSim * 6.4 + ph) % 9.5);
          _dummyPos.set(
            bx - (player.elapsedSim * 0.8 + ph) % 1.2,
            dropY,
            bz,
          );
          _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
          riverWorld.moteInstanced.setMatrixAt(i, _dummyMatrix);
        }
        riverWorld.moteInstanced.instanceMatrix.needsUpdate = true;
      }

      if (caveWorld) {
        if (isLevel3 && activePhase === 'playing' && !audioEngine.isMuted()) {
          audioEngine.startCaveAmbience();
        } else {
          audioEngine.stopCaveAmbience();
        }
        const tankState = extractionTankRef.current;
        const lanternActive = isLevel3 && player.lanternOn && activePhase === 'playing';
        caveWorld.updateLanternFollow(
          player.x,
          player.y,
          player.z,
          player.yaw,
          lanternActive,
          player.lanternPulseTimer,
          player.elapsedSim,
        );
        caveWorld.updateWorldState(
          caveLeversRef.current,
          caveSecretsRef.current,
          tankState,
          gProg,
          lanternActive,
          player.elapsedSim,
          dt,
        );
        const placingBadge =
          activePhase === 'cinematic' && player.cinematicTimer < 1.65;
        caveWorld.updateBadgePlacement(
          placingBadge,
          THREE.MathUtils.clamp(player.cinematicTimer / 1.15, 0, 1),
          player.elapsedSim,
        );
        const deliveringGloves =
          activePhase === 'cinematic' &&
          player.cinematicTimer >= 2.0 &&
          player.cinematicTimer < 4.3;
        const handoverProg = THREE.MathUtils.clamp((player.cinematicTimer - 2.0) / 2.3, 0, 1);
        const lunaHandOrigin = lunaRig
          ? {
              x: lunaRig.root.position.x + 0.55,
              y: Math.max(0.95, lunaRig.root.position.y + 0.25),
              z: lunaRig.root.position.z + 0.38,
            }
          : { x: -0.45, y: 1.05, z: L3_BRONZE_DOOR_POS.z + 2.75 };
        const maxPawTarget = {
          x: player.x - 0.18,
          y: 0.42,
          z: player.z + 0.12,
        };
        caveWorld.updateGloveHandover(
          deliveringGloves,
          handoverProg,
          lunaHandOrigin,
          maxPawTarget,
          player.elapsedSim,
        );
        if (activePhase === 'cinematic' && player.cinematicTimer >= 4.3) {
          maxRig.gloveEquipObjects?.forEach((obj) => {
            obj.visible = true;
          });
          if (!player.gloveHandoverSoundPlayed) {
            player.gloveHandoverSoundPlayed = true;
            audioEngine.playFusion();
          }
        }

        const motesCount = caveWorld.moteData.length / 4;
        for (let i = 0; i < motesCount; i++) {
          const bx = caveWorld.moteData[i * 4 + 0];
          const by = caveWorld.moteData[i * 4 + 1];
          const bz = caveWorld.moteData[i * 4 + 2];
          const ph = caveWorld.moteData[i * 4 + 3];
          _dummyPos.set(
            bx + Math.sin(player.elapsedSim * 0.55 + ph) * 0.4,
            by + Math.sin(player.elapsedSim * 0.8 + ph * 1.2) * 0.3,
            bz + Math.cos(player.elapsedSim * 0.45 + ph) * 0.4,
          );
          _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
          caveWorld.moteInstanced.setMatrixAt(i, _dummyMatrix);
        }
        caveWorld.moteInstanced.instanceMatrix.needsUpdate = true;

        const dropsCount = caveWorld.dropletData.length / 4;
        for (let i = 0; i < dropsCount; i++) {
          const dx = caveWorld.dropletData[i * 4 + 0];
          const phaseOffset = caveWorld.dropletData[i * 4 + 1];
          const dz = caveWorld.dropletData[i * 4 + 2];
          const speed = caveWorld.dropletData[i * 4 + 3];
          const fallY = 7.4 - ((phaseOffset + player.elapsedSim * speed) % 7.4);
          _dummyPos.set(dx, fallY, dz);
          _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
          caveWorld.dropletInstanced.setMatrixAt(i, _dummyMatrix);
        }
        caveWorld.dropletInstanced.instanceMatrix.needsUpdate = true;
      }

      if (meadowWorld) {
        if (isLevel4 && activePhase === 'playing' && !audioEngine.isMuted()) {
          audioEngine.startMeadowAmbience();
        } else {
          audioEngine.stopMeadowAmbience();
        }
        meadowWorld.updateEnvironment(player.elapsedSim, dt, player.sniffTimer > 0);
        meadowWorld.updateStationsAndArch(meadowStateRef.current, gProg, player.elapsedSim);
        meadowWorld.updateCelebration(
          activePhase === 'cinematic',
          player.elapsedSim,
          dt,
          () => audioEngine.playFireworkBurst(),
        );
      }

      if (oakWorld) {
        const ost = oakStateRef.current;
        if (activePhase === 'cinematic') {
          player.oakMechSpin += dt * 4.8;
          const targetGrowth = THREE.MathUtils.clamp((player.cinematicTimer - 0.85) / 2.75, 0, 1);
          player.oakStairGrowth = Math.max(player.oakStairGrowth, targetGrowth);
          if (player.oakStairGrowth > 0.04 && !player.oakStairSoundPlayed) {
            player.oakStairSoundPlayed = true;
            audioEngine.playOakStairGrow();
          }
        } else if (activePhase === 'victory' || ost.staircaseGrown) {
          player.oakStairGrowth = 1;
        }
        const badgeInserted =
          ost.gateUnlocked || activePhase === 'cinematic' || activePhase === 'victory';
        oakWorld.updateWorldState(
          ost,
          oakElevatorsRef.current,
          player.oakStairGrowth,
          player.oakMechSpin,
          badgeInserted,
          player.elapsedSim,
          dt,
        );
        oakWorld.updateCelebration(
          activePhase === 'cinematic',
          player.elapsedSim,
          dt,
          () => audioEngine.playFireworkBurst(),
        );
      }

      // Animate Nala, Hunter, Luna, or Lula guide
      if (nalaRig) {
        const nalaBob = Math.sin(player.elapsedSim * 3.2);
        nalaRig.bodyPivot.position.y = Math.abs(nalaBob) * 0.035;
        nalaRig.tailGroup.rotation.x = Math.sin(player.elapsedSim * 4.5) * 0.14;
        nalaRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 1.8) * 0.08;
        nalaRig.armL.rotation.x = -0.35 + Math.sin(player.elapsedSim * 5.0) * 0.18;
        nalaRig.armR.rotation.x = -0.35 - Math.sin(player.elapsedSim * 5.0) * 0.18;
        const nalaToMax = Math.atan2(
          player.x - nalaRig.root.position.x,
          player.z - nalaRig.root.position.z,
        );
        nalaRig.root.rotation.y = THREE.MathUtils.damp(nalaRig.root.rotation.y, nalaToMax, 4, dt);
      }

      if (hunterRig) {
        const hBob = Math.sin(player.elapsedSim * 2.8);
        hunterRig.bodyPivot.position.y = Math.abs(hBob) * 0.03;
        hunterRig.tailGroup.rotation.x = Math.sin(player.elapsedSim * 3.4) * 0.12;
        hunterRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 1.5) * 0.06;
        hunterRig.armL.rotation.x = -0.25 + Math.sin(player.elapsedSim * 3.6) * 0.14;
        hunterRig.armR.rotation.x = -0.25 - Math.sin(player.elapsedSim * 3.6) * 0.14;
        const hunterToMax = Math.atan2(
          player.x - hunterRig.root.position.x,
          player.z - hunterRig.root.position.z,
        );
        hunterRig.root.rotation.y = THREE.MathUtils.damp(
          hunterRig.root.rotation.y,
          hunterToMax,
          4,
          dt,
        );
      }

      const activeSpeaker = audioEngine.getActiveSpeaker();
      const speechLevel = activeSpeaker ? audioEngine.getSpeechMouthLevel(player.elapsedSim) : 0;
      const blinkCycle = player.elapsedSim % 4.3;
      const blinkAmount = blinkCycle > 4.14 ? Math.sin(((blinkCycle - 4.14) / 0.16) * Math.PI) : 0;

      if (lunaRig) {
        const lunaMouth = activeSpeaker === 'luna' ? speechLevel : 0;
        lunaRig.beakLower.rotation.x = Math.PI / 2 + 0.28 + lunaMouth * 0.42;
        lunaRig.eyelidL.scale.y = 0.04 + blinkAmount * 0.96;
        lunaRig.eyelidR.scale.y = 0.04 + blinkAmount * 0.96;

        if (isLevel3 && (activePhase === 'cinematic' || activePhase === 'victory' || activePhase === 'farewell_video')) {
          const handingGloves =
            activePhase === 'cinematic' &&
            player.cinematicTimer >= 2.0 &&
            player.cinematicTimer < 4.3;
          const flyProg = THREE.MathUtils.clamp(player.cinematicTimer / 1.4, 0, 1);
          const targetLx = handingGloves ? -0.92 : -1.15;
          const targetLz = L3_BRONZE_DOOR_POS.z + 2.4;
          const lx = THREE.MathUtils.lerp(
            lunaRig.root.position.x,
            targetLx,
            Math.min(1, dt * 3.5 + flyProg * 0.35),
          );
          const lz = THREE.MathUtils.lerp(
            lunaRig.root.position.z,
            targetLz,
            Math.min(1, dt * 3.5 + flyProg * 0.35),
          );
          const celebHop =
            player.cinematicTimer >= 4.3 || activePhase !== 'cinematic'
              ? Math.abs(Math.sin(player.elapsedSim * 6.5)) * 0.34
              : Math.sin(player.elapsedSim * 3.2) * 0.08 + 0.35;
          lunaRig.root.position.set(lx, 0.3 + celebHop, lz);
          lunaRig.bodyPivot.position.y = 0;
          lunaRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 5.2) * 0.14;
          lunaRig.wingL.rotation.z = 0.25 + Math.abs(Math.sin(player.elapsedSim * 10.5)) * 0.82;
          lunaRig.wingR.rotation.z = -0.25 - Math.abs(Math.sin(player.elapsedSim * 10.5)) * 0.82;
          const lookTargetX = handingGloves ? player.x : _camCurrentPos.x;
          const lookTargetZ = handingGloves ? player.z : _camCurrentPos.z;
          const faceYaw = Math.atan2(
            lookTargetX - lunaRig.root.position.x,
            lookTargetZ - lunaRig.root.position.z,
          );
          lunaRig.root.rotation.y = THREE.MathUtils.damp(lunaRig.root.rotation.y, faceYaw, 6, dt);
        } else if (isLevel3 && activePhase === 'playing') {
          const tankState = extractionTankRef.current;
          const obj = getActiveCaveObjective(tankState);
          const target = computeLunaCompanionTarget({
            playerX: player.x,
            playerY: player.y,
            playerZ: player.z,
            playerYaw: player.yaw,
            objectiveX: obj.x,
            objectiveY: obj.y,
            objectiveZ: obj.z,
            doorOpen: gProg > 0.55,
            stage1Done: tankState.stage1Done,
            stage2Done: tankState.stage2Done,
            stage3Done: tankState.stage3Done,
            unlocked: tankState.unlocked,
          });
          const prevLx = lunaRig.root.position.x;
          const prevLz = lunaRig.root.position.z;
          const flyAlpha = 1 - Math.exp(-2.8 * dt);
          const nextLx = THREE.MathUtils.lerp(prevLx, target.x, flyAlpha);
          const nextLz = THREE.MathUtils.lerp(prevLz, target.z, flyAlpha);
          const distToPerch = Math.hypot(target.x - nextLx, target.z - nextLz);
          const hoverY = target.y + Math.sin(player.elapsedSim * 2.2) * (distToPerch > 0.35 ? 0.14 : 0.05);
          lunaRig.root.position.set(nextLx, hoverY, nextLz);

          const flySpeed = Math.hypot(nextLx - prevLx, nextLz - prevLz) / Math.max(0.001, dt);
          const isTravelling = distToPerch > 0.35 && flySpeed > 0.45;
          const flapFreq = isTravelling ? 10.5 : 3.0;
          const flapAmp = isTravelling ? 0.52 : 0.12;
          lunaRig.wingL.rotation.z = 0.22 + Math.abs(Math.sin(player.elapsedSim * flapFreq)) * flapAmp;
          lunaRig.wingR.rotation.z = -0.22 - Math.abs(Math.sin(player.elapsedSim * flapFreq)) * flapAmp;
          lunaRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 1.5) * 0.08;

          const lookTargetX = isTravelling ? target.x : player.x;
          const lookTargetZ = isTravelling ? target.z : player.z;
          const lunaYaw = Math.atan2(lookTargetX - nextLx, lookTargetZ - nextLz);
          lunaRig.root.rotation.y = THREE.MathUtils.damp(lunaRig.root.rotation.y, lunaYaw, 4.5, dt);
        } else if (isLevel3 && (activePhase === 'machine' || activePhase === 'gate')) {
          const activeId =
            activePhase === 'gate' ? 'central' : extractionTankRef.current.activeStation;
          const spot =
            CAVE_STATIONS.find((s) => s.id === activeId) ?? CAVE_STATIONS[0];
          const px = activePhase === 'gate' ? -2.2 : spot.perchX;
          const py = activePhase === 'gate' ? 0.9 : spot.perchY + 0.65;
          const pz = activePhase === 'gate' ? L3_BRONZE_DOOR_POS.z + 2.8 : spot.perchZ;
          lunaRig.root.position.set(px, py + Math.sin(player.elapsedSim * 2.5) * 0.08, pz);
          lunaRig.wingL.rotation.z = 0.2 + Math.sin(player.elapsedSim * 3.1) * 0.14 + lunaMouth * 0.16;
          lunaRig.wingR.rotation.z = -0.2 - Math.sin(player.elapsedSim * 3.1) * 0.14 - lunaMouth * 0.16;
          const lunaToMax = Math.atan2(player.x - px, player.z - pz);
          lunaRig.root.rotation.y = THREE.MathUtils.damp(lunaRig.root.rotation.y, lunaToMax, 5, dt);
        } else {
          lunaRig.root.position.set(L3_LUNA_INITIAL_POS.x, L3_LUNA_INITIAL_POS.y, L3_LUNA_INITIAL_POS.z);
          const lBob = Math.sin(player.elapsedSim * 2.4);
          lunaRig.bodyPivot.position.y = Math.abs(lBob) * 0.025;
          lunaRig.headGroup.rotation.z =
            Math.sin(player.elapsedSim * 1.3) * 0.09 + (activeSpeaker === 'luna' ? Math.sin(player.elapsedSim * 4.2) * 0.04 : 0);
          lunaRig.wingL.rotation.z =
            0.2 + Math.sin(player.elapsedSim * 3.1) * 0.12 + (activeSpeaker === 'luna' ? lunaMouth * 0.16 : 0);
          lunaRig.wingR.rotation.z =
            -0.2 - Math.sin(player.elapsedSim * 3.1) * 0.12 - (activeSpeaker === 'luna' ? lunaMouth * 0.16 : 0);
          const lunaToMax = Math.atan2(
            player.x - lunaRig.root.position.x,
            player.z - lunaRig.root.position.z,
          );
          lunaRig.root.rotation.y = THREE.MathUtils.damp(lunaRig.root.rotation.y, lunaToMax, 4, dt);
        }
      }

      if (lulaRig) {
        const lulaMouth = activeSpeaker === 'lula' ? speechLevel : 0;
        lulaRig.jawGroup.scale.y = 0.45 + lulaMouth * 0.48;
        lulaRig.jawGroup.position.y = -0.1 - lulaMouth * 0.025;
        lulaRig.eyelidL.scale.y = 0.05 + blinkAmount * 0.95;
        lulaRig.eyelidR.scale.y = 0.05 + blinkAmount * 0.95;

        if (isLevel4 && (activePhase === 'cinematic' || activePhase === 'victory')) {
          const lx = THREE.MathUtils.lerp(lulaRig.root.position.x, -1.45, Math.min(1, dt * 3.5));
          const lz = THREE.MathUtils.lerp(
            lulaRig.root.position.z,
            L4_FLOWER_ARCH_POS.z + 2.3,
            Math.min(1, dt * 3.5),
          );
          const celebHop = Math.abs(Math.sin(player.elapsedSim * 6.8)) * 0.32;
          lulaRig.root.position.set(lx, celebHop, lz);
          lulaRig.earL.rotation.z = 0.18 + Math.sin(player.elapsedSim * 8) * 0.14;
          lulaRig.earR.rotation.z = -0.18 - Math.sin(player.elapsedSim * 8) * 0.14;
          lulaRig.armL.rotation.x = -0.55 - Math.abs(Math.sin(player.elapsedSim * 8)) * 0.45;
          lulaRig.armR.rotation.x = -0.55 - Math.abs(Math.sin(player.elapsedSim * 8)) * 0.45;
          const faceCamYaw = Math.atan2(
            _camCurrentPos.x - lulaRig.root.position.x,
            _camCurrentPos.z - lulaRig.root.position.z,
          );
          lulaRig.root.rotation.y = THREE.MathUtils.damp(lulaRig.root.rotation.y, faceCamYaw, 6, dt);
        } else if (isLevel4 && activePhase === 'playing') {
          const target = computeLulaCompanionTarget({
            playerX: player.x,
            playerY: player.y,
            playerZ: player.z,
            playerYaw: player.yaw,
            allCompleted: meadowStateRef.current.allCompleted,
            archOpen: gProg > 0.55,
          });
          const prevLx = lulaRig.root.position.x;
          const prevLz = lulaRig.root.position.z;
          const hopAlpha = 1 - Math.exp(-3.4 * dt);
          const nextLx = THREE.MathUtils.lerp(prevLx, target.x, hopAlpha);
          const nextLz = THREE.MathUtils.lerp(prevLz, target.z, hopAlpha);
          const nextBaseY = THREE.MathUtils.lerp(lulaRig.root.position.y, target.y, Math.min(1, dt * 6));
          const moveSpeed = Math.hypot(nextLx - prevLx, nextLz - prevLz) / Math.max(0.001, dt);
          const hopArc =
            moveSpeed > 0.4
              ? Math.abs(Math.sin(player.elapsedSim * 9.5)) * 0.22
              : Math.abs(Math.sin(player.elapsedSim * 2.6)) * 0.04;
          lulaRig.root.position.set(nextLx, nextBaseY + hopArc, nextLz);
          lulaRig.earL.rotation.z = 0.18 + Math.sin(player.elapsedSim * 4.5) * 0.08 + lulaMouth * 0.08;
          lulaRig.earR.rotation.z = -0.18 - Math.sin(player.elapsedSim * 4.5) * 0.08 - lulaMouth * 0.08;
          lulaRig.armL.rotation.x = -0.35 + Math.sin(player.elapsedSim * 5.2) * 0.14;
          lulaRig.armR.rotation.x = -0.35 - Math.sin(player.elapsedSim * 5.2) * 0.14;
          const lookX = moveSpeed > 0.4 ? target.x : player.x;
          const lookZ = moveSpeed > 0.4 ? target.z : player.z;
          const lulaYaw = Math.atan2(lookX - nextLx, lookZ - nextLz);
          lulaRig.root.rotation.y = THREE.MathUtils.damp(lulaRig.root.rotation.y, lulaYaw, 5, dt);
        } else if (isLevel4 && activePhase === 'machine') {
          const st =
            MEADOW_STATIONS.find((s) => s.id === meadowStateRef.current.activeStationId) ??
            MEADOW_STATIONS[0];
          lulaRig.root.position.set(st.x + 1.85, st.y + Math.abs(Math.sin(player.elapsedSim * 2.8)) * 0.05, st.z + 1.1);
          const lulaToMax = Math.atan2(player.x - lulaRig.root.position.x, player.z - lulaRig.root.position.z);
          lulaRig.root.rotation.y = THREE.MathUtils.damp(lulaRig.root.rotation.y, lulaToMax, 5, dt);
        } else {
          const lx = activePhase === 'gate' ? -1.45 : L4_LULA_INITIAL_POS.x;
          const lz = activePhase === 'gate' ? L4_FLOWER_ARCH_POS.z + 2.3 : L4_LULA_INITIAL_POS.z;
          lulaRig.root.position.set(lx, Math.abs(Math.sin(player.elapsedSim * 2.4)) * 0.04, lz);
          lulaRig.earL.rotation.z = 0.18 + Math.sin(player.elapsedSim * 3.0) * 0.07;
          lulaRig.earR.rotation.z = -0.18 - Math.sin(player.elapsedSim * 3.0) * 0.07;
          const lulaToMax = Math.atan2(player.x - lx, player.z - lz);
          lulaRig.root.rotation.y = THREE.MathUtils.damp(lulaRig.root.rotation.y, lulaToMax, 4, dt);
        }
      }

      if (simbaRig) {
        const simbaMouth = activeSpeaker === 'simba' ? speechLevel : 0;
        simbaRig.jawGroup.scale.y = 0.45 + simbaMouth * 0.52;
        simbaRig.eyelidL.scale.y = 0.05 + blinkAmount * 0.95;
        simbaRig.eyelidR.scale.y = 0.05 + blinkAmount * 0.95;

        if (isLevel5 && (activePhase === 'cinematic' || activePhase === 'victory')) {
          const sx = THREE.MathUtils.lerp(simbaRig.root.position.x, 1.55, Math.min(1, dt * 4));
          const sz = THREE.MathUtils.lerp(simbaRig.root.position.z, L5_MECHANISM_POS.z + 1.15, Math.min(1, dt * 4));
          const celebHop = Math.abs(Math.sin(player.elapsedSim * 6.5)) * 0.28;
          simbaRig.root.position.set(sx, celebHop, sz);
          simbaRig.armL.rotation.x = -0.6 - Math.abs(Math.sin(player.elapsedSim * 8)) * 0.45;
          simbaRig.armR.rotation.x = -0.6 - Math.abs(Math.sin(player.elapsedSim * 8)) * 0.45;
          simbaRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 3.8) * 0.09;
          const faceCamYaw = Math.atan2(
            _camCurrentPos.x - simbaRig.root.position.x,
            _camCurrentPos.z - simbaRig.root.position.z,
          );
          simbaRig.root.rotation.y = THREE.MathUtils.damp(simbaRig.root.rotation.y, faceCamYaw, 6, dt);
        } else if (isLevel5 && activePhase === 'playing') {
          const target = advanceSimbaOakTarget(oakStateRef.current, player);
          const sameFloor = Math.abs(simbaRig.root.position.y - target.y) < 0.6;
          const nextX = sameFloor
            ? THREE.MathUtils.lerp(simbaRig.root.position.x, target.x, 1 - Math.exp(-3.6 * dt))
            : target.x;
          const nextZ = sameFloor
            ? THREE.MathUtils.lerp(simbaRig.root.position.z, target.z, 1 - Math.exp(-3.6 * dt))
            : target.z;
          const bob = Math.abs(Math.sin(player.elapsedSim * 2.8)) * 0.04;
          simbaRig.root.position.set(nextX, target.y + bob, nextZ);
          simbaRig.armL.rotation.z = 0.55 + Math.sin(player.elapsedSim * 3.1) * 0.08;
          simbaRig.armR.rotation.x = -0.4 + Math.sin(player.elapsedSim * 3.4) * 0.1 + simbaMouth * 0.14;
          simbaRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 1.8) * 0.06;
          const lookYaw = Math.atan2(player.x - nextX, player.z - nextZ);
          simbaRig.root.rotation.y = THREE.MathUtils.damp(simbaRig.root.rotation.y, lookYaw, 5, dt);
        } else if (isLevel5 && activePhase === 'machine') {
          const st =
            OAK_STATIONS.find((s) => s.id === oakStateRef.current.activeRoundId) ?? OAK_STATIONS[0];
          const sx = st.x + (st.x < 0 ? 1.5 : -1.5);
          const sz = st.z + (st.z > 0 ? -1.4 : 1.4);
          simbaRig.root.position.set(sx, st.y + Math.abs(Math.sin(player.elapsedSim * 2.8)) * 0.04, sz);
          simbaRig.armR.rotation.x = -0.45 + simbaMouth * 0.25;
          const lookYaw = Math.atan2(player.x - sx, player.z - sz);
          simbaRig.root.rotation.y = THREE.MathUtils.damp(simbaRig.root.rotation.y, lookYaw, 5, dt);
        } else if (isLevel5 && activePhase === 'dialogue' && player.y >= 1.5) {
          const target = advanceSimbaOakTarget(oakStateRef.current, player);
          simbaRig.root.position.set(
            target.x,
            target.y + Math.abs(Math.sin(player.elapsedSim * 2.5)) * 0.03,
            target.z,
          );
          simbaRig.armR.rotation.x = -0.38 + simbaMouth * 0.2;
          simbaRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 1.6) * 0.06;
          const lookYaw = Math.atan2(player.x - target.x, player.z - target.z);
          simbaRig.root.rotation.y = THREE.MathUtils.damp(simbaRig.root.rotation.y, lookYaw, 5, dt);
        } else {
          const sx = activePhase === 'gate' ? L5_MECHANISM_POS.x + 1.45 : L5_SIMBA_INITIAL_POS.x;
          const sz = activePhase === 'gate' ? L5_MECHANISM_POS.z + 1.15 : L5_SIMBA_INITIAL_POS.z;
          simbaRig.root.position.set(sx, Math.abs(Math.sin(player.elapsedSim * 2.5)) * 0.03, sz);
          simbaRig.headGroup.rotation.z = Math.sin(player.elapsedSim * 1.6) * 0.06;
          const lookYaw = Math.atan2(player.x - sx, player.z - sz);
          simbaRig.root.rotation.y = THREE.MathUtils.damp(simbaRig.root.rotation.y, lookYaw, 4, dt);
        }
      }

      // Gameplay Simulation Step
      let nearInteractable: HudSnapshot['nearInteractable'] = null;
      if (activePhase === 'playing') {
        let inX = virtualInputRef.current.moveX;
        let inZ = virtualInputRef.current.moveY;
        if (keysDown.has('KeyA') || keysDown.has('ArrowLeft')) inX -= 1;
        if (keysDown.has('KeyD') || keysDown.has('ArrowRight')) inX += 1;
        if (keysDown.has('KeyW') || keysDown.has('ArrowUp')) inZ -= 1;
        if (keysDown.has('KeyS') || keysDown.has('ArrowDown')) inZ += 1;

        const mag = Math.hypot(inX, inZ);
        if (mag > 1) {
          inX /= mag;
          inZ /= mag;
        }

        if (mag > 0.1) {
          player.idleTimer = 0;
        } else {
          player.idleTimer += dt;
        }

        const sinC = Math.sin(player.camYaw);
        const cosC = Math.cos(player.camYaw);
        const moveWorldX = inX * cosC + inZ * sinC;
        const moveWorldZ = -inX * sinC + inZ * cosC;

        const maxSpeed = isLevel3 || isLevel5 ? 6.2 : 5.9;
        const targetVx = moveWorldX * maxSpeed;
        const targetVz = moveWorldZ * maxSpeed;
        const accel = player.grounded ? 15 : 7.5;
        player.vx = THREE.MathUtils.damp(player.vx, targetVx, accel, dt);
        player.vz = THREE.MathUtils.damp(player.vz, targetVz, accel, dt);

        const horizSpeed = Math.hypot(player.vx, player.vz);
        if (horizSpeed > 0.35) {
          const desiredYaw = Math.atan2(player.vx, player.vz);
          let diff = desiredYaw - player.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          player.yaw += diff * Math.min(1, dt * 11);

          if (isLevel3 || isLevel4 || isLevel5) {
            if (Math.abs(inX) > 0.25 && player.cameraRecenterTimer <= 0) {
              // Gentle orbital yaw nudge without sudden jumps
              player.camYaw -= inX * dt * 0.72;
              while (player.camYaw > Math.PI) player.camYaw -= Math.PI * 2;
              while (player.camYaw < -Math.PI) player.camYaw += Math.PI * 2;
            }
          } else {
            const desiredCamYaw = THREE.MathUtils.clamp(
              Math.atan2(-player.vx, -player.vz),
              -0.42,
              0.42,
            );
            const camDiff = desiredCamYaw - player.camYaw;
            if (Math.abs(inX) > 0.25) {
              player.camYaw = THREE.MathUtils.clamp(
                player.camYaw + camDiff * Math.min(1, dt * 1.1),
                -0.42,
                0.42,
              );
            }
          }
        }

        if ((isLevel3 || isLevel4 || isLevel5) && player.cameraRecenterTimer > 0) {
          player.cameraRecenterTimer = Math.max(0, player.cameraRecenterTimer - dt);
          let behindYaw = player.yaw + Math.PI;
          while (behindYaw > Math.PI) behindYaw -= Math.PI * 2;
          while (behindYaw < -Math.PI) behindYaw += Math.PI * 2;
          let cDiff = behindYaw - player.camYaw;
          while (cDiff > Math.PI) cDiff -= Math.PI * 2;
          while (cDiff < -Math.PI) cDiff += Math.PI * 2;
          player.camYaw += cDiff * Math.min(1, dt * 9);
        }

        if (jumpJustPressed) {
          player.jumpBuffer = 0.14;
          jumpJustPressed = false;
        } else {
          player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
        }

        if (player.grounded) {
          player.coyoteTimer = 0.12;
        } else {
          player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
        }

        let jumpedThisFrame = false;
        if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
          player.vy = 8.45;
          player.grounded = false;
          player.coyoteTimer = 0;
          player.jumpBuffer = 0;
          jumpedThisFrame = true;
          player.squashY = 1.24;
          player.squashXZ = 0.85;
          audioEngine.playJump();
        }

        if (player.landingAnimTimer > 0) {
          player.landingAnimTimer = Math.max(0, player.landingAnimTimer - dt);
        }

        const wasGrounded = player.grounded;
        player.vy -= 21.0 * dt;
        const prevY = player.y;
        const stepDx = player.vx * dt;
        const stepDz = player.vz * dt;
        player.y += player.vy * dt;

        if (isLevel5) {
          const oakState = oakStateRef.current;
          const elevStep = stepOakElevators(oakElevatorsRef.current, dt, {
            x: player.x,
            y: prevY,
            z: player.z,
          });
          oakElevatorsRef.current = elevStep.elevators;

          const ridingCage = OAK_ELEVATORS.some(
            (spec) =>
              oakElevatorsRef.current[spec.id].moving &&
              isInsideElevatorXZ(player.x, player.z, spec, 0.35) &&
              Math.abs(prevY - getOakElevatorY(spec, oakElevatorsRef.current[spec.id])) <= 1.05,
          );
          if (elevStep.riderDeltaY !== 0) {
            player.y = prevY + elevStep.riderDeltaY;
            player.vy = 0;
            player.grounded = true;
          }

          const subSteps = Math.max(1, Math.ceil(Math.hypot(stepDx, stepDz) / 0.14));
          for (let si = 0; si < subSteps; si++) {
            player.x += stepDx / subSteps;
            player.z += stepDz / subSteps;
            const resolved = resolveOakCollisions(
              player.x,
              player.z,
              Math.max(prevY, player.y),
              oakElevatorsRef.current,
              oakState,
              0.44,
            );
            player.x = resolved.x;
            player.z = resolved.z;
          }

          // Prevent Max from walking through Simba on the same floor
          if (simbaRig && Math.abs(player.y - simbaRig.root.position.y) < 1.2) {
            const sdx = player.x - simbaRig.root.position.x;
            const sdz = player.z - simbaRig.root.position.z;
            const sdist = Math.hypot(sdx, sdz);
            const minSimbaDist = 0.78;
            if (sdist < minSimbaDist) {
              if (sdist > 0.0001) {
                player.x = simbaRig.root.position.x + (sdx / sdist) * minSimbaDist;
                player.z = simbaRig.root.position.z + (sdz / sdist) * minSimbaDist;
              } else {
                player.z = simbaRig.root.position.z + minSimbaDist;
              }
            }
          }

          const supportY = getOakFloorY(
            player.x,
            player.z,
            Math.max(prevY, player.y),
            oakElevatorsRef.current,
            oakState,
          );
          const walkingDownSlope =
            wasGrounded &&
            !jumpedThisFrame &&
            !ridingCage &&
            player.y >= supportY &&
            player.y - supportY <= 0.48 &&
            player.vy <= 0.1;

          if (ridingCage || (player.y <= supportY && player.vy <= 0) || walkingDownSlope) {
            if (!wasGrounded && player.vy < -3.2 && !ridingCage) {
              player.squashY = 0.76;
              player.squashXZ = 1.2;
              player.landingAnimTimer = 0.18;
              audioEngine.playLand();
            }
            player.y = supportY;
            player.vy = 0;
            player.grounded = true;
          } else {
            player.grounded = false;
          }

          const curFloor = getOakFloorFromY(player.y);
          if (curFloor !== player.lastOakFloor) {
            player.lastOakFloor = curFloor;
            if (!player.oakVisitedFloors.has(curFloor)) {
              player.oakVisitedFloors.add(curFloor);
              if (curFloor === 2 && !oakState.rounds[2].completed) {
                callbacksRef.current.onSimbaContextEvent?.('arrival_floor2');
              } else if (curFloor === 3 && !oakState.rounds[3].completed) {
                callbacksRef.current.onSimbaContextEvent?.('arrival_floor3');
              } else if (curFloor === 4 && !oakState.rounds[4].completed) {
                callbacksRef.current.onSimbaContextEvent?.('arrival_floor4');
              }
            }
          }

          if (player.sawSwingTimer > 0) {
            player.sawSwingTimer = Math.max(0, player.sawSwingTimer - dt);
          }

          if (sniffJustPressed) {
            sniffJustPressed = false;
            player.sawSwingTimer = 0.55;
            audioEngine.playSawCut();
            callbacksRef.current.onOakOpenBasket?.();
          }

          // Nearest interactive target on current floor
          const dMech = Math.hypot(player.x - L5_MECHANISM_POS.x, player.z - L5_MECHANISM_POS.z);
          const round4 = oakState.rounds[4];
          const dPantry = Math.hypot(player.x - L5_PANTRY_POS.x, player.z - L5_PANTRY_POS.z);
          const pantryPrioritized =
            player.y >= 8.2 &&
            dPantry < 2.45 &&
            (oakState.carryingKind === 'remainder' ||
              round4.phase === 'remainder_pickup' ||
              round4.phase === 'remainder_pantry' ||
              round4.unlocked);

          const insideElev = OAK_ELEVATORS.find((spec) => {
            const cageY = getOakElevatorY(spec, oakElevatorsRef.current[spec.id]);
            return (
              isInsideElevatorXZ(player.x, player.z, spec, 0.35) &&
              Math.abs(player.y - cageY) < 1.05
            );
          });

          const simbaDist =
            simbaRig && Math.abs(player.y - simbaRig.root.position.y) < 1.55
              ? Math.hypot(player.x - simbaRig.root.position.x, player.z - simbaRig.root.position.z)
              : Infinity;

          if (oakState.allCompleted && dMech < 3.4 && player.y < 1.3 && gProg < 0.9) {
            nearInteractable = 'oakMechanism';
          } else if (insideElev) {
            nearInteractable = insideElev.id;
          } else if (
            pantryPrioritized &&
            (oakState.carryingKind === 'remainder' ||
              round4.phase === 'remainder_pantry' ||
              dPantry < 1.95)
          ) {
            nearInteractable = 'pantryChest';
          } else {
            let bestTarget: {
              target: 'oak1' | 'oak2' | 'oak3' | 'oak4' | 'refuge1' | 'refuge2' | 'refuge3' | 'refuge4';
              dist: number;
            } | null = null;

            for (const st of OAK_STATIONS) {
              if (!oakState.rounds[st.id].unlocked && !oakState.rounds[st.id].completed) continue;
              if (Math.abs(player.y - st.y) >= 1.55) continue;

              const dBench = Math.hypot(player.x - st.workbenchX, player.z - st.workbenchZ);
              const dRefuge = Math.hypot(player.x - st.refugeCenterX, player.z - st.refugeCenterZ);
              const dStation = Math.hypot(player.x - st.x, player.z - st.z);

              const carryingForThisRound =
                oakState.carryingKind === 'refuge' &&
                oakState.carryingCount > 0 &&
                oakState.activeRoundId === st.id;

              if (carryingForThisRound && dRefuge < 2.85) {
                const refugeId =
                  st.id === 1
                    ? 'refuge1'
                    : st.id === 2
                      ? 'refuge2'
                      : st.id === 3
                        ? 'refuge3'
                        : 'refuge4';
                if (!bestTarget || dRefuge < bestTarget.dist) {
                  bestTarget = { target: refugeId, dist: dRefuge };
                }
              } else if (dBench < 2.75 || dStation < 3.4) {
                const oakId =
                  st.id === 1 ? 'oak1' : st.id === 2 ? 'oak2' : st.id === 3 ? 'oak3' : 'oak4';
                const effDist = Math.min(dBench, dStation);
                if (!bestTarget || effDist < bestTarget.dist) {
                  bestTarget = { target: oakId, dist: effDist };
                }
              } else if (dRefuge < 2.65) {
                const refugeId =
                  st.id === 1
                    ? 'refuge1'
                    : st.id === 2
                      ? 'refuge2'
                      : st.id === 3
                        ? 'refuge3'
                        : 'refuge4';
                if (!bestTarget || dRefuge < bestTarget.dist) {
                  bestTarget = { target: refugeId, dist: dRefuge };
                }
              }
            }

            let bestElev: { id: OakElevatorId; dist: number } | null = null;
            for (const spec of OAK_ELEVATORS) {
              const cx = (spec.minX + spec.maxX) * 0.5;
              const cz = (spec.minZ + spec.maxZ) * 0.5;
              const d = Math.hypot(player.x - cx, player.z - cz);
              const nearVertical =
                Math.abs(player.y - spec.bottomY) < 1.55 ||
                Math.abs(player.y - spec.topY) < 1.55;
              if (d < 3.1 && nearVertical) {
                if (!bestElev || d < bestElev.dist) {
                  bestElev = { id: spec.id, dist: d };
                }
              }
            }

            if (bestElev && bestElev.dist < 2.35 && (!bestTarget || bestElev.dist < bestTarget.dist)) {
              nearInteractable = bestElev.id;
            } else if (simbaDist < 2.05 && (!bestTarget || simbaDist < bestTarget.dist - 0.1)) {
              nearInteractable = 'simba';
            } else if (bestTarget) {
              nearInteractable = bestTarget.target;
            } else if (pantryPrioritized) {
              nearInteractable = 'pantryChest';
            } else if (bestElev) {
              nearInteractable = bestElev.id;
            } else if (simbaDist < 2.65) {
              nearInteractable = 'simba';
            }
          }
        } else if (isLevel4) {
          const meadowState = meadowStateRef.current;
          const archOpen = meadowState.gateUnlocked || gProg > 0.55;
          const subSteps = Math.max(1, Math.ceil(Math.hypot(stepDx, stepDz) / 0.14));
          for (let si = 0; si < subSteps; si++) {
            player.x += stepDx / subSteps;
            player.z += stepDz / subSteps;
            const resolved = resolveMeadowCollisions(
              player.x,
              player.z,
              0.42,
              archOpen,
              Math.max(prevY, player.y),
            );
            player.x = resolved.x;
            player.z = resolved.z;
          }

          const support = getMeadowFloorY(player.x, player.z, Math.max(prevY, player.y));
          const walkingDownSlope =
            wasGrounded &&
            !jumpedThisFrame &&
            !support.inStreamWater &&
            support.floorY >= 0 &&
            player.y >= support.floorY &&
            player.y - support.floorY <= 0.46 &&
            player.vy <= 0.1;

          if ((player.y <= support.floorY && player.vy <= 0) || walkingDownSlope) {
            if (!wasGrounded && player.vy < -3.2) {
              player.squashY = 0.76;
              player.squashXZ = 1.2;
              player.landingAnimTimer = 0.18;
              audioEngine.playLand();
            }
            player.y = support.floorY;
            player.vy = 0;
            player.grounded = true;
            if (!support.inStreamWater && support.floorY >= 0) {
              player.lastDryX = player.x;
              player.lastDryY = player.y;
              player.lastDryZ = player.z;
            }
          } else {
            player.grounded = false;
          }

          // Stream safe rescue if Max slips into water
          if (support.inStreamWater && player.y <= -0.35) {
            player.x = player.lastDryX;
            player.y = player.lastDryY + 0.16;
            player.z = player.lastDryZ;
            player.vx = 0;
            player.vz = 0;
            player.vy = 0;
            player.grounded = true;
            audioEngine.playLogSplashPull(false);
            callbacksRef.current.onLunaGuidance?.({
              type: 'fall_rescue',
              text: '¡Cuidado con el arroyo de agua! No pises el agua; cruza por los puentes de madera o saltando sobre las piedras.',
            });
          }

          if (player.sniffCooldown > 0) player.sniffCooldown = Math.max(0, player.sniffCooldown - dt);
          if (player.sniffTimer > 0) player.sniffTimer = Math.max(0, player.sniffTimer - dt);
          if (player.sniffHintCooldown > 0) {
            player.sniffHintCooldown = Math.max(0, player.sniffHintCooldown - dt);
          }

          // Guantes de Recolección [F] required to harvest seeds and fruits
          if (sniffJustPressed) {
            sniffJustPressed = false;
            if (player.sniffCooldown <= 0) {
              player.sniffCooldown = 0.45;
              player.sniffTimer = 3.0;
              audioEngine.playPrecisionGlovesPulse();
              callbacksRef.current.onPrecisionGlovesUsed();

              const hits = findMeadowPrecisionGloveTargets(
                meadowFoodsRef.current,
                player.x,
                player.z,
                4.4,
                player.y,
              );
              if (hits.length > 0) {
                const food = hits[0].food;
                food.collected = true;
                audioEngine.playMeadowFoodPickup(food.kind);
                callbacksRef.current.onMeadowFoodCollected(food);
                while (maxRig.snoutCarry.children.length > 0) {
                  maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
                }
                maxRig.snoutCarry.add(createMeadowFoodMesh(food.kind, food.value, 0.48));
                player.snoutCarryTimer = 1.0;
                player.squashY = 1.14;
                player.squashXZ = 0.91;
              } else {
                callbacksRef.current.onSniffFeedback?.(
                  '¡Guantes de Recolección activados! Acércate a las frutas o semillas y pulsa [F].',
                );
              }
            }
          }

          // Nearby food shows a silent visual prompt reminding Max to use his Guantes [F]
          if (player.sniffHintCooldown <= 0) {
            for (const food of meadowFoodsRef.current) {
              if (food.collected) continue;
              const dHoriz = Math.hypot(food.x - player.x, food.z - player.z);
              const dVert = Math.abs(food.y - player.y);
              if (dHoriz < 1.65 && dVert < 1.35) {
                player.sniffHintCooldown = 3.2;
                callbacksRef.current.onSniffFeedback?.(
                  `Usa tus Guantes de Recolección [F] para recoger: ${food.label}`,
                );
                break;
              }
            }
          }

          // Trail breadcrumbs for MeadowMapModal
          const lastPt = player.meadowTrail[player.meadowTrail.length - 1];
          if (!lastPt || Math.hypot(player.x - lastPt.x, player.z - lastPt.z) >= 1.4) {
            player.meadowTrail.push({
              x: Number(player.x.toFixed(2)),
              z: Number(player.z.toFixed(2)),
            });
            if (player.meadowTrail.length > 110) {
              player.meadowTrail.shift();
            }
          }

          // Contextual Lula guidance (long cooldown so Lula never talks constantly during exploration)
          player.lulaCheckTimer += dt;
          if (player.lulaCheckTimer >= 0.75) {
            player.lulaCheckTimer = 0;
            const evt = evaluateLulaContextEvent({
              playerX: player.x,
              playerY: player.y,
              playerZ: player.z,
              idleSeconds: player.idleTimer,
              state: meadowState,
              foods: meadowFoodsRef.current,
            });
            if (evt) {
              const cooldownSec = evt.type === 'all_fed' ? 12.0 : 45.0;
              const prevAt = player.lulaCooldowns.get(evt.type) ?? -999;
              if (player.elapsedSim - prevAt >= cooldownSec && !audioEngine.isVoiceSpeaking()) {
                player.lulaCooldowns.set(evt.type, player.elapsedSim);
                callbacksRef.current.onLunaGuidance?.(evt);
              }
            }
          }

          // Nearest interactive: Flower Arch, 4 Animal Stations, or Lula
          const dArch = Math.hypot(
            player.x - L4_FLOWER_ARCH_POS.x,
            player.z - L4_FLOWER_ARCH_POS.z,
          );
          if (dArch < 4.2 && meadowState.allCompleted && gProg < 0.9) {
            nearInteractable = 'flowerArch';
          } else {
            let bestStation: { id: 1 | 2 | 3 | 4; dist: number } | null = null;
            for (const st of MEADOW_STATIONS) {
              const d = Math.hypot(player.x - st.x, player.z - st.z);
              const dv = Math.abs(player.y - st.y);
              if (d < 3.4 && dv < 1.35) {
                if (!bestStation || d < bestStation.dist) {
                  bestStation = { id: st.id, dist: d };
                }
              }
            }
            if (bestStation) {
              nearInteractable =
                bestStation.id === 1
                  ? 'meadow1'
                  : bestStation.id === 2
                    ? 'meadow2'
                    : bestStation.id === 3
                      ? 'meadow3'
                      : 'meadow4';
            } else if (
              lulaRig &&
              Math.hypot(player.x - lulaRig.root.position.x, player.z - lulaRig.root.position.z) < 2.5
            ) {
              nearInteractable = 'lula';
            }
          }
        } else if (isLevel3) {
          // Anti-ghosting horizontal sub-stepping so Max never tunnels through labyrinth walls
          const subSteps = Math.max(1, Math.ceil(Math.hypot(stepDx, stepDz) / 0.14));
          let hitHazardNow = false;
          for (let si = 0; si < subSteps; si++) {
            player.x += stepDx / subSteps;
            player.z += stepDz / subSteps;
            const resolved = resolveCaveCollisions(
              player.x,
              player.z,
              0.42,
              gProg > 0.55,
              Math.max(prevY, player.y),
              true,
              true,
            );
            player.x = resolved.x;
            player.z = resolved.z;
            if (resolved.hitHazard) hitHazardNow = true;
          }

          if (hitHazardNow) {
            player.vx *= -0.45;
            player.vz *= -0.45;
            if (player.sniffHintCooldown <= 0) {
              player.sniffHintCooldown = 1.6;
              audioEngine.playCreakWarning();
              callbacksRef.current.onSniffFeedback?.(
                '¡Cuidado con las estalactitas heladas! Esquívalas con tu Linterna de Cristal.',
              );
            }
          }

          const support = getCaveFloorY(
            player.x,
            player.z,
            Math.max(prevY, player.y),
            player.elapsedSim,
            player.prevElapsedSim,
          );

          const walkingDownSlope =
            wasGrounded &&
            !jumpedThisFrame &&
            !support.inChasm &&
            support.floorY >= 0 &&
            player.y >= support.floorY &&
            player.y - support.floorY <= 0.44 &&
            player.vy <= 0.1;

          if ((player.y <= support.floorY && player.vy <= 0) || walkingDownSlope) {
            if (!wasGrounded && player.vy < -3.2) {
              player.squashY = 0.76;
              player.squashXZ = 1.2;
              player.landingAnimTimer = 0.18;
              audioEngine.playLand();
            }
            player.y = support.floorY;
            player.vy = 0;
            player.grounded = true;
            if (support.onMovingPlatform) {
              player.x += support.deltaX;
              player.z += support.deltaZ;
            } else if (!support.inChasm && support.floorY >= 0) {
              player.lastDryX = player.x;
              player.lastDryY = player.y;
              player.lastDryZ = player.z;
            }
          } else {
            player.grounded = false;
          }

          // Smooth safe checkpoint rescue if Max drops into a Mist Chasm
          if (support.inChasm && player.y <= -1.1) {
            player.x = player.lastDryX;
            player.y = player.lastDryY + 0.18;
            player.z = player.lastDryZ;
            player.vx = 0;
            player.vz = 0;
            player.vy = 0;
            player.grounded = true;
            audioEngine.playSafeRespawn();
            callbacksRef.current.onLunaGuidance?.({
              type: 'fall_rescue',
              text: '¡Uuu, te atrapé con un destello mágico! Volviste al punto seguro.',
              silent: true,
            });
          }

          if (player.sniffCooldown > 0) player.sniffCooldown = Math.max(0, player.sniffCooldown - dt);
          if (player.lanternPulseTimer > 0) {
            player.lanternPulseTimer = Math.max(0, player.lanternPulseTimer - dt);
          }
          if (player.sniffHintCooldown > 0) {
            player.sniffHintCooldown = Math.max(0, player.sniffHintCooldown - dt);
          }

          const tankState = extractionTankRef.current;
          // Toggle River Crystal Lantern [F] ON / OFF (starts OFF)
          let pulsedNow = false;
          if (sniffJustPressed) {
            sniffJustPressed = false;
            if (player.sniffCooldown <= 0) {
              player.sniffCooldown = 0.35;
              player.lanternOn = !player.lanternOn;
              if (player.lanternOn) {
                player.lanternPulseTimer = 1.6;
                pulsedNow = true;
                audioEngine.playFlashlightPulse();
                callbacksRef.current.onFlashlightUsed();
                const anyRemaining = caveLeversRef.current.some((l) => !l.collected);
                callbacksRef.current.onSniffFeedback?.(
                  anyRemaining
                    ? '¡Linterna encendida! Ilumina y recoge las Unidades (U), Decenas (D) y Centenas (C).'
                    : '¡Linterna encendida! Ve a la Máquina Central [E] para resolver 523 − 275.',
                );
              } else {
                callbacksRef.current.onSniffFeedback?.('Linterna apagada. Pulsa [F] para encenderla.');
              }
            }
          }

          // While lantern is ON, nearby dark U/D/C lights illuminate so Max can pick them up
          if (player.lanternOn) {
            const lightRange = pulsedNow ? 5.2 : 3.8;
            const hits = findCaveLanternTargets(caveLeversRef.current, player.x, player.z, lightRange);
            if (hits.length > 0) {
              for (const hit of hits) {
                if (!hit.lever.collected && (hit.distance <= 3.8 || hit === hits[0])) {
                  hit.lever.activated = true;
                  hit.lever.fogCleared = true;
                  audioEngine.playLeverActivate();
                }
              }
            }
          }

          // Touch pickup of U, D, and C lights in any order (lantern illuminates automatically on touch or via [F])
          for (const lv of caveLeversRef.current) {
            if (lv.collected) continue;
            const dHoriz = Math.hypot(lv.x - player.x, lv.z - player.z);
            const dVert = Math.abs(lv.y - player.y);
            if (dHoriz < 1.55 && dVert < 1.35) {
              if (!lv.activated) {
                audioEngine.playLeverActivate();
                player.lanternPulseTimer = Math.max(player.lanternPulseTimer, 0.75);
              }
              lv.activated = true;
              lv.fogCleared = true;
              lv.collected = true;
              const pickedVisual = caveWorld?.leverMeshes.get(lv.id);
              if (pickedVisual) {
                pickedVisual.group.visible = false;
                pickedVisual.crystalPivot.visible = false;
                pickedVisual.beaconRing.visible = false;
                pickedVisual.fogCloud.visible = false;
              }
              while (maxRig.snoutCarry.children.length > 0) {
                maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
              }
              player.snoutCarryTimer = 0;
              audioEngine.playSeedPickup(lv.kind);
              const summary = computeLeversSummary(caveLeversRef.current);
              callbacksRef.current.onCaveLeverLit(lv, summary.collectedCount);
              player.lanternPulseTimer = Math.max(player.lanternPulseTimer, 0.75);
              player.squashY = 1.14;
              player.squashXZ = 0.91;
            }
          }

          // Track explored cavern trail breadcrumbs (throttled every 1.35m)
          const lastPt = player.caveTrail[player.caveTrail.length - 1];
          if (!lastPt || Math.hypot(player.x - lastPt.x, player.z - lastPt.z) >= 1.35) {
            player.caveTrail.push({
              x: Number(player.x.toFixed(2)),
              z: Number(player.z.toFixed(2)),
            });
            if (player.caveTrail.length > 110) {
              player.caveTrail.shift();
            }
          }

          // Detect Secret Alcoves (visual toast only; Luna stays quiet unless Max asks to talk)
          for (const sec of caveSecretsRef.current) {
            if (!sec.discovered && Math.hypot(sec.x - player.x, sec.z - player.z) < 2.0) {
              sec.discovered = true;
              audioEngine.playSecretChime();
              const found = caveSecretsRef.current.filter((s) => s.discovered).length;
              callbacksRef.current.onCaveSecretFound?.(sec, found);
            }
          }

          // Luna only speaks instructions when Max explicitly asks via "Hablar con Luna" ([H] or [E] near Luna)

          // Nearest interactive: Bronze Door, Central Machine, or Luna
          const dTank = Math.hypot(player.x - L3_CENTRAL_TANK_POS.x, player.z - L3_CENTRAL_TANK_POS.z);
          const dDoor = Math.hypot(player.x - L3_BRONZE_DOOR_POS.x, player.z - L3_BRONZE_DOOR_POS.z);
          const dLuna = lunaRig
            ? Math.hypot(player.x - lunaRig.root.position.x, player.z - lunaRig.root.position.z)
            : 999;

          if (dDoor < 4.2 && tankState.unlocked && gProg < 0.9) {
            nearInteractable = 'bronzeDoor';
          } else if (dTank < 4.4 && player.y < 1.2) {
            nearInteractable = 'tank';
          } else if (dLuna < 2.5) {
            nearInteractable = 'luna';
          }
        } else if (isLevel2) {
          player.x += stepDx;
          player.z += stepDz;
          const rs = riverScaleRef.current;
          const resolved = resolveRiverCollisions(
            player.x,
            player.z,
            0.42,
            rs.unlocked,
            Math.max(prevY, player.y),
          );
          player.x = resolved.x;
          player.z = resolved.z;

          const support = getRiverFloorY(
            player.x,
            player.z,
            Math.max(prevY, player.y),
            rs.unlocked,
          );

          if (player.y <= support.floorY && player.vy <= 0) {
            if (!player.grounded && player.vy < -3.5) {
              player.squashY = 0.78;
              player.squashXZ = 1.18;
              audioEngine.playLand();
            }
            player.y = support.floorY;
            player.vy = 0;
            player.grounded = true;
            if (!support.inRiverWater) {
              player.lastDryX = player.x;
              player.lastDryY = player.y;
              player.lastDryZ = player.z;
            }
          } else {
            player.grounded = false;
          }

          if (support.inRiverWater && player.y <= -0.35) {
            player.x = player.lastDryX;
            player.y = player.lastDryY + 0.15;
            player.z = player.lastDryZ;
            player.vx = 0;
            player.vz = 0;
            player.vy = 0;
            player.grounded = true;
            audioEngine.playLogSplashPull(false);
            callbacksRef.current.onSniffFeedback?.(
              '¡Cuidado con la corriente! Salta por las rocas o usa tu Cuerda Mágica [F]',
            );
          }

          if (player.sniffCooldown > 0) player.sniffCooldown = Math.max(0, player.sniffCooldown - dt);
          if (player.sniffTimer > 0) player.sniffTimer = Math.max(0, player.sniffTimer - dt);

          // Cast Cuerda Mágica Lasso [F]
          if (sniffJustPressed) {
            sniffJustPressed = false;
            if (player.sniffCooldown <= 0) {
              player.sniffCooldown = 0.65;
              player.sniffTimer = 2.6;
              audioEngine.playLassoCast();
              callbacksRef.current.onLassoUsed();

              const hits = findLassoTargetsInRange(riverLogsRef.current, player.x, player.z, 10.5);
              if (hits.length > 0) {
                const targetLog = hits[0].log;
                targetLog.collected = true;
                player.lassoAnimTimer = 0.45;
                player.lassoTargetX = targetLog.x;
                player.lassoTargetY = targetLog.y + 0.35;
                player.lassoTargetZ = targetLog.z;

                audioEngine.playLogSplashPull(targetLog.kind === 'hundred');
                callbacksRef.current.onRiverLogCollected(targetLog);

                while (maxRig.snoutCarry.children.length > 0) {
                  maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
                }
                maxRig.snoutCarry.add(createRiverLogMesh(targetLog.kind, 0.45));
                player.snoutCarryTimer = 1.1;
                player.squashY = 1.12;
                player.squashXZ = 0.92;
              } else {
                player.lassoAnimTimer = 0.32;
                player.lassoTargetX = player.x + Math.sin(player.yaw) * 4.5;
                player.lassoTargetY = player.y + 0.4;
                player.lassoTargetZ = player.z + Math.cos(player.yaw) * 4.5;
                callbacksRef.current.onSniffFeedback?.(
                  'Acércate a la orilla o a una isla y lanza la Cuerda Mágica [F]',
                );
              }
            }
          }

          // Walk over dry logs on docks/rocks/islands to pick up immediately
          for (const log of riverLogsRef.current) {
            if (log.collected || log.inWater) continue;
            const dHoriz = Math.hypot(log.x - player.x, log.z - player.z);
            const dVert = Math.abs(log.y - player.y);
            if (dHoriz < 1.35 && dVert < 1.15) {
              log.collected = true;
              audioEngine.playLogSplashPull(log.kind === 'hundred');
              callbacksRef.current.onRiverLogCollected(log);
              while (maxRig.snoutCarry.children.length > 0) {
                maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
              }
              maxRig.snoutCarry.add(createRiverLogMesh(log.kind, 0.45));
              player.snoutCarryTimer = 1.1;
            }
          }

          const distToHunter = Math.hypot(player.x - 3.25, player.z - 5.25);
          const distToScale = Math.hypot(player.x - 0, player.z - 4.7);
          const distToTotem = Math.hypot(player.x - (-2.85), player.z - (-10.8));

          if (distToHunter < 2.9 && distToHunter < distToScale) {
            nearInteractable = 'hunter';
          } else if (distToScale < 5.2) {
            nearInteractable = 'scale';
          } else if (distToTotem < 4.4 && rs.unlocked && gProg < 0.9) {
            nearInteractable = 'totem';
          }
        } else {
          player.x += stepDx;
          player.z += stepDz;
          const m = machineRef.current;
          const resolved = resolveHorizontalCollisions(
            player.x,
            player.z,
            0.42,
            gProg > 0.6,
            Math.max(prevY, player.y),
          );
          player.x = resolved.x;
          player.z = resolved.z;

          const support = getSupportingFloorY(
            player.x,
            player.z,
            Math.max(prevY, player.y),
            player.elapsedSim,
            player.prevElapsedSim,
            gProg > 0.6,
          );

          if (player.y <= support.floorY && player.vy <= 0) {
            if (!player.grounded && player.vy < -3.5) {
              player.squashY = 0.78;
              player.squashXZ = 1.18;
              audioEngine.playLand();
            }
            player.y = support.floorY;
            player.vy = 0;
            player.grounded = true;
            if (support.onMovingBranch) {
              player.x += support.deltaX;
            }
          } else {
            player.grounded = false;
          }

          if (player.sniffCooldown > 0) player.sniffCooldown = Math.max(0, player.sniffCooldown - dt);
          if (player.sniffTimer > 0) player.sniffTimer = Math.max(0, player.sniffTimer - dt);
          if (player.sniffHintCooldown > 0) {
            player.sniffHintCooldown = Math.max(0, player.sniffHintCooldown - dt);
          }

          if (sniffJustPressed) {
            sniffJustPressed = false;
            if (player.sniffCooldown <= 0) {
              player.sniffTimer = 3.6;
              player.sniffCooldown = 0.95;
              audioEngine.playSniffSound();
              callbacksRef.current.onSniffUsed();

              let newlyFound = 0;
              seedsRef.current.forEach((s) => {
                if (!s.collected && Math.hypot(s.x - player.x, s.z - player.z) < 7.5) {
                  if (!s.sniffed) {
                    s.sniffed = true;
                    newlyFound += 1;
                  }
                }
              });
              if (newlyFound > 0) {
                callbacksRef.current.onSniffFeedback?.(
                  `¡Buen olfato! Descubriste ${newlyFound} ${newlyFound === 1 ? 'semilla oculta' : 'semillas ocultas'}`,
                );
              }
            }
          }

          for (const seed of seedsRef.current) {
            if (seed.collected) continue;
            const dHoriz = Math.hypot(seed.x - player.x, seed.z - player.z);
            const dVert = Math.abs(seed.y - player.y);
            if (dHoriz < 1.2 && dVert < 1.1) {
              if (!seed.sniffed) {
                if (player.sniffHintCooldown <= 0) {
                  player.sniffHintCooldown = 2.0;
                  callbacksRef.current.onSniffFeedback?.(
                    '¡Max huele algo en el pasto! Pulsa Olfatear [F] para descubrirla',
                  );
                }
                continue;
              }
              seed.collected = true;
              audioEngine.playSeedPickup(seed.kind);
              callbacksRef.current.onSeedCollected(seed);

              while (maxRig.snoutCarry.children.length > 0) {
                maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
              }
              const carried = createSeedMesh(seed.kind, 0.55);
              maxRig.snoutCarry.add(carried);
              player.snoutCarryTimer = 1.1;
              player.squashY = 1.12;
              player.squashXZ = 0.92;
            }
          }

          const distToMachine = Math.hypot(player.x - 0, player.z - 0);
          const distToNala = Math.hypot(player.x - 2.4, player.z - 1.35);
          const distToGate = Math.hypot(player.x - 0, player.z - (-15.5));

          if (distToNala < 2.9 && distToNala < distToMachine) {
            nearInteractable = 'nala';
          } else if (distToMachine < 5.8) {
            nearInteractable = 'machine';
          } else if (distToGate < 3.8 && m.unlocked && gProg < 0.9) {
            nearInteractable = 'gate';
          }
        }

        if (interactJustPressed) {
          interactJustPressed = false;
          if (nearInteractable) {
            callbacksRef.current.onInteractTarget(nearInteractable);
          }
        }
      } else {
        jumpJustPressed = false;
        sniffJustPressed = false;
        interactJustPressed = false;
      }

      if (isLevel5) {
        const ost = oakStateRef.current;
        const carryKey =
          ost.carryingKind && ost.carryingCount > 0 && ost.carryingUnits
            ? `${ost.carryingKind}:${ost.carryingUnits}:${ost.carryingCount}`
            : '';
        if (carryKey !== player.lastOakCarryKey) {
          player.lastOakCarryKey = carryKey;
          while (maxRig.snoutCarry.children.length > 0) {
            maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
          }
          if (carryKey && ost.carryingUnits) {
            const carriedBeam = createCarriedWoodBeamMesh(
              ost.carryingUnits,
              ost.carryingCount,
              ost.carryingKind === 'remainder',
            );
            maxRig.snoutCarry.add(carriedBeam);
          }
        }
      } else if (player.snoutCarryTimer > 0) {
        player.snoutCarryTimer -= dt;
        if (player.snoutCarryTimer <= 0) {
          while (maxRig.snoutCarry.children.length > 0) {
            maxRig.snoutCarry.remove(maxRig.snoutCarry.children[0]);
          }
        }
      }

      // 3D Golden Lasso Beam animation
      if (player.lassoAnimTimer > 0) {
        player.lassoAnimTimer = Math.max(0, player.lassoAnimTimer - dt);
        _lassoStart.set(player.x, player.y + 0.72, player.z);
        _lassoEnd.set(player.lassoTargetX, player.lassoTargetY, player.lassoTargetZ);
        _lassoDir.subVectors(_lassoEnd, _lassoStart);
        const len = Math.max(0.1, _lassoDir.length());
        lassoCord.visible = true;
        lassoHoop.visible = true;
        lassoCord.position.copy(_lassoStart).addScaledVector(_lassoDir, 0.5);
        lassoCord.scale.set(1, len, 1);
        lassoCord.quaternion.setFromUnitVectors(_upAxis, _lassoDir.normalize());
        lassoHoop.position.copy(_lassoEnd);
      } else {
        lassoCord.visible = false;
        lassoHoop.visible = false;
      }

      // Dialogue choreography: Max trots smoothly to stand beside Nala (L1), Hunter (L2), Luna (L3), Lula (L4), or Simba (L5)
      if (activePhase === 'dialogue') {
        if (isLevel5 && player.y >= 1.5) {
          player.vx = 0;
          player.vz = 0;
          const sx = simbaRig ? simbaRig.root.position.x : player.x + 1.2;
          const sz = simbaRig ? simbaRig.root.position.z : player.z + 1.2;
          const faceSimbaYaw = Math.atan2(sx - player.x, sz - player.z);
          let diff = faceSimbaYaw - player.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          player.yaw += diff * Math.min(1, dt * 8);
        } else {
          const spotX = isLevel5 ? -1.15 : isLevel4 ? 0.25 : isLevel3 ? -1.1 : isLevel2 ? 2.45 : 1.05;
          const spotZ = isLevel5 ? 6.8 : isLevel4 ? 11.4 : isLevel3 ? 6.8 : isLevel2 ? 5.35 : 1.85;
          const dx = spotX - player.x;
          const dz = spotZ - player.z;
          const dist = Math.hypot(dx, dz);
          player.y = 0;
          if (dist > 0.08) {
            const step = Math.min(dist, 3.6 * dt);
            player.x += (dx / dist) * step;
            player.z += (dz / dist) * step;
            player.vx = (dx / dist) * 3.6;
            player.vz = (dz / dist) * 3.6;
            const desiredYaw = Math.atan2(dx, dz);
            let diff = desiredYaw - player.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            player.yaw += diff * Math.min(1, dt * 10);
          } else {
            player.x = spotX;
            player.z = spotZ;
            player.vx = 0;
            player.vz = 0;
            const standYaw = isLevel5 ? 1.15 : isLevel4 ? 1.15 : isLevel3 ? -0.95 : isLevel2 ? 0.45 : 0.55;
            let diff = standYaw - player.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            player.yaw += diff * Math.min(1, dt * 8);
          }
        }
      }

      // Gate positioning for Level 2 (Totem), Level 3 (Bronze Door), Level 4 (Flower Arch), and Level 5 (Oak Mechanism)
      if (isLevel2 && activePhase === 'gate') {
        player.y = 0;
        player.x = THREE.MathUtils.damp(player.x, -2.35, 6, dt);
        player.z = THREE.MathUtils.damp(player.z, -8.85, 6, dt);
        player.vx = 0;
        player.vz = 0;
        player.yaw = Math.PI + 0.22;
      } else if (isLevel3 && activePhase === 'gate') {
        player.y = 0;
        player.x = THREE.MathUtils.damp(player.x, 0, 6, dt);
        player.z = THREE.MathUtils.damp(player.z, L3_BRONZE_DOOR_POS.z + 2.6, 6, dt);
        player.vx = 0;
        player.vz = 0;
        player.yaw = Math.PI;
      } else if (isLevel4 && activePhase === 'gate') {
        player.y = 0;
        player.x = THREE.MathUtils.damp(player.x, 0.45, 6, dt);
        player.z = THREE.MathUtils.damp(player.z, L4_FLOWER_ARCH_POS.z + 2.5, 6, dt);
        player.vx = 0;
        player.vz = 0;
        player.yaw = Math.PI;
      } else if (isLevel5 && activePhase === 'gate') {
        player.y = 0;
        player.x = THREE.MathUtils.damp(player.x, -0.4, 6, dt);
        player.z = THREE.MathUtils.damp(player.z, L5_MECHANISM_POS.z + 1.85, 6, dt);
        player.vx = 0;
        player.vz = 0;
        player.yaw = Math.PI;
      }

      // Victory cinematic choreography
      if (activePhase === 'cinematic') {
        player.cinematicTimer += dt;
        if (isLevel5) {
          if (player.cinematicTimer < 1.1) {
            player.x = THREE.MathUtils.damp(player.x, -0.3, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, L5_MECHANISM_POS.z + 1.75, 6, dt);
            player.y = 0;
            player.vx = 0;
            player.vz = 0;
            player.yaw = Math.PI;
          } else {
            player.x = THREE.MathUtils.damp(player.x, -0.95, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, L5_MECHANISM_POS.z + 2.1, 6, dt);
            player.vx = 0;
            player.vz = 0;
            player.yaw = THREE.MathUtils.damp(player.yaw, 0.25, 6, dt);
            const tCel = player.cinematicTimer - 1.1;
            player.y = Math.abs(Math.sin(tCel * 6.8)) * 0.36;
          }
        } else if (isLevel4) {
          if (player.cinematicTimer < 1.3) {
            player.x = THREE.MathUtils.damp(player.x, 0.55, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, L4_FLOWER_ARCH_POS.z + 2.4, 6, dt);
            player.y = 0;
            player.vx = 0;
            player.vz = 0;
            player.yaw = Math.PI;
          } else {
            player.x = THREE.MathUtils.damp(player.x, 0.85, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, L4_FLOWER_ARCH_POS.z + 2.2, 6, dt);
            player.vx = 0;
            player.vz = 0;
            player.yaw = THREE.MathUtils.damp(player.yaw, 0.25, 6, dt);
            const tCel = player.cinematicTimer - 1.3;
            player.y = Math.abs(Math.sin(tCel * 7.0)) * 0.42;
          }
        } else if (isLevel3) {
          if (player.cinematicTimer < 1.35) {
            // Phase A: Max stands in front of the Bronze Door / conduit lock while visibly placing the badge & key
            player.x = THREE.MathUtils.damp(player.x, 0, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, L3_BRONZE_DOOR_POS.z + 2.2, 6, dt);
            player.y = 0;
            player.vx = 0;
            player.vz = 0;
            player.yaw = Math.PI;
          } else if (player.cinematicTimer < 2.6) {
            // Phase B: Door swings open to the sunlit meadow; Max steps beside Luna to receive the gloves
            const tx = 0.95;
            const tz = L3_BRONZE_DOOR_POS.z + 2.4;
            const dx = tx - player.x;
            const dz = tz - player.z;
            const d = Math.hypot(dx, dz);
            player.y = 0;
            if (d > 0.12) {
              player.vx = (dx / d) * 3.4;
              player.vz = (dz / d) * 3.4;
              player.x += player.vx * dt;
              player.z += player.vz * dt;
              player.yaw = Math.atan2(dx, dz);
            } else {
              player.vx = 0;
              player.vz = 0;
              player.yaw = THREE.MathUtils.damp(player.yaw, -Math.PI * 0.45, 6, dt);
            }
          } else if (player.cinematicTimer < 4.3) {
            // Phase C: Max turns warmly toward Luna and receives the glowing Guantes de Recolección
            player.x = THREE.MathUtils.damp(player.x, 1.0, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, L3_BRONZE_DOOR_POS.z + 2.4, 6, dt);
            player.vx = 0;
            player.vz = 0;
            player.y = Math.sin((player.cinematicTimer - 2.0) * 4.5) * 0.03;
            player.yaw = THREE.MathUtils.damp(player.yaw, -Math.PI * 0.45, 7, dt);
          } else {
            // Phase D: Max & Luna celebrate joyfully together with Max's newly equipped Guantes de Recolección!
            player.x = THREE.MathUtils.damp(player.x, 1.05, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, L3_BRONZE_DOOR_POS.z + 2.4, 6, dt);
            player.vx = 0;
            player.vz = 0;
            player.yaw = THREE.MathUtils.damp(player.yaw, 0.22, 6, dt);
            const tCel = player.cinematicTimer - 4.3;
            player.y = Math.abs(Math.sin(tCel * 7.2)) * 0.45;
          }
        } else if (isLevel2) {
          if (player.cinematicTimer < 1.6) {
            // Step A: Max leans in front of the Totem while placing the gleaming 3D badge
            player.x = THREE.MathUtils.damp(player.x, -2.55, 6, dt);
            player.z = THREE.MathUtils.damp(player.z, -9.35, 6, dt);
            player.y = 0;
            player.vx = 0;
            player.vz = 0;
            player.yaw = Math.PI + 0.25;
          } else {
            // Step B: Max trots onto south bridgehead to welcome the crossing animals
            const tx = 1.6;
            const tz = 4.6;
            const dx = tx - player.x;
            const dz = tz - player.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.25) {
              const spd = 4.8;
              player.vx = (dx / d) * spd;
              player.vz = (dz / d) * spd;
              player.x += player.vx * dt;
              player.z += player.vz * dt;
              player.y = player.z > -10.2 && player.z < 3.6 && Math.abs(player.x) <= 2.1 ? 0.25 : 0;
              player.yaw = Math.atan2(dx, dz);
            } else {
              player.vx = 0;
              player.vz = 0;
              player.y = 0;
              player.yaw = Math.PI * 0.92;
            }
          }
        } else {
          player.yaw = Math.PI;
          player.x = THREE.MathUtils.damp(player.x, 0, 4, dt);
          player.z = THREE.MathUtils.damp(player.z, -21.5, 1.4, dt);
          player.vx = 0;
          player.vz = -3.4;
        }
        const doneTime = isLevel5 ? 4.8 : isLevel4 ? 4.6 : isLevel3 ? 6.4 : isLevel2 ? 5.3 : 3.4;
        if (!player.cinematicCompleted && player.cinematicTimer >= doneTime) {
          player.cinematicCompleted = true;
          callbacksRef.current.onCinematicComplete?.();
        }
      }

      // Max 3D Pose & Fluid Quadrupedal Gait + 3-Moment Jump Animation
      const speed =
        activePhase === 'playing' || activePhase === 'cinematic' || activePhase === 'dialogue'
          ? Math.hypot(player.vx, player.vz)
          : 0;
      player.gaitPhase += speed * dt * 2.5;
      player.squashY = THREE.MathUtils.damp(player.squashY, 1, 12, dt);
      player.squashXZ = THREE.MathUtils.damp(player.squashXZ, 1, 12, dt);

      maxRig.root.position.set(player.x, player.y, player.z);
      maxRig.root.rotation.y = player.yaw;
      maxRig.bodyPivot.scale.set(player.squashXZ, player.squashY, player.squashXZ);

      const stride = Math.min(1, speed / 5.5) * 0.62;
      const gSin = Math.sin(player.gaitPhase);

      if (!player.grounded) {
        // Jump Flight Pose: subtle pitch with vertical velocity + lifted forepaws & fluttering cape
        const pitch = THREE.MathUtils.clamp(-player.vy * 0.045, -0.32, 0.34);
        maxRig.bodyPivot.rotation.x = THREE.MathUtils.damp(maxRig.bodyPivot.rotation.x, pitch, 14, dt);
        maxRig.legFL.rotation.x = THREE.MathUtils.damp(maxRig.legFL.rotation.x, -0.58, 12, dt);
        maxRig.legFR.rotation.x = THREE.MathUtils.damp(maxRig.legFR.rotation.x, -0.58, 12, dt);
        maxRig.legBL.rotation.x = THREE.MathUtils.damp(maxRig.legBL.rotation.x, 0.48, 12, dt);
        maxRig.legBR.rotation.x = THREE.MathUtils.damp(maxRig.legBR.rotation.x, 0.48, 12, dt);
        maxRig.bodyPivot.position.y = 0;
      } else {
        maxRig.bodyPivot.rotation.x = THREE.MathUtils.damp(maxRig.bodyPivot.rotation.x, 0, 14, dt);
        maxRig.legFL.rotation.x = gSin * stride;
        maxRig.legBR.rotation.x = gSin * stride;
        maxRig.legFR.rotation.x = -gSin * stride;
        maxRig.legBL.rotation.x = -gSin * stride;
        const landDip = player.landingAnimTimer > 0 ? -Math.sin((player.landingAnimTimer / 0.18) * Math.PI) * 0.08 : 0;
        maxRig.bodyPivot.position.y = Math.abs(gSin) * stride * 0.08 + landDip;
      }

      maxRig.capeMesh.rotation.x =
        0.72 +
        Math.min(0.65, speed * 0.1) +
        (!player.grounded ? 0.32 : 0) +
        Math.sin(player.elapsedSim * 6) * 0.06;
      maxRig.tailGroup.rotation.y = Math.sin(player.elapsedSim * (speed > 0.5 ? 11 : 5)) * 0.45;
      maxRig.earL.rotation.z = 0.35 + Math.sin(player.gaitPhase * 2) * stride * 0.18 + (!player.grounded ? 0.12 : 0);
      maxRig.earR.rotation.z = -0.35 - Math.sin(player.gaitPhase * 2) * stride * 0.18 - (!player.grounded ? 0.12 : 0);

      // Max voice lip-sync & natural eye blink
      const maxMouth = activeSpeaker === 'max' ? speechLevel : 0;
      maxRig.jawGroup.rotation.x = maxMouth * 0.34;
      const maxBlink = blinkCycle > 2.25 && blinkCycle < 2.41 ? Math.sin(((blinkCycle - 2.25) / 0.16) * Math.PI) : blinkAmount;
      maxRig.eyelidL.scale.y = 0.05 + maxBlink * 0.95;
      maxRig.eyelidR.scale.y = 0.05 + maxBlink * 0.95;

      if (!isLevel2 && !isLevel3 && player.sniffTimer > 0) {
        const sniffOsc = Math.sin(player.elapsedSim * 18) * 0.08;
        maxRig.headGroup.rotation.x = 0.48 + sniffOsc;
        maxRig.headGroup.position.y = 0.8;
        const ringPhase = 1 - (player.sniffTimer % 0.9) / 0.9;
        maxRig.sniffRing.scale.setScalar(1 + ringPhase * 4.5);
        (maxRig.sniffRing.material as THREE.MeshBasicMaterial).opacity = (1 - ringPhase) * 0.65;
      } else {
        const speakNod = activeSpeaker === 'max' ? Math.sin(player.elapsedSim * 6.5) * 0.04 : 0;
        maxRig.headGroup.rotation.x = THREE.MathUtils.damp(maxRig.headGroup.rotation.x, speakNod, 10, dt);
        maxRig.headGroup.position.y = THREE.MathUtils.damp(maxRig.headGroup.position.y, 0.96, 10, dt);
        (maxRig.sniffRing.material as THREE.MeshBasicMaterial).opacity = 0;
      }

      if (isLevel3 && maxRig.lanternBeam) {
        const beamMat = maxRig.lanternBeam.material as THREE.MeshBasicMaterial;
        const lanternShining = player.lanternOn && activePhase === 'playing';
        const targetOp = lanternShining ? (player.lanternPulseTimer > 0 ? 0.56 : 0.36) : 0;
        beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, targetOp, 12, dt);
        maxRig.lanternBeam.visible = beamMat.opacity > 0.015;
        const beamScale = lanternShining ? (player.lanternPulseTimer > 0 ? 1.45 : 1.15) : 0.6;
        maxRig.lanternBeam.scale.set(beamScale, beamScale, lanternShining ? 1.25 : 0.6);

        if (maxRig.lanternCore) {
          const coreMat = maxRig.lanternCore.material as THREE.MeshStandardMaterial;
          coreMat.color.setHex(lanternShining ? 0x7dd3fc : 0x334155);
          coreMat.emissiveIntensity = lanternShining ? 1.85 : 0.04;
        }

        if (lanternShining && player.lanternPulseTimer > 0) {
          const ringPhase = 1 - (player.lanternPulseTimer % 0.85) / 0.85;
          maxRig.sniffRing.scale.setScalar(1 + ringPhase * 4.8);
          (maxRig.sniffRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
          (maxRig.sniffRing.material as THREE.MeshBasicMaterial).opacity = (1 - ringPhase) * 0.65;
        }
      }

      const l3GlovesEquippedGlow =
        isLevel3 && activePhase === 'cinematic' && player.cinematicTimer >= 4.3;
      if ((isLevel4 || l3GlovesEquippedGlow) && maxRig.glovePads) {
        const gloveShining = (player.sniffTimer > 0 && activePhase === 'playing') || l3GlovesEquippedGlow;
        const targetIntensity = gloveShining
          ? 1.15 + Math.sin(player.elapsedSim * 12) * 0.45
          : 0.45;
        maxRig.glovePads.forEach((pad) => {
          const mat = pad.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 10, dt);
        });
        if (gloveShining) {
          const ringPhase = l3GlovesEquippedGlow
            ? (player.elapsedSim * 1.4) % 1
            : 1 - (player.sniffTimer % 0.85) / 0.85;
          maxRig.sniffRing.scale.setScalar(1 + ringPhase * 4.5);
          (maxRig.sniffRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
          (maxRig.sniffRing.material as THREE.MeshBasicMaterial).opacity = (1 - ringPhase) * 0.65;
        }
      }

      if (isLevel5 && maxRig.magicSawGroup) {
        const swinging = player.sawSwingTimer > 0 && activePhase === 'playing';
        const swingAngle = swinging ? Math.sin(player.elapsedSim * 26) * 0.48 : 0;
        maxRig.magicSawGroup.rotation.z = THREE.MathUtils.damp(
          maxRig.magicSawGroup.rotation.z,
          -0.35 + swingAngle,
          14,
          dt,
        );
        maxRig.magicSawGroup.rotation.x = THREE.MathUtils.damp(
          maxRig.magicSawGroup.rotation.x,
          swinging ? 0.65 : 0.18,
          12,
          dt,
        );
        if (maxRig.magicSawAura) {
          const auraMat = maxRig.magicSawAura.material as THREE.MeshBasicMaterial;
          const targetOp = swinging ? 0.72 : activePhase === 'playing' ? 0.22 + Math.sin(player.elapsedSim * 3.4) * 0.12 : 0;
          auraMat.opacity = THREE.MathUtils.damp(auraMat.opacity, targetOp, 10, dt);
          maxRig.magicSawAura.scale.setScalar(swinging ? 1.55 : 1.0);
        }
      }

      maxRig.trayGroup.position.y = 1.05 + Math.sin(player.elapsedSim * 2.5) * 0.07;
      maxRig.trayGroup.rotation.y = player.elapsedSim * 0.9;
      updateTrayVisuals();

      const shadowScale = Math.max(0.45, 1 - Math.max(0, player.y) * 0.12);
      maxRig.contactShadow.scale.setScalar(shadowScale);
      (maxRig.contactShadow.material as THREE.MeshBasicMaterial).opacity = 0.7 * shadowScale;

      // Automatic Smooth Camera Choreography per Game Phase
      if (isLevel5) {
        if (activePhase === 'title') {
          const orbit = player.elapsedSim * 0.14;
          _camDesiredPos.set(Math.sin(orbit) * 4.1, 4.8, Math.cos(orbit) * 4.1);
          _camDesiredLook.set(0, 4.5, -0.4);
        } else if (activePhase === 'mission_intro') {
          // Orbit inside the open central atrium shaft (r < 4.95) so balcony decks never occlude the pan
          const panWave = 0.5 - 0.5 * Math.cos(Math.min(1, player.elapsedSim * 0.36) * Math.PI);
          const orbit = player.elapsedSim * 0.22;
          _camDesiredPos.set(Math.sin(orbit) * 3.9, 1.8 + panWave * 7.8, Math.cos(orbit) * 3.9 + 1.1);
          _camDesiredLook.set(-Math.sin(orbit) * 3.5, 2.0 + panWave * 6.8, -Math.cos(orbit) * 3.5);
        } else if (activePhase === 'dialogue') {
          if (player.y >= 8.2) {
            // Open-air Floor 4 Castores framing (looking out over terrace & Despensa pavilion)
            _camDesiredPos.set(2.9, 12.15, 3.6);
            _camDesiredLook.set(-0.1, 10.35, 7.6);
          } else if (player.y >= 1.5) {
            const st =
              OAK_STATIONS.find((s) => s.id === oakStateRef.current.activeRoundId) ?? OAK_STATIONS[1];
            const toCenterX = -st.x;
            const toCenterZ = -st.z;
            const len = Math.max(0.001, Math.hypot(toCenterX, toCenterZ));
            _camDesiredPos.set(
              st.x + (toCenterX / len) * 4.8,
              player.y + 2.05,
              st.z + (toCenterZ / len) * 4.8,
            );
            _camDesiredLook.set(st.x, player.y + 0.85, st.z);
          } else if (oakStateRef.current.allCompleted) {
            _camDesiredPos.set(1.6, 2.1, 7.2);
            _camDesiredLook.set(0, 1.45, 2.0);
          } else if (player.z < 3.0) {
            _camDesiredPos.set(player.x + 2.1, 1.95, player.z + 3.8);
            _camDesiredLook.set(player.x, 0.9, player.z);
          } else {
            _camDesiredPos.set(1.2, 2.05, 10.5);
            _camDesiredLook.set(0.2, 0.95, 6.4);
          }
        } else if (activePhase === 'machine') {
          const st =
            OAK_STATIONS.find((s) => s.id === oakStateRef.current.activeRoundId) ?? OAK_STATIONS[0];
          if (st.id === 4) {
            _camDesiredPos.set(2.4, 11.95, 4.4);
            _camDesiredLook.set(-0.4, 10.35, 7.9);
          } else {
            const toCenterX = -st.x;
            const toCenterZ = -st.z;
            const len = Math.max(0.001, Math.hypot(toCenterX, toCenterZ));
            _camDesiredPos.set(st.x + (toCenterX / len) * 4.4, st.y + 1.95, st.z + (toCenterZ / len) * 4.4);
            _camDesiredLook.set(st.x, st.y + 0.85, st.z);
          }
        } else if (activePhase === 'gate') {
          _camDesiredPos.set(0.8, 2.05, L5_MECHANISM_POS.z + 4.4);
          _camDesiredLook.set(0, 1.25, L5_MECHANISM_POS.z - 0.3);
        } else if (activePhase === 'cinematic') {
          if (player.cinematicTimer < 1.1) {
            _camDesiredPos.set(0.9, 2.05, L5_MECHANISM_POS.z + 4.4);
            _camDesiredLook.set(0, 1.25, L5_MECHANISM_POS.z);
          } else {
            const stairProg = THREE.MathUtils.clamp((player.cinematicTimer - 1.1) / 3.2, 0, 1);
            const orbit = stairProg * 1.1;
            _camDesiredPos.set(Math.sin(orbit) * 4.1, 2.4 + stairProg * 8.6, Math.cos(orbit) * 4.1);
            _camDesiredLook.set(0, 2.0 + stairProg * 8.8, -0.4);
          }
        } else if (activePhase === 'victory') {
          _camDesiredPos.set(3.4, 11.4, 4.2);
          _camDesiredLook.set(0, 7.6, -0.4);
        } else {
          // Keep camera inside current floor headroom, avoid outer ribs & central oak trunk occlusion
          const onTopFloor = player.y >= 8.2;
          const followDist = onTopFloor ? 4.2 : 4.3;
          const followHeight = onTopFloor ? 2.55 : 2.15;
          let cx = player.x + Math.sin(player.camYaw) * followDist;
          let cz = player.z + Math.cos(player.camYaw) * followDist;

          // Push camera away if inside central oak trunk cylinder (0, -0.4)
          const tdx = cx;
          const tdz = cz + 0.4;
          const tDist = Math.hypot(tdx, tdz);
          if (tDist < 2.95) {
            if (tDist > 0.001) {
              cx = (tdx / tDist) * 2.95;
              cz = -0.4 + (tdz / tDist) * 2.95;
            } else {
              cz = -0.4 + 2.95;
            }
          }

          // Floor 4 is open-air above balustrade height (y=10.45), so camera can orbit out cleanly
          const maxCamR = onTopFloor ? 12.6 : 10.35;
          const cr = Math.hypot(cx, cz);
          if (cr > maxCamR) {
            const scale = maxCamR / cr;
            cx = player.x + (cx - player.x) * scale;
            cz = player.z + (cz - player.z) * scale;
            const cr2 = Math.hypot(cx, cz);
            if (cr2 > maxCamR) {
              cx = (cx / cr2) * maxCamR;
              cz = (cz / cr2) * maxCamR;
            }
          }

          // Check if central trunk occludes line-of-sight between camera and Max; slide laterally if needed
          const rayDx = player.x - cx;
          const rayDz = player.z - cz;
          const rayLenSq = rayDx * rayDx + rayDz * rayDz;
          if (rayLenSq > 0.2 && Math.max(0, player.y) < 12.2) {
            const proj = THREE.MathUtils.clamp(((0 - cx) * rayDx + (-0.4 - cz) * rayDz) / rayLenSq, 0, 1);
            const closestX = cx + rayDx * proj;
            const closestZ = cz + rayDz * proj;
            const trunkClearance = Math.hypot(closestX, closestZ + 0.4);
            if (trunkClearance < 2.35 && proj > 0.08 && proj < 0.92) {
              const rayLen = Math.sqrt(rayLenSq);
              const perpX = -rayDz / rayLen;
              const perpZ = rayDx / rayLen;
              const sideSign = closestX * perpX + (closestZ + 0.4) * perpZ >= 0 ? 1 : -1;
              cx += perpX * sideSign * (2.45 - trunkClearance);
              cz += perpZ * sideSign * (2.45 - trunkClearance);
            }
          }

          _camDesiredPos.set(cx, Math.max(0, player.y) + followHeight, cz);
          _camDesiredLook.set(
            player.x - Math.sin(player.camYaw) * 1.4,
            Math.max(0, player.y) + (onTopFloor ? 0.75 : 0.95),
            player.z - Math.cos(player.camYaw) * 1.4,
          );
        }
      } else if (isLevel4) {
        if (activePhase === 'title') {
          const orbit = player.elapsedSim * 0.14;
          _camDesiredPos.set(Math.sin(orbit) * 7.5, 5.2, Math.cos(orbit) * 3.5 + 13.5);
          _camDesiredLook.set(0, 1.5, -2.5);
        } else if (activePhase === 'dialogue') {
          _camDesiredPos.set(2.4, 2.35, 15.8);
          _camDesiredLook.set(0.9, 0.95, 11.0);
        } else if (activePhase === 'machine') {
          const st =
            MEADOW_STATIONS.find((s) => s.id === meadowStateRef.current.activeStationId) ??
            MEADOW_STATIONS[0];
          _camDesiredPos.set(st.x, st.y + 2.7, st.z + 5.2);
          _camDesiredLook.set(st.x, st.y + 0.8, st.z);
        } else if (activePhase === 'gate') {
          _camDesiredPos.set(0.6, 2.6, L4_FLOWER_ARCH_POS.z + 6.4);
          _camDesiredLook.set(0, 2.2, L4_FLOWER_ARCH_POS.z);
        } else if (activePhase === 'cinematic' || activePhase === 'victory') {
          _camDesiredPos.set(0.4, 2.8, L4_FLOWER_ARCH_POS.z + 6.8);
          _camDesiredLook.set(0, 1.8, L4_FLOWER_ARCH_POS.z - 5.0);
        } else {
          const followDist = 6.9;
          const followHeight = 3.85;
          const cx = player.x + Math.sin(player.camYaw) * followDist;
          const cz = player.z + Math.cos(player.camYaw) * followDist;
          _camDesiredPos.set(
            THREE.MathUtils.clamp(cx, -17.2, 17.2),
            Math.max(0, player.y) + followHeight,
            THREE.MathUtils.clamp(cz, -16.5, 18.8),
          );
          _camDesiredLook.set(
            player.x - Math.sin(player.camYaw) * 1.4,
            Math.max(0, player.y) + 1.1,
            player.z - Math.cos(player.camYaw) * 1.4,
          );
        }
      } else if (isLevel3) {
        if (activePhase === 'title') {
          const orbit = player.elapsedSim * 0.14;
          _camDesiredPos.set(Math.sin(orbit) * 4.8, 3.6, Math.cos(orbit) * 2.2 + 12.6);
          _camDesiredLook.set(0, 1.5, -3.5);
        } else if (activePhase === 'dialogue') {
          _camDesiredPos.set(1.6, 2.55, 13.4);
          _camDesiredLook.set(-1.35, 1.1, 7.6);
        } else if (activePhase === 'machine') {
          const stId = extractionTankRef.current.activeStation;
          const st = CAVE_STATIONS.find((s) => s.id === stId) ?? CAVE_STATIONS[0];
          _camDesiredPos.set(st.x, st.y + 2.4, st.z + 4.4);
          _camDesiredLook.set(st.x, st.y + 1.4, st.z);
        } else if (activePhase === 'gate') {
          _camDesiredPos.set(1.35, 2.5, L3_BRONZE_DOOR_POS.z + 6.2);
          _camDesiredLook.set(0, 2.0, L3_BRONZE_DOOR_POS.z);
        } else if (activePhase === 'cinematic' || activePhase === 'victory') {
          if (player.cinematicTimer < 1.35 && activePhase === 'cinematic') {
            _camDesiredPos.set(2.15, 2.35, L3_BRONZE_DOOR_POS.z + 5.2);
            _camDesiredLook.set(0, 2.05, L3_BRONZE_DOOR_POS.z);
          } else {
            _camDesiredPos.set(0.0, 2.55, L3_BRONZE_DOOR_POS.z + 6.0);
            _camDesiredLook.set(0, 1.35, L3_BRONZE_DOOR_POS.z - 2.0);
          }
        } else {
          const tankState = extractionTankRef.current;
          const supportNow = getCaveFloorY(player.x, player.z, player.y, player.elapsedSim, player.prevElapsedSim);
          const smartCam = computeSmartCaveCamera({
            playerX: player.x,
            playerY: player.y,
            playerZ: player.z,
            playerVx: player.vx,
            playerVz: player.vz,
            playerYaw: player.yaw,
            camYaw: player.camYaw,
            grounded: player.grounded,
            onRamp: supportNow.onRamp,
            doorOpen: gProg > 0.55,
            stage1Done: tankState.stage1Done,
            stage2Done: tankState.stage2Done,
          });
          _camDesiredPos.set(smartCam.posX, smartCam.posY, smartCam.posZ);
          _camDesiredLook.set(smartCam.lookX, smartCam.lookY, smartCam.lookZ);
        }
      } else if (isLevel2) {
        if (activePhase === 'title') {
          const orbit = player.elapsedSim * 0.14;
          _camDesiredPos.set(Math.sin(orbit) * 6.5 + 3.5, 4.4, Math.cos(orbit) * 3.5 + 9.2);
          _camDesiredLook.set(0.2, 1.1, -3.5);
        } else if (activePhase === 'dialogue') {
          _camDesiredPos.set(3.1, 2.35, 10.75);
          _camDesiredLook.set(1.4, 0.85, -1.5);
        } else if (activePhase === 'machine') {
          _camDesiredPos.set(0, 2.7, 9.6);
          _camDesiredLook.set(0, 1.65, 4.7);
        } else if (activePhase === 'gate') {
          _camDesiredPos.set(0.4, 2.5, -4.3);
          _camDesiredLook.set(-0.9, 1.45, -10.8);
        } else if (activePhase === 'cinematic') {
          if (player.cinematicTimer < 1.15) {
            _camDesiredPos.set(-0.35, 2.25, -5.2);
            _camDesiredLook.set(-2.55, 1.65, -10.5);
          } else {
            _camDesiredPos.set(7.4, 4.6, 3.8);
            _camDesiredLook.set(0.2, 0.9, -3.8);
          }
        } else if (activePhase === 'victory' || activePhase === 'farewell_video') {
          _camDesiredPos.set(6.8, 4.2, 9.5);
          _camDesiredLook.set(2.2, 1.0, 2.0);
        } else {
          const followDist = 6.5;
          const followHeight = 3.6;
          const cx = player.x + Math.sin(player.camYaw) * followDist;
          const cz = player.z + Math.cos(player.camYaw) * followDist;
          _camDesiredPos.set(
            THREE.MathUtils.clamp(cx, -13.4, 13.4),
            Math.max(0, player.y) + followHeight,
            THREE.MathUtils.clamp(cz, -15.5, 14.5),
          );
          _camDesiredLook.set(player.x, Math.max(0, player.y) + 1.0, player.z - 1.4);
        }
      } else {
        if (
          activePhase === 'title' ||
          activePhase === 'intro_video' ||
          activePhase === 'mission_intro'
        ) {
          const orbit = player.elapsedSim * 0.16;
          _camDesiredPos.set(Math.sin(orbit) * 9.5 + 1.5, 4.3, Math.cos(orbit) * 9.5 + 4.5);
          _camDesiredLook.set(0, 1.35, 2.2);
        } else if (activePhase === 'dialogue') {
          _camDesiredPos.set(1.75, 1.65, 5.25);
          _camDesiredLook.set(1.72, 0.88, 1.55);
        } else if (activePhase === 'machine') {
          _camDesiredPos.set(0, 2.5, 5.1);
          _camDesiredLook.set(0, 1.9, 0);
        } else if (activePhase === 'gate') {
          _camDesiredPos.set(0, 3.0, -10.5);
          _camDesiredLook.set(0, 2.7, -17.0);
        } else if (activePhase === 'cinematic' || activePhase === 'victory' || activePhase === 'farewell_video') {
          _camDesiredPos.set(3.2, 3.6, -12.5);
          _camDesiredLook.set(0, 1.8, -22.0);
        } else {
          const followDist = 6.2;
          const followHeight = 3.25;
          const cx = player.x + Math.sin(player.camYaw) * followDist;
          const cz = player.z + Math.cos(player.camYaw) * followDist;
          _camDesiredPos.set(
            THREE.MathUtils.clamp(cx, -13.4, 13.4),
            player.y + followHeight,
            THREE.MathUtils.clamp(cz, -15.5, 14.2),
          );
          _camDesiredLook.set(player.x, player.y + 1.05, player.z - 1.2);
        }
      }

      const dampLambda = activePhase === 'playing' ? 6.5 : 4.0;
      const dampAlpha = 1 - Math.exp(-dampLambda * dt);
      _camCurrentPos.lerp(_camDesiredPos, dampAlpha);
      _camCurrentLook.lerp(_camDesiredLook, dampAlpha);
      camera.position.copy(_camCurrentPos);
      camera.lookAt(_camCurrentLook);

      renderer.render(scene, camera);

      // Throttled HUD snapshot update (<= 10Hz)
      hudTimer += dt;
      if (hudTimer >= 0.1) {
        hudTimer = 0;
        const sniffMarkers: SniffMarker[] = [];

        if (isLevel5) {
          const ost = oakStateRef.current;
          const elevs = oakElevatorsRef.current;
          const doneCount = ([1, 2, 3, 4] as const).filter((id) => ost.rounds[id].completed).length;
          callbacksRef.current.onHudUpdate({
            level: 5,
            collectedUnits: doneCount,
            collectedTens: 0,
            collectedHundreds: 0,
            collectedTotal: doneCount,
            seedsFoundCount: doneCount,
            seedsTotalCount: 4,
            sniffCooldown: 0,
            sniffActive: false,
            nearInteractable,
            sniffMarkers,
            playerX: player.x,
            playerY: player.y,
            playerZ: player.z,
            playerYaw: player.yaw,
            remainingSeeds: [],
            oakFloor: getOakFloorFromY(player.y),
            oakRoundsDone: [
              ost.rounds[1].completed,
              ost.rounds[2].completed,
              ost.rounds[3].completed,
              ost.rounds[4].completed,
            ],
            oakActiveRound: ost.activeRoundId,
            oakAllCompleted: ost.allCompleted,
            oakSawIndicator: ost.sawIndicator,
            oakStaircaseGrown: ost.staircaseGrown || player.oakStairGrowth >= 0.99,
            oakCarryingUnits: ost.carryingUnits,
            oakCarryingCount: ost.carryingCount,
            oakCarryingKind: ost.carryingKind,
            oakRoundInstalled: [
              ost.rounds[1].installedSlots.filter((s) => s !== null).length,
              ost.rounds[2].installedSlots.filter((s) => s !== null).length,
              ost.rounds[3].installedSlots.filter((s) => s !== null).length,
              ost.rounds[4].installedSlots.filter((s) => s !== null).length,
            ],
            oakRoundRequired: [
              OAK_STATIONS[0].requiredPieces,
              OAK_STATIONS[1].requiredPieces,
              OAK_STATIONS[2].requiredPieces,
              OAK_STATIONS[3].requiredPieces,
            ],
            oakRoundPhases: [
              ost.rounds[1].phase,
              ost.rounds[2].phase,
              ost.rounds[3].phase,
              ost.rounds[4].phase,
            ],
            oakPantryStoredUnits: ost.rounds[4].pantryStoredUnits,
            oakPantryDoorOpen: ost.rounds[4].pantryDoorOpen,
            simbaX: simbaRig ? simbaRig.root.position.x : L5_SIMBA_INITIAL_POS.x,
            simbaY: simbaRig ? simbaRig.root.position.y : L5_SIMBA_INITIAL_POS.y,
            simbaZ: simbaRig ? simbaRig.root.position.z : L5_SIMBA_INITIAL_POS.z,
            oakElevatorsUnlocked: [
              elevs.elev12.unlocked,
              elevs.elev23.unlocked,
              elevs.elev34.unlocked,
            ],
          });
        } else if (isLevel4) {
          const mSummary = computeMeadowFoodSummary(meadowFoodsRef.current);
          const mState = meadowStateRef.current;
          if (player.sniffTimer > 0 && activePhase === 'playing') {
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            const nearestFoods = meadowFoodsRef.current
              .filter((f) => !f.collected)
              .map((f) => ({ food: f, dist: Math.hypot(f.x - player.x, f.z - player.z) }))
              .filter((item) => item.dist <= 13.0)
              .sort((a, b) => a.dist - b.dist)
              .slice(0, 4);

            for (const item of nearestFoods) {
              _projVec.set(item.food.x, item.food.y + 0.95, item.food.z).project(camera);
              if (_projVec.z >= -1 && _projVec.z <= 1) {
                let sx = (_projVec.x * 0.5 + 0.5) * w;
                let sy = (-_projVec.y * 0.5 + 0.5) * h;
                if (sx > 16 && sx < w - 16 && sy > 24 && sy < h - 24) {
                  sx = THREE.MathUtils.clamp(sx, 58, Math.max(58, w - 58));
                  sy = THREE.MathUtils.clamp(sy, 115, Math.max(115, h - 85));
                  if (sy < 165 && sx < 260) sy = 168;
                  if (w >= 640 && sy < 305 && sx > w - 210) sx = Math.max(58, w - 215);
                  sniffMarkers.push({
                    id: item.food.id,
                    kind: item.food.kind,
                    value: item.food.value,
                    screenX: Math.round(sx),
                    screenY: Math.round(sy),
                    distance: Math.round(item.dist),
                    visible: true,
                  });
                }
              }
            }
          }

          callbacksRef.current.onHudUpdate({
            level: 4,
            collectedUnits: mSummary.carrots,
            collectedTens: mSummary.apples,
            collectedHundreds: mSummary.berries,
            collectedTotal: mSummary.totalCollected,
            seedsFoundCount: mSummary.foundCount,
            seedsTotalCount: mSummary.totalCount,
            sniffCooldown: player.sniffCooldown,
            sniffActive: player.sniffTimer > 0,
            nearInteractable,
            sniffMarkers,
            playerX: player.x,
            playerY: player.y,
            playerZ: player.z,
            playerYaw: player.yaw,
            meadowCarrots: mSummary.carrots,
            meadowApples: mSummary.apples,
            meadowBerries: mSummary.berries,
            meadowSeeds: mSummary.seeds,
            meadowStationsDone: [
              mState.stations[1].completed,
              mState.stations[2].completed,
              mState.stations[3].completed,
              mState.stations[4].completed,
            ],
            meadowAllCompleted: mState.allCompleted,
            meadowExploredPath: [...player.meadowTrail],
            lulaX: lulaRig ? lulaRig.root.position.x : L4_LULA_INITIAL_POS.x,
            lulaZ: lulaRig ? lulaRig.root.position.z : L4_LULA_INITIAL_POS.z,
            remainingSeeds: meadowFoodsRef.current
              .filter((f) => !f.collected)
              .map((f) => ({
                id: f.id,
                kind: f.kind,
                x: f.x,
                z: f.z,
                zoneLabel: f.zoneLabel,
                sniffed: true,
              })),
          });
        } else if (isLevel3) {
          const lvSummary = computeLeversSummary(caveLeversRef.current);
          const tank = extractionTankRef.current;
          const obj = getActiveCaveObjective(tank);
          if (player.lanternOn && activePhase === 'playing') {
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            const uncollected = caveLeversRef.current
              .filter((l) => !l.collected)
              .map((l) => ({ lever: l, dist: Math.hypot(l.x - player.x, l.z - player.z) }))
              .sort((a, b) => a.dist - b.dist)
              .slice(0, 4);

            for (const item of uncollected) {
              _projVec.set(item.lever.x, item.lever.y + 1.4, item.lever.z).project(camera);
              if (_projVec.z >= -1 && _projVec.z <= 1) {
                let sx = (_projVec.x * 0.5 + 0.5) * w;
                let sy = (-_projVec.y * 0.5 + 0.5) * h;
                if (sx > 16 && sx < w - 16 && sy > 24 && sy < h - 24) {
                  sx = THREE.MathUtils.clamp(sx, 58, Math.max(58, w - 58));
                  sy = THREE.MathUtils.clamp(sy, 115, Math.max(115, h - 85));
                  if (sy < 165 && sx < 260) sy = 168;
                  if (w >= 640 && sy < 305 && sx > w - 210) sx = Math.max(58, w - 215);
                  sniffMarkers.push({
                    id: item.lever.id,
                    kind: item.lever.kind,
                    value: item.lever.value,
                    screenX: Math.round(sx),
                    screenY: Math.round(sy),
                    distance: Math.round(item.dist),
                    visible: true,
                  });
                }
              }
            }
          }

          callbacksRef.current.onHudUpdate({
            level: 3,
            collectedUnits: lvSummary.units,
            collectedTens: lvSummary.tens,
            collectedHundreds: lvSummary.hundreds,
            collectedTotal: lvSummary.collectedTotal,
            seedsFoundCount: lvSummary.collectedCount,
            seedsTotalCount: lvSummary.totalCount,
            sniffCooldown: player.sniffCooldown,
            sniffActive: player.lanternOn,
            nearInteractable,
            sniffMarkers,
            playerX: player.x,
            playerY: player.y,
            playerZ: player.z,
            playerYaw: player.yaw,
            caveStage: obj.stage,
            caveReadyToSolve: tank.readyToSolve || lvSummary.readyToSolve,
            recoveredLights: tank.recoveredLightsTotal,
            caveStage1Done: tank.stage1Done,
            caveStage2Done: tank.stage2Done,
            caveStage3Done: tank.stage3Done,
            caveSecretsFound: caveSecretsRef.current.filter((s) => s.discovered).length,
            caveSecretsTotal: caveSecretsRef.current.length,
            caveExploredPath: [...player.caveTrail],
            lunaX: lunaRig ? lunaRig.root.position.x : L3_LUNA_INITIAL_POS.x,
            lunaZ: lunaRig ? lunaRig.root.position.z : L3_LUNA_INITIAL_POS.z,
            remainingSeeds: caveLeversRef.current
              .filter((l) => !l.collected)
              .map((l) => ({
                id: l.id,
                kind: l.kind,
                x: l.x,
                z: l.z,
                zoneLabel: l.zoneLabel,
                sniffed: true,
              })),
          });
        } else if (isLevel2) {
          const summary = computeRiverLogsSummary(riverLogsRef.current);
          if (player.sniffTimer > 0 && activePhase === 'playing') {
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            const nearestLogs = riverLogsRef.current
              .filter((l) => !l.collected)
              .map((l) => ({ log: l, dist: Math.hypot(l.x - player.x, l.z - player.z) }))
              .sort((a, b) => a.dist - b.dist)
              .slice(0, 4);

            for (const item of nearestLogs) {
              _projVec.set(item.log.x, item.log.y + 0.9, item.log.z).project(camera);
              if (_projVec.z >= -1 && _projVec.z <= 1) {
                let sx = (_projVec.x * 0.5 + 0.5) * w;
                let sy = (-_projVec.y * 0.5 + 0.5) * h;
                if (sx > 16 && sx < w - 16 && sy > 24 && sy < h - 24) {
                  sx = THREE.MathUtils.clamp(sx, 52, Math.max(52, w - 52));
                  sy = THREE.MathUtils.clamp(sy, 115, Math.max(115, h - 85));
                  sniffMarkers.push({
                    id: item.log.id,
                    kind: item.log.kind,
                    value: item.log.value,
                    screenX: Math.round(sx),
                    screenY: Math.round(sy),
                    distance: Math.round(item.dist),
                    visible: true,
                  });
                }
              }
            }
          }

          callbacksRef.current.onHudUpdate({
            level: 2,
            collectedUnits: summary.units,
            collectedTens: 0,
            collectedHundreds: summary.hundreds,
            collectedTotal: summary.total,
            seedsFoundCount: summary.foundCount,
            seedsTotalCount: summary.totalCount,
            sniffCooldown: player.sniffCooldown,
            sniffActive: player.sniffTimer > 0,
            nearInteractable,
            sniffMarkers,
            playerX: player.x,
            playerZ: player.z,
            playerYaw: player.yaw,
            remainingSeeds: riverLogsRef.current
              .filter((l) => !l.collected)
              .map((l) => ({
                id: l.id,
                kind: l.kind,
                x: l.x,
                z: l.z,
                zoneLabel: l.zoneLabel,
                sniffed: true,
              })),
          });
        } else {
          const summary = computeSeedsSummary(seedsRef.current);
          if (player.sniffTimer > 0 && activePhase === 'playing') {
            const w = container.clientWidth || window.innerWidth;
            const h = container.clientHeight || window.innerHeight;
            const uncollected = seedsRef.current
              .filter((s) => !s.collected)
              .map((s) => ({ seed: s, dist: Math.hypot(s.x - player.x, s.z - player.z) }))
              .sort((a, b) => a.dist - b.dist)
              .slice(0, 4);

            for (const item of uncollected) {
              _projVec.set(item.seed.x, item.seed.y + 0.85, item.seed.z).project(camera);
              if (_projVec.z >= -1 && _projVec.z <= 1) {
                let sx = (_projVec.x * 0.5 + 0.5) * w;
                let sy = (-_projVec.y * 0.5 + 0.5) * h;
                if (sx > 16 && sx < w - 16 && sy > 24 && sy < h - 24) {
                  sx = THREE.MathUtils.clamp(sx, 52, Math.max(52, w - 52));
                  sy = THREE.MathUtils.clamp(sy, 115, Math.max(115, h - 85));
                  sniffMarkers.push({
                    id: item.seed.id,
                    kind: item.seed.kind,
                    value: item.seed.value,
                    screenX: Math.round(sx),
                    screenY: Math.round(sy),
                    distance: Math.round(item.dist),
                    visible: true,
                  });
                }
              }
            }
          }

          callbacksRef.current.onHudUpdate({
            level: 1,
            collectedUnits: summary.units,
            collectedTens: summary.tens,
            collectedHundreds: summary.hundreds,
            collectedTotal: summary.total,
            seedsFoundCount: summary.foundCount,
            seedsTotalCount: summary.totalCount,
            sniffCooldown: player.sniffCooldown,
            sniffActive: player.sniffTimer > 0,
            nearInteractable,
            sniffMarkers,
            playerX: player.x,
            playerZ: player.z,
            playerYaw: player.yaw,
            remainingSeeds: seedsRef.current
              .filter((s) => !s.collected)
              .map((s) => ({
                id: s.id,
                kind: s.kind,
                x: s.x,
                z: s.z,
                zoneLabel: s.zoneLabel,
                sniffed: s.sniffed,
              })),
          });
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      audioEngine.stopCaveAmbience();
      audioEngine.stopMeadowAmbience();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    level,
    bridgeRef,
    caveLeversRef,
    caveSecretsRef,
    extractionTankRef,
    machineRef,
    meadowFoodsRef,
    meadowStateRef,
    oakElevatorsRef,
    oakStateRef,
    riverLogsRef,
    riverScaleRef,
    seedsRef,
    virtualInputRef,
  ]);

  return (
    <div className="fixed inset-0 w-full h-full">
      <div
        ref={mountRef}
        data-testid="game-canvas-mount"
        className="w-full h-full"
      />
      {contextLost && (
        <div className="fixed inset-0 flex items-center justify-center bg-[#161a12] text-[#faf4e6] z-50">
          <p className="text-base font-medium">Restaurando la vista 3D del bosque…</p>
        </div>
      )}
    </div>
  );
}
