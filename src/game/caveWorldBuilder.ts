import * as THREE from 'three';
import {
  CAVE_CHASMS,
  CAVE_LABYRINTH_WALLS,
  CAVE_MOVING_PLATFORMS,
  CAVE_PLATFORMS,
  CAVE_RAMPS,
  CAVE_SECRETS_INITIAL,
  CAVE_STAGE_BARRIERS,
  CAVE_STALACTITES,
  CAVE_STATIONS,
  getCaveMovingPlatformPosition,
  L3_BRONZE_DOOR_POS,
  L3_CENTRAL_TANK_POS,
} from './level3Rules';
import type { GameTextureSet } from './textures';
import type {
  CaveLeverItem,
  CaveSecretAlcove,
  CaveStationId,
  ExtractionTankState,
} from './types';

export interface CaveLeverVisual {
  group: THREE.Group;
  crystalPivot: THREE.Group;
  crystalOrb: THREE.Mesh;
  orbMeshes: THREE.Mesh[];
  crystalHalo: THREE.Mesh;
  beaconRing: THREE.Mesh;
  fogCloud: THREE.Group;
}

export interface CaveWorldHandles {
  leverMeshes: Map<string, CaveLeverVisual>;
  movingPlatformMeshes: Map<string, THREE.Group>;
  stationRings: Map<CaveStationId, THREE.Mesh>;
  stationCrystals: Map<CaveStationId, THREE.Mesh>;
  secretGroups: Map<string, THREE.Group>;
  barrierMeshes: Map<string, THREE.Group>;
  lanternLight: THREE.PointLight;
  tankLight: THREE.PointLight;
  tankCrystalCluster: THREE.Group;
  tankKeyMesh: THREE.Group;
  tankGearL: THREE.Mesh;
  tankGearR: THREE.Mesh;
  frostVeilGroup: THREE.Group;
  doorLeftPivot: THREE.Group;
  doorRightPivot: THREE.Group;
  doorKeySocket: THREE.Mesh;
  placedBadgeGroup: THREE.Group;
  gloveGiftGroup: THREE.Group;
  moteInstanced: THREE.InstancedMesh;
  moteData: Float32Array;
  dropletInstanced: THREE.InstancedMesh;
  dropletData: Float32Array;
  updateLanternFollow: (
    px: number,
    py: number,
    pz: number,
    yaw: number,
    lanternOn: boolean,
    pulseBoost: number,
    elapsed: number,
  ) => void;
  updateWorldState: (
    levers: readonly CaveLeverItem[],
    secrets: readonly CaveSecretAlcove[],
    tank: ExtractionTankState,
    doorOpenProgress: number,
    lanternOn: boolean,
    elapsed: number,
    dt: number,
  ) => void;
  updateBadgePlacement: (active: boolean, progress: number, elapsed: number) => void;
  updateGloveHandover: (
    active: boolean,
    progress: number,
    startPos: { x: number; y: number; z: number },
    targetPos: { x: number; y: number; z: number },
    elapsed: number,
  ) => void;
}

function buildSlopedRampMesh(
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  axis: 'x' | 'z',
  axisStart: number,
  axisEnd: number,
  yStart: number,
  yEnd: number,
  material: THREE.Material,
  trimMat: THREE.Material,
  isSoftwareGl: boolean,
): THREE.Group {
  const grp = new THREE.Group();
  const w = maxX - minX;
  const d = maxZ - minZ;
  const dx = axis === 'x' ? axisEnd - axisStart : 0;
  const dz = axis === 'z' ? axisEnd - axisStart : 0;
  const run = Math.max(0.1, Math.hypot(dx, dz));
  const rise = yEnd - yStart;
  const slopeLen = Math.hypot(run, rise);
  const pitch = Math.atan2(rise, run);
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const cy = (yStart + yEnd) / 2;

  const deck = new THREE.Mesh(
    axis === 'x'
      ? new THREE.BoxGeometry(slopeLen, 0.24, d)
      : new THREE.BoxGeometry(w, 0.24, slopeLen),
    material,
  );
  deck.position.set(cx, cy - 0.12, cz);

  if (axis === 'x') {
    const dir = axisEnd > axisStart ? 1 : -1;
    deck.rotation.z = dir * pitch;
  } else {
    const dir = axisEnd > axisStart ? 1 : -1;
    deck.rotation.x = -dir * pitch;
  }
  deck.castShadow = !isSoftwareGl;
  deck.receiveShadow = true;
  grp.add(deck);

  // Glowing crystal guide trim along both edges of the ramp
  [-1, 1].forEach((side) => {
    const rail = new THREE.Mesh(
      axis === 'x'
        ? new THREE.BoxGeometry(slopeLen, 0.08, 0.12)
        : new THREE.BoxGeometry(0.12, 0.08, slopeLen),
      trimMat,
    );
    if (axis === 'x') {
      rail.position.set(cx, cy + 0.02, cz + side * (d / 2 - 0.06));
      rail.rotation.z = deck.rotation.z;
    } else {
      rail.position.set(cx + side * (w / 2 - 0.06), cy + 0.02, cz);
      rail.rotation.x = deck.rotation.x;
    }
    grp.add(rail);
  });

  // Solid underside wedge support columns so ramps look anchored into cavern stone
  const support = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.88, Math.max(0.2, Math.max(yStart, yEnd) - 0.05), d * 0.88),
    material,
  );
  const highX = axis === 'x' ? axisStart * 0.28 + axisEnd * 0.72 : cx;
  const highZ = axis === 'z' ? axisStart * 0.28 + axisEnd * 0.72 : cz;
  support.position.set(highX, Math.max(0.1, Math.max(yStart, yEnd) * 0.38), highZ);
  support.scale.set(axis === 'x' ? 0.55 : 1, 1, axis === 'z' ? 0.55 : 1);
  grp.add(support);

  return grp;
}

export function buildCaveWorld(
  scene: THREE.Scene,
  textures: GameTextureSet,
  levers: readonly CaveLeverItem[],
  isSoftwareGl: boolean,
): CaveWorldHandles {
  const darkCaveSky = new THREE.Color(0x040710);
  const litCaveSky = new THREE.Color(0x10203b);
  const brightMeadowSky = new THREE.Color(0x6ab4eb);
  scene.background = darkCaveSky.clone();
  const sceneFog = new THREE.FogExp2(0x060a18, 0.048);
  scene.fog = sceneFog;

  // Keep dynamic PointLights <= 6 for fast WebGL performance (emissive meshes handle stage lamps)
  const hemiLight = new THREE.HemisphereLight(0x5276a8, 0x0b101b, 0.16);
  hemiLight.position.set(0, 18, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0x9bc4e8, 0.14);
  dirLight.position.set(8, 18, 10);
  dirLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 60;
    const d = 22;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
  }
  scene.add(dirLight);

  // 1. Max's Crystal Lantern PointLight (starts completely OFF until [F] pressed!)
  const lanternLight = new THREE.PointLight(0x7dd3fc, 0, 0.1, 1.3);
  lanternLight.position.set(0, 1.5, 11.4);
  scene.add(lanternLight);

  // 2. Central Tank Light
  const tankLight = new THREE.PointLight(0x38bdf8, 0.45, 13, 1.4);
  tankLight.position.set(L3_CENTRAL_TANK_POS.x, 3.2, L3_CENTRAL_TANK_POS.z);
  scene.add(tankLight);

  // 3. Door Socket / Meadow Lights
  const doorSocketLight = new THREE.PointLight(0xfbbf24, 0, 12, 1.35);
  doorSocketLight.position.set(0, 2.5, L3_BRONZE_DOOR_POS.z + 1.2);
  scene.add(doorSocketLight);

  const meadowLight = new THREE.PointLight(0xfde68a, 0.12, 26, 1.1);
  meadowLight.position.set(0, 5.5, -26.5);
  scene.add(meadowLight);

  // 4. Cavern Floor & Chasms
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.cavernStone,
    roughness: 0.72,
    metalness: 0.14,
  });
  const caveFloor = new THREE.Mesh(new THREE.PlaneGeometry(36, 38), floorMat);
  caveFloor.rotation.x = -Math.PI / 2;
  caveFloor.position.set(0, 0, -4);
  caveFloor.receiveShadow = true;
  scene.add(caveFloor);

  // Glowing Abyss Chasm Floors
  const chasmMat = new THREE.MeshBasicMaterial({
    color: 0x091a30,
    transparent: true,
    opacity: 0.96,
  });
  const chasmRimMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.32,
  });
  for (const ch of CAVE_CHASMS) {
    const w = ch.maxX - ch.minX;
    const d = ch.maxZ - ch.minZ;
    const cx = (ch.minX + ch.maxX) / 2;
    const cz = (ch.minZ + ch.maxZ) / 2;
    const abyss = new THREE.Mesh(new THREE.PlaneGeometry(w, d), chasmMat);
    abyss.rotation.x = -Math.PI / 2;
    abyss.position.set(cx, 0.015, cz);
    scene.add(abyss);

    const mistGlow = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.94, d * 0.94), chasmRimMat);
    mistGlow.rotation.x = -Math.PI / 2;
    mistGlow.position.set(cx, 0.025, cz);
    scene.add(mistGlow);
  }

  // Sunlit Meadow Beyond the Bronze Door
  const meadowMat = new THREE.MeshStandardMaterial({
    map: textures.forestGrass,
    roughness: 0.85,
  });
  const outerMeadow = new THREE.Mesh(new THREE.PlaneGeometry(76, 46), meadowMat);
  outerMeadow.rotation.x = -Math.PI / 2;
  outerMeadow.position.set(0, -0.02, -43);
  scene.add(outerMeadow);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.72 });
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(4.8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  sunDisc.position.set(0, 8.6, -40);
  scene.add(sunDisc);

  [
    [-6.0, -28],
    [6.2, -29],
    [-3.4, -33],
    [4.0, -34],
  ].forEach(([tx, tz]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.8, 8), trunkMat);
    trunk.position.set(tx, 1.4, tz);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.75, 10, 8), leafMat);
    crown.position.set(tx, 3.4, tz);
    scene.add(trunk, crown);
  });

  // Materials
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x263347,
    roughness: 0.86,
    metalness: 0.1,
  });
  const frostRockMat = new THREE.MeshStandardMaterial({
    map: textures.cavernStone,
    color: 0x455a7a,
    roughness: 0.78,
    metalness: 0.14,
  });
  const iceMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.1,
    roughness: 0.2,
    metalness: 0.18,
    transparent: true,
    opacity: 0.86,
  });
  const turquoiseMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x0d9488,
    emissiveIntensity: 0.28,
    roughness: 0.22,
  });
  const violetMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x6d28d9,
    emissiveIntensity: 0.26,
    roughness: 0.25,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.35,
    metalness: 0.72,
  });
  const innerGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.5,
    roughness: 0.22,
  });

  // 5. Cavern Perimeter Walls & Vaulted Ceiling
  for (let i = 0; i < 20; i++) {
    const z = -20.0 + i * 1.78;
    [-16.8, 16.8].forEach((sideX, idx) => {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(2.2 + ((i + idx) % 3) * 0.45, 0),
        rockMat,
      );
      rock.scale.set(1.1, 3.0, 1.35);
      rock.position.set(sideX + (idx === 0 ? -0.4 : 0.4), 2.7, z);
      rock.rotation.y = i * 0.6;
      scene.add(rock);
    });
  }
  for (let i = -4; i <= 4; i++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 0), rockMat);
    rock.scale.set(1.45, 2.7, 1.15);
    rock.position.set(i * 4.0, 2.4, 15.2);
    scene.add(rock);
  }
  [-12.8, -8.5, -4.4, 4.4, 8.5, 12.8].forEach((nx) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), rockMat);
    rock.scale.set(1.45, 3.0, 1.2);
    rock.position.set(nx, 2.9, -21.9);
    scene.add(rock);
  });

  // Render 1:1 Interior Solid Walls matching CAVE_LABYRINTH_WALLS colliders
  CAVE_LABYRINTH_WALLS.forEach((wall, idx) => {
    const w = wall.maxX - wall.minX;
    const d = wall.maxZ - wall.minZ;
    const h = wall.topY - wall.bottomY;
    const cx = (wall.minX + wall.maxX) / 2;
    const cz = (wall.minZ + wall.maxZ) / 2;

    const wallGroup = new THREE.Group();
    wallGroup.position.set(cx, 0, cz);

    const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frostRockMat);
    core.position.y = h / 2;
    core.castShadow = !isSoftwareGl;
    core.receiveShadow = true;
    wallGroup.add(core);

    const frostCap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.22, d + 0.08), iceMat);
    frostCap.position.y = h + 0.06;
    wallGroup.add(frostCap);

    const accentCount = Math.max(2, Math.floor(Math.max(w, d) / 2.2));
    for (let k = 0; k < accentCount; k++) {
      const frac = accentCount === 1 ? 0 : (k / (accentCount - 1) - 0.5) * 0.72;
      const cluster = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.65, 5),
        (idx + k) % 2 === 0 ? turquoiseMat : violetMat,
      );
      if (w >= d) {
        cluster.position.set(
          frac * w,
          1.1 + (k % 2) * 0.5,
          k % 2 === 0 ? d / 2 + 0.04 : -d / 2 - 0.04,
        );
        cluster.rotation.x = k % 2 === 0 ? 0.45 : -0.45;
      } else {
        cluster.position.set(
          k % 2 === 0 ? w / 2 + 0.04 : -w / 2 - 0.04,
          1.1 + (k % 2) * 0.5,
          frac * d,
        );
        cluster.rotation.z = k % 2 === 0 ? -0.45 : 0.45;
      }
      wallGroup.add(cluster);
    }

    scene.add(wallGroup);
  });

  // Stage Energy Barriers (dissolve visually & physically when Stage 1 / Stage 2 finishes)
  const barrierMeshes = new Map<string, THREE.Group>();
  for (const barrier of CAVE_STAGE_BARRIERS) {
    const b = barrier.box;
    const w = b.maxX - b.minX;
    const d = b.maxZ - b.minZ;
    const h = b.topY - b.bottomY;
    const grp = new THREE.Group();
    grp.position.set((b.minX + b.maxX) / 2, 0, (b.minZ + b.maxZ) / 2);

    const veilMat = new THREE.MeshBasicMaterial({
      color: barrier.stageRequired === 1 ? 0x2dd4bf : 0xa78bfa,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
    });
    const field = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), veilMat);
    field.position.y = h / 2;
    grp.add(field);

    const beamCount = 3;
    for (let i = 0; i < beamCount; i++) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(w > d ? w : 0.14, 0.12, d > w ? d : 0.14),
        barrier.stageRequired === 1 ? turquoiseMat : violetMat,
      );
      bar.position.y = 0.8 + i * 0.9;
      grp.add(bar);
    }
    scene.add(grp);
    barrierMeshes.set(barrier.id, grp);
  }

  // Vaulted Ceiling & Hanging Reflective Stalactites
  const ceiling = new THREE.Mesh(
    new THREE.CylinderGeometry(20, 20, 38, 12, 1, true, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x131c2c, roughness: 0.92, side: THREE.BackSide }),
  );
  ceiling.rotation.z = Math.PI / 2;
  ceiling.rotation.y = Math.PI / 2;
  ceiling.position.set(0, 2.2, -3.5);
  scene.add(ceiling);

  const ceilingIcicles: Array<[number, number, number]> = [
    [-12.2, 8.2, -14.2],
    [12.2, 8.2, -14.0],
    [-11.8, 8.4, 6.2],
    [11.8, 8.4, 6.0],
    [-4.5, 8.8, -4.5],
    [4.6, 8.8, -3.2],
    [0, 9.2, 5.2],
    [0, 9.2, -12.5],
  ];
  ceilingIcicles.forEach(([cx, cy, cz], idx) => {
    const icicle = new THREE.Mesh(new THREE.ConeGeometry(0.48 + (idx % 2) * 0.22, 2.6, 6), iceMat);
    icicle.rotation.x = Math.PI;
    icicle.position.set(cx, cy, cz);
    scene.add(icicle);
  });

  // 6. Ramps (1:1 with CAVE_RAMPS) & Elevated Crystal Platforms (CAVE_PLATFORMS)
  const ledgeMat = new THREE.MeshStandardMaterial({
    color: 0x3b4e6b,
    roughness: 0.72,
    metalness: 0.14,
  });
  const crystalAccentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.14,
    roughness: 0.22,
  });

  for (const r of CAVE_RAMPS) {
    const rampGroup = buildSlopedRampMesh(
      r.minX,
      r.maxX,
      r.minZ,
      r.maxZ,
      r.axis,
      r.axisStart,
      r.axisEnd,
      r.yStart,
      r.yEnd,
      ledgeMat,
      crystalAccentMat,
      isSoftwareGl,
    );
    scene.add(rampGroup);
  }

  for (const p of CAVE_PLATFORMS) {
    const w = p.maxX - p.minX;
    const d = p.maxZ - p.minZ;
    const h = Math.max(0.25, p.topY - p.bottomY);
    const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ledgeMat);
    block.position.set((p.minX + p.maxX) / 2, (p.topY + p.bottomY) / 2, (p.minZ + p.maxZ) / 2);
    block.castShadow = !isSoftwareGl;
    block.receiveShadow = true;
    scene.add(block);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.08, 0.09, d + 0.08),
      p.kind === 'pedestal' ? violetMat : iceMat,
    );
    trim.position.set((p.minX + p.maxX) / 2, p.topY - 0.03, (p.minZ + p.maxZ) / 2);
    scene.add(trim);
  }

  // Moving Crystal Platform (Stage 2)
  const movingPlatformMeshes = new Map<string, THREE.Group>();
  for (const mp of CAVE_MOVING_PLATFORMS) {
    const grp = new THREE.Group();
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(mp.halfWidth * 2, mp.thickness, mp.halfDepth * 2),
      ledgeMat,
    );
    slab.position.y = -mp.thickness / 2;
    slab.castShadow = !isSoftwareGl;
    slab.receiveShadow = true;
    const halo = new THREE.Mesh(
      new THREE.BoxGeometry(mp.halfWidth * 2 + 0.14, 0.1, mp.halfDepth * 2 + 0.14),
      turquoiseMat,
    );
    halo.position.y = -0.04;
    grp.add(slab, halo);
    grp.position.set(mp.baseX, mp.baseY, mp.baseZ);
    scene.add(grp);
    movingPlatformMeshes.set(mp.id, grp);
  }

  // 7. Stalactites, Pillars, Boulders & Great Energy Cores (Stage 3)
  const hazardRingMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
  });

  const coreCrystals: THREE.Mesh[] = [];
  const coreHalos: THREE.Mesh[] = [];

  for (const s of CAVE_STALACTITES) {
    const colGroup = new THREE.Group();
    colGroup.position.set(s.x, 0, s.z);

    if (s.id.startsWith('core-')) {
      // Great Energy Core plinth (+100 each -> +200)
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(s.radius * 0.95, s.radius * 1.15, 1.5, 10),
        ledgeMat,
      );
      plinth.position.y = 0.75;
      colGroup.add(plinth);

      const coreCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(s.radius * 0.72, s.radius * 0.88, 0.24, 10),
        brassMat,
      );
      coreCollar.position.y = 1.6;
      colGroup.add(coreCollar);

      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.26,
        roughness: 0.18,
      });
      const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), coreMat);
      coreCrystal.scale.set(0.95, 1.45, 0.95);
      coreCrystal.position.y = 2.65;
      colGroup.add(coreCrystal);
      coreCrystals.push(coreCrystal);

      const coreHalo = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 14, 12),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      coreHalo.position.y = 2.65;
      colGroup.add(coreHalo);
      coreHalos.push(coreHalo);
    } else if (s.id.includes('boulder')) {
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(s.radius, 0), frostRockMat);
      boulder.position.y = s.radius * 0.75;
      boulder.castShadow = !isSoftwareGl;
      colGroup.add(boulder);
    } else {
      const stal = new THREE.Mesh(
        new THREE.ConeGeometry(s.radius * 0.9, s.isHazard ? 3.2 : 4.8, 7),
        s.isHazard ? iceMat : rockMat,
      );
      stal.position.y = s.isHazard ? 1.6 : 2.4;
      stal.castShadow = !isSoftwareGl;
      colGroup.add(stal);

      const baseCrystal = new THREE.Mesh(
        new THREE.ConeGeometry(s.radius * 0.5, 0.9, 6),
        s.isHazard ? crystalAccentMat : turquoiseMat,
      );
      baseCrystal.position.set(s.radius * 0.36, 0.45, 0.15);
      baseCrystal.rotation.z = -0.35;
      colGroup.add(baseCrystal);

      if (s.isHazard) {
        const warnRing = new THREE.Mesh(
          new THREE.RingGeometry(s.radius * 0.95, s.radius * 1.35, 20),
          hazardRingMat,
        );
        warnRing.rotation.x = -Math.PI / 2;
        warnRing.position.y = 0.03;
        colGroup.add(warnRing);
      }
    }
    scene.add(colGroup);
  }

  // 8. World Lights Array:
  // - 8 Individual Crystal Bulbs (Stage 1)
  // - 4 Clusters x 10 Wall Lanterns (Stage 2)
  const unitLampMeshes: THREE.Mesh[] = [];
  const unitLampCoords: Array<[number, number, number]> = [
    [-14.5, 1.9, 1.6],
    [-14.5, 1.9, -2.0],
    [-10.8, 1.9, -2.7],
    [-7.6, 1.9, -2.7],
    [-6.6, 1.3, 5.2],
    [-5.6, 0.85, 7.6],
    [-5.6, 0.85, 10.4],
    [-10.2, 1.45, 11.4],
  ];
  unitLampCoords.forEach(([lx, ly, lz]) => {
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 8), brassMat);
    mount.position.set(lx, ly - 0.34, lz);
    scene.add(mount);

    const lamp = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.24,
        roughness: 0.25,
      }),
    );
    lamp.position.set(lx, ly, lz);
    scene.add(lamp);
    unitLampMeshes.push(lamp);
  });

  const tenClusterMeshes: THREE.Mesh[] = [];
  const tenClusterCenters: Array<[number, number, number]> = [
    [14.9, 2.5, 8.2],
    [14.9, 2.8, 1.4],
    [14.9, 3.1, -4.4],
    [9.4, 3.3, -8.8],
  ];
  tenClusterCenters.forEach(([cx, cy, cz]) => {
    const horizontalX = cz < -8;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(horizontalX ? 1.56 : 0.12, 0.68, horizontalX ? 0.12 : 1.56),
      brassMat,
    );
    panel.position.set(cx + (horizontalX ? 0 : 0.09), cy + 0.14, cz + (horizontalX ? -0.09 : 0));
    scene.add(panel);

    const clusterMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x10b981,
      emissiveIntensity: 0.22,
      roughness: 0.25,
    });
    for (let k = 0; k < 10; k++) {
      const col = k % 5;
      const row = Math.floor(k / 5);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), clusterMat);
      orb.position.set(cx + (horizontalX ? (col - 2) * 0.28 : 0), cy + row * 0.28, cz + (horizontalX ? 0 : (col - 2) * 0.28));
      scene.add(orb);
      tenClusterMeshes.push(orb);
    }
  });

  // 9. Central Station Overlook Ring + Luna Perch + Secret Alcove Crystals
  const stationRings = new Map<CaveStationId, THREE.Mesh>();
  const stationCrystals = new Map<CaveStationId, THREE.Mesh>();

  for (const st of CAVE_STATIONS) {
    const centralRing = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 2.25, 28),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      }),
    );
    centralRing.rotation.x = -Math.PI / 2;
    centralRing.position.set(st.x, 0.04, st.z);
    scene.add(centralRing);
    stationRings.set(st.id, centralRing);

    // Luna's calm overlook perch beside the Central Machine
    const perch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.58, Math.max(0.5, st.perchY), 10),
      ledgeMat,
    );
    perch.position.set(st.perchX, st.perchY / 2, st.perchZ);
    perch.receiveShadow = true;
    scene.add(perch);
  }

  const secretGroups = new Map<string, THREE.Group>();
  for (const sec of CAVE_SECRETS_INITIAL) {
    const grp = new THREE.Group();
    grp.position.set(sec.x, sec.y, sec.z);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({
        color: 0xe879f9,
        emissive: 0xa855f7,
        emissiveIntensity: 0.6,
        roughness: 0.18,
      }),
    );
    gem.position.y = 0.85;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.72, 18),
      new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    grp.add(gem, ring);
    scene.add(grp);
    secretGroups.set(sec.id, grp);
  }

  // 10. 14 Collectible Cavern Lights (5 Unidades, 7 Decenas, 2 Centenas)
  // Illuminated by Max's [F] Crystal Lantern, then collected when touched.
  const leverMeshes = new Map<string, CaveLeverVisual>();
  const fogMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  for (const lever of levers) {
    const group = new THREE.Group();
    group.position.set(lever.x, lever.y, lever.z);

    const crystalPivot = new THREE.Group();
    const orbMeshes: THREE.Mesh[] = [];
    let crystalOrb: THREE.Mesh;

    const kindColor =
      lever.kind === 'hundred' ? 0xfbbf24 : lever.kind === 'ten' ? 0x10b981 : 0x38bdf8;
    const kindHaloColor =
      lever.kind === 'hundred' ? 0xfde047 : lever.kind === 'ten' ? 0x34d399 : 0x7dd3fc;

    if (lever.kind === 'hundred') {
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.28, 10), ledgeMat);
      plinth.position.y = 0.14;
      plinth.receiveShadow = true;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.14, 10), brassMat);
      collar.position.y = 0.34;
      group.add(plinth, collar);

      crystalPivot.position.set(0, 0.98, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.06,
        roughness: 0.2,
      });
      crystalOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), coreMat);
      crystalOrb.scale.set(0.9, 1.45, 0.9);
      crystalPivot.add(crystalOrb);
      orbMeshes.push(crystalOrb);
    } else if (lever.kind === 'ten') {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.24, 8), ledgeMat);
      ped.position.y = 0.12;
      ped.receiveShadow = true;
      group.add(ped);

      crystalPivot.position.set(0, 0.78, 0);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.54, 0.14), brassMat);
      const backing = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.42, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }),
      );
      crystalPivot.add(frame, backing);

      const orbMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: 0x10b981,
        emissiveIntensity: 0.05,
        roughness: 0.22,
      });
      crystalOrb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), orbMat);
      for (let k = 0; k < 10; k++) {
        const col = k % 5;
        const row = Math.floor(k / 5);
        const orb = k === 0 ? crystalOrb : new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), orbMat);
        orb.position.set((col - 2) * 0.165, (row - 0.5) * 0.18, 0.09);
        crystalPivot.add(orb);
        orbMeshes.push(orb);
      }
    } else {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.26, 8), ledgeMat);
      ped.position.y = 0.13;
      ped.receiveShadow = true;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 8), brassMat);
      cup.position.y = 0.32;
      group.add(ped, cup);

      crystalPivot.position.set(0, 0.78, 0);
      const unitMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: 0x0284c7,
        emissiveIntensity: 0.05,
        roughness: 0.22,
      });
      crystalOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), unitMat);
      crystalOrb.scale.set(0.88, 1.38, 0.88);
      crystalPivot.add(crystalOrb);
      orbMeshes.push(crystalOrb);
    }

    const crystalHalo = new THREE.Mesh(
      new THREE.SphereGeometry(lever.kind === 'hundred' ? 0.78 : 0.54, 10, 8),
      new THREE.MeshBasicMaterial({
        color: kindHaloColor,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    crystalPivot.add(crystalHalo);
    group.add(crystalPivot);

    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.82, 20),
      new THREE.MeshBasicMaterial({
        color: kindColor,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      }),
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.04;
    group.add(beaconRing);

    const fogCloud = new THREE.Group();
    for (let f = 0; f < 3; f++) {
      const ang = (f / 3) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.82, 8, 6), fogMat.clone());
      puff.scale.set(1.15, 0.58, 1.15);
      puff.position.set(Math.cos(ang) * 0.48, 0.62 + (f % 2) * 0.24, Math.sin(ang) * 0.48);
      fogCloud.add(puff);
    }
    group.add(fogCloud);

    group.visible = !lever.collected;
    scene.add(group);
    leverMeshes.set(lever.id, {
      group,
      crystalPivot,
      crystalOrb,
      orbMeshes,
      crystalHalo,
      beaconRing,
      fogCloud,
    });
  }

  // 11. Central Tanque Visual de Energía & Forging Machine (0, 0, 2.5)
  const tankGroup = new THREE.Group();
  tankGroup.position.set(L3_CENTRAL_TANK_POS.x, 0, L3_CENTRAL_TANK_POS.z);
  scene.add(tankGroup);

  const tankBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 1.9), rockMat);
  tankBase.position.y = 0.325;
  tankGroup.add(tankBase);

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x0284c7,
    emissiveIntensity: 0.16,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
  });
  const tankCylinder = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.25, 18), glassMat);
  tankCylinder.position.y = 1.75;
  tankGroup.add(tankCylinder);

  [0.68, 2.88].forEach((ry) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.09, 8, 24), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = ry;
    tankGroup.add(rim);
  });

  const funnelCone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.1, 16, 1, true), brassMat);
  funnelCone.rotation.x = Math.PI;
  funnelCone.position.y = 3.45;
  tankGroup.add(funnelCone);

  const tankGearL = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 6, 10), brassMat);
  tankGearL.position.set(-1.35, 1.85, 0.1);
  const tankGearR = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 6, 10), brassMat);
  tankGearR.position.set(1.35, 2.15, 0.1);
  tankGroup.add(tankGearL, tankGearR);

  const anvilStand = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.55), rockMat);
  anvilStand.position.set(-1.4, 0.65, 0.55);
  const anvilTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 0.42), brassMat);
  anvilTop.position.set(-1.4, 1.02, 0.55);
  tankGroup.add(anvilStand, anvilTop);

  const tankCrystalCluster = new THREE.Group();
  tankCrystalCluster.position.y = 0.85;
  const innerCMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.55, 0.36),
      i < 2 ? innerGoldMat : innerCMat,
    );
    box.position.set(Math.cos(a) * 0.45, 0.4 + (i % 2) * 0.5, Math.sin(a) * 0.45);
    tankCrystalCluster.add(box);
  }
  tankGroup.add(tankCrystalCluster);

  const tankKeyMesh = new THREE.Group();
  tankKeyMesh.position.set(0, 2.0, 1.35);
  tankKeyMesh.visible = false;
  const keyHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), innerGoldMat);
  const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8), innerGoldMat);
  keyShaft.position.y = -0.35;
  tankKeyMesh.add(keyHead, keyShaft);
  tankGroup.add(tankKeyMesh);

  // Energy Conduit from Central Tank straight North to Puerta de Bronce
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0x0284c7,
    emissiveIntensity: 0.1,
    roughness: 0.4,
    metalness: 0.5,
  });
  const conduitLen = Math.abs(L3_BRONZE_DOOR_POS.z - L3_CENTRAL_TANK_POS.z);
  const funnelConduitGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, conduitLen, 10),
    conduitMat,
  );
  funnelConduitGlow.rotation.x = Math.PI / 2;
  funnelConduitGlow.position.set(
    0,
    0.09,
    (L3_BRONZE_DOOR_POS.z + L3_CENTRAL_TANK_POS.z) / 2,
  );
  scene.add(funnelConduitGlow);

  const conduitRiser = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 2.2, 10), conduitMat);
  conduitRiser.position.set(0, 1.1, L3_BRONZE_DOOR_POS.z + 0.5);
  scene.add(conduitRiser);

  const frostVeilGroup = new THREE.Group();
  frostVeilGroup.position.set(0, 2.2, L3_BRONZE_DOOR_POS.z + 1.4);
  for (let i = -2; i <= 2; i++) {
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 8), fogMat.clone());
    cloud.scale.set(1.2, 1.35, 0.7);
    cloud.position.set(i * 1.15, (i % 2) * 0.6, 0);
    frostVeilGroup.add(cloud);
  }
  scene.add(frostVeilGroup);

  // 12. Puerta de Bronce (0, 0, -20.85)
  const bronzeArchGroup = new THREE.Group();
  bronzeArchGroup.position.set(0, 0, L3_BRONZE_DOOR_POS.z);
  scene.add(bronzeArchGroup);

  const stoneArchMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
  [-2.5, 2.5].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 5.4, 1.2), stoneArchMat);
    pillar.position.set(px, 2.7, 0);
    bronzeArchGroup.add(pillar);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.1, 1.3), stoneArchMat);
  lintel.position.set(0, 5.5, 0);
  bronzeArchGroup.add(lintel);

  const doorPanelMat = new THREE.MeshStandardMaterial({
    map: textures.bronzeDoorRelief,
    roughness: 0.42,
    metalness: 0.58,
  });

  const doorLeftPivot = new THREE.Group();
  doorLeftPivot.position.set(-2.0, 0, 0);
  const doorL = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.0, 0.28), doorPanelMat);
  doorL.position.set(1.0, 2.5, 0);
  doorLeftPivot.add(doorL);

  const doorRightPivot = new THREE.Group();
  doorRightPivot.position.set(2.0, 0, 0);
  const doorR = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.0, 0.28), doorPanelMat);
  doorR.position.set(-1.0, 2.5, 0);
  doorRightPivot.add(doorR);

  const socketRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 10, 24), brassMat);
  socketRing.position.set(0, 2.25, 0.32);

  const doorKeySocket = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.2,
      roughness: 0.25,
    }),
  );
  doorKeySocket.position.set(0, 2.25, 0.36);
  bronzeArchGroup.add(doorLeftPivot, doorRightPivot, socketRing, doorKeySocket);

  const placedBadgeGroup = new THREE.Group();
  placedBadgeGroup.visible = false;
  const badgeDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.1, 24),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.9,
      metalness: 0.65,
      roughness: 0.22,
    }),
  );
  badgeDisc.rotation.x = Math.PI / 2;
  const badgeGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.5,
      roughness: 0.12,
    }),
  );
  badgeGem.position.z = 0.08;
  const badgeHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.52, 0.72, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    }),
  );
  badgeHalo.position.z = 0.07;
  placedBadgeGroup.add(badgeDisc, badgeGem, badgeHalo);
  scene.add(placedBadgeGroup);

  // Floating Guantes de Recolección carried by Luna and delivered to Max's paws
  const gloveGiftGroup = new THREE.Group();
  gloveGiftGroup.visible = false;
  const giftLeatherMat = new THREE.MeshStandardMaterial({
    color: 0xa1622e,
    emissive: 0x5c2c0a,
    emissiveIntensity: 0.55,
    roughness: 0.36,
  });
  const giftRuneMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.85,
    roughness: 0.14,
  });
  [-0.24, 0.24].forEach((gx) => {
    const gloveMini = new THREE.Group();
    gloveMini.position.set(gx, 0, 0);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.155, 0.24, 12), giftLeatherMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 8, 16), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.11;
    const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), giftRuneMat);
    rune.position.set(0, 0.02, 0.14);
    gloveMini.add(cuff, rim, rune);
    gloveGiftGroup.add(gloveMini);
  });
  const gloveGiftAura = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.66, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    }),
  );
  gloveGiftAura.rotation.x = -Math.PI / 2;
  gloveGiftAura.position.y = -0.18;
  const gloveGiftGlow = new THREE.PointLight(0xfde047, 2.4, 4.8);
  gloveGiftGlow.position.set(0, 0.2, 0.25);
  gloveGiftGroup.add(gloveGiftAura, gloveGiftGlow);
  scene.add(gloveGiftGroup);

  // 13. Twinkling Ambient Crystal Motes & Falling Cavern Water Droplets (InstancedMesh)
  const moteCount = 96;
  const moteGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.72,
  });
  const moteInstanced = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  const moteData = new Float32Array(moteCount * 4);
  for (let i = 0; i < moteCount; i++) {
    moteData[i * 4 + 0] = ((i * 37) % 30) - 15;
    moteData[i * 4 + 1] = 0.7 + ((i * 19) % 48) / 10;
    moteData[i * 4 + 2] = ((i * 53) % 32) - 19;
    moteData[i * 4 + 3] = i * 0.51;
  }
  scene.add(moteInstanced);

  const dropletCount = 40;
  const dropletGeo = new THREE.CylinderGeometry(0.018, 0.025, 0.18, 5);
  const dropletMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.6,
  });
  const dropletInstanced = new THREE.InstancedMesh(dropletGeo, dropletMat, dropletCount);
  const dropletData = new Float32Array(dropletCount * 4);
  for (let i = 0; i < dropletCount; i++) {
    dropletData[i * 4 + 0] = ((i * 43) % 28) - 14;
    dropletData[i * 4 + 1] = ((i * 29) % 80) / 10;
    dropletData[i * 4 + 2] = ((i * 61) % 30) - 18;
    dropletData[i * 4 + 3] = 3.2 + (i % 4) * 0.7;
  }
  scene.add(dropletInstanced);

  return {
    leverMeshes,
    movingPlatformMeshes,
    stationRings,
    stationCrystals,
    secretGroups,
    barrierMeshes,
    lanternLight,
    tankLight,
    tankCrystalCluster,
    tankKeyMesh,
    tankGearL,
    tankGearR,
    frostVeilGroup,
    doorLeftPivot,
    doorRightPivot,
    doorKeySocket,
    placedBadgeGroup,
    gloveGiftGroup,
    moteInstanced,
    moteData,
    dropletInstanced,
    dropletData,
    updateLanternFollow: (px, py, pz, yaw, lanternOn, pulseBoost, elapsed) => {
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      lanternLight.position.set(px + fx * 1.4, py + 1.25, pz + fz * 1.4);
      if (lanternOn || pulseBoost > 0) {
        const flicker = Math.sin(elapsed * 9) * 0.22;
        lanternLight.intensity = (pulseBoost > 0 ? 5.6 : 4.2) + flicker;
        lanternLight.distance = pulseBoost > 0 ? 18 : 14.5;
      } else {
        lanternLight.intensity = 0;
        lanternLight.distance = 0.1;
      }
    },
    updateWorldState: (curLevers, secrets, tank, doorOpenProgress, lanternOn, elapsed, dt) => {
      // Moving crystal platforms
      for (const mp of CAVE_MOVING_PLATFORMS) {
        const grp = movingPlatformMeshes.get(mp.id);
        if (grp) {
          const p = getCaveMovingPlatformPosition(mp, elapsed);
          grp.position.set(p.x, p.y, p.z);
        }
      }

      // Stage energy barriers dissolve cleanly once stage 1 / stage 2 completes
      for (const barrier of CAVE_STAGE_BARRIERS) {
        const grp = barrierMeshes.get(barrier.id);
        if (!grp) continue;
        const unlocked =
          (barrier.stageRequired === 1 && tank.stage1Done) ||
          (barrier.stageRequired === 2 && tank.stage2Done);
        const targetY = unlocked ? -4.2 : 0;
        grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 5, dt);
        grp.visible = grp.position.y > -3.8;
      }

      // Collectible U/D/C lights & fog pockets disappear completely once picked up
      let collectedCount = 0;
      for (const lv of curLevers) {
        if (lv.collected) collectedCount += 1;
        const visual = leverMeshes.get(lv.id);
        if (!visual) continue;
        if (lv.collected) {
          visual.group.visible = false;
          visual.crystalPivot.visible = false;
          visual.beaconRing.visible = false;
          visual.fogCloud.visible = false;
          continue;
        }
        visual.group.visible = true;
        visual.crystalPivot.visible = true;
        visual.beaconRing.visible = true;

        const baseY = lv.kind === 'hundred' ? 0.98 : 0.78;
        visual.crystalPivot.rotation.y = elapsed * (lv.activated ? 1.55 : 0.28);
        visual.crystalPivot.position.y =
          baseY + (lv.activated ? 0.14 + Math.sin(elapsed * 2.8) * 0.08 : 0);

        const litColor =
          lv.kind === 'hundred' ? 0xfde047 : lv.kind === 'ten' ? 0x34d399 : 0x7dd3fc;
        const litEmissive =
          lv.kind === 'hundred' ? 0xf59e0b : lv.kind === 'ten' ? 0x10b981 : 0x38bdf8;
        const dimEmissive =
          lv.kind === 'hundred' ? 0xb45309 : lv.kind === 'ten' ? 0x047857 : 0x0284c7;

        for (const mMesh of visual.orbMeshes) {
          const orbMat = mMesh.material as THREE.MeshStandardMaterial;
          orbMat.color.setHex(lv.activated ? litColor : 0x1e293b);
          orbMat.emissive.setHex(lv.activated ? litEmissive : dimEmissive);
          orbMat.emissiveIntensity = lv.activated ? 1.75 : lanternOn ? 0.28 : 0.04;
        }

        const haloMat = visual.crystalHalo.material as THREE.MeshBasicMaterial;
        haloMat.opacity = lv.activated ? 0.34 + Math.sin(elapsed * 3.5) * 0.09 : 0;

        const ringMat = visual.beaconRing.material as THREE.MeshBasicMaterial;
        ringMat.color.setHex(lv.activated ? 0xfbbf24 : litEmissive);
        ringMat.opacity = lv.activated ? 0.9 : lanternOn ? 0.42 : 0.12;

        const targetFogScale = lv.fogCleared ? 0.01 : 1;
        const curS = THREE.MathUtils.damp(visual.fogCloud.scale.x, targetFogScale, 5, dt);
        visual.fogCloud.scale.setScalar(curS);
        visual.fogCloud.visible = curS > 0.05;
        visual.fogCloud.rotation.y = elapsed * 0.25;
      }

      // Central Machine ring pulse
      const centralRing = stationRings.get('central');
      if (centralRing) {
        centralRing.scale.setScalar(
          tank.unlocked ? 1.15 : tank.readyToSolve ? 1.05 + Math.sin(elapsed * 4) * 0.12 : 1,
        );
        const rm = centralRing.material as THREE.MeshBasicMaterial;
        rm.color.setHex(tank.unlocked ? 0x34d399 : tank.readyToSolve ? 0xfde047 : 0x38bdf8);
        rm.opacity = tank.unlocked ? 0.85 : tank.readyToSolve ? 0.88 : 0.38;
      }

      // Secret alcove gems spin & glow brightly once discovered
      for (const sec of secrets) {
        const grp = secretGroups.get(sec.id);
        if (!grp) continue;
        const gem = grp.children[0] as THREE.Mesh | undefined;
        if (gem) {
          gem.rotation.y = elapsed * (sec.discovered ? 2.2 : 0.6);
          gem.position.y = 0.85 + Math.sin(elapsed * 2.6) * 0.1;
          (gem.material as THREE.MeshStandardMaterial).emissiveIntensity = sec.discovered ? 1.8 : 0.45;
        }
      }

      // Celebratory world light assemblies ignite once all 248 lights are restored!
      const lightsLit = tank.unlocked || tank.recoveredLightsTotal >= 248;
      unitLampMeshes.forEach((lamp, i) => {
        const m = lamp.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = lightsLit ? 1.7 + Math.sin(elapsed * 4 + i) * 0.2 : 0.24;
        m.color.setHex(lightsLit ? 0x7dd3fc : 0x334155);
        lamp.rotation.y = elapsed * (lightsLit ? 1.3 : 0.2);
      });

      tenClusterMeshes.forEach((orb) => {
        const m = orb.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = lightsLit ? 1.65 : 0.22;
        m.color.setHex(lightsLit ? 0x34d399 : 0x334155);
      });

      coreCrystals.forEach((core, idx) => {
        const m = core.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = lightsLit ? 2.0 : 0.28;
        m.color.setHex(lightsLit ? 0xfde047 : 0x475569);
        core.rotation.y = elapsed * (lightsLit ? 1.4 : 0.2) + idx;
      });
      coreHalos.forEach((halo) => {
        (halo.material as THREE.MeshBasicMaterial).opacity = lightsLit
          ? 0.34 + Math.sin(elapsed * 3.5) * 0.08
          : 0;
      });

      // Global cave brightness grows smoothly with collected lights (0..275) + solved 248 lights
      const lightsRatio = tank.recoveredLightsTotal / 248;
      const collectRatio = collectedCount / Math.max(1, curLevers.length);
      const totalGlow = Math.min(1, lightsRatio * 0.72 + collectRatio * 0.28);

      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.16 + totalGlow * 0.62, 3, dt);
      dirLight.intensity = THREE.MathUtils.damp(dirLight.intensity, 0.14 + totalGlow * 0.45, 3, dt);
      iceMat.emissiveIntensity = 0.1 + totalGlow * 0.36;
      crystalAccentMat.emissiveIntensity = 0.14 + totalGlow * 0.45;
      scene.background = darkCaveSky.clone().lerp(litCaveSky, totalGlow);
      const targetDensity = Math.max(0.015, 0.048 - totalGlow * 0.032);
      sceneFog.density = THREE.MathUtils.damp(sceneFog.density, targetDensity, 3, dt);

      // Tank & Bronze Door mechanics
      tankLight.intensity = tank.unlocked ? 3.0 : tank.readyToSolve ? 2.1 : 0.65;
      tankLight.color.setHex(tank.unlocked ? 0xfbbf24 : 0x38bdf8);

      tankCrystalCluster.rotation.y = elapsed * (tank.unlocked ? 1.15 : tank.readyToSolve ? 0.85 : 0.22);
      tankGearL.rotation.z = elapsed * (tank.unlocked ? 1.45 : tank.readyToSolve ? 0.95 : 0.2);
      tankGearR.rotation.z = -elapsed * (tank.unlocked ? 1.65 : tank.readyToSolve ? 1.05 : 0.25);

      tankKeyMesh.visible = tank.unlocked;
      if (tank.unlocked) {
        tankKeyMesh.rotation.y = elapsed * 1.4;
        tankKeyMesh.position.y = 2.0 + Math.sin(elapsed * 2.6) * 0.12;
      }

      conduitMat.emissive.setHex(tank.unlocked ? 0xfbbf24 : tank.readyToSolve ? 0x38bdf8 : 0x0284c7);
      conduitMat.emissiveIntensity = tank.unlocked ? 1.35 : tank.readyToSolve ? 0.55 : 0.1;

      const veilScale = tank.unlocked ? Math.max(0.01, 1 - doorOpenProgress * 1.4 - 0.55) : 1;
      frostVeilGroup.visible = !tank.unlocked;
      frostVeilGroup.scale.setScalar(Math.max(0.01, veilScale));

      const socketMat = doorKeySocket.material as THREE.MeshStandardMaterial;
      socketMat.color.setHex(tank.unlocked ? 0xfbbf24 : 0x64748b);
      socketMat.emissive.setHex(tank.unlocked ? 0xf59e0b : 0x0ea5e9);
      socketMat.emissiveIntensity = tank.unlocked ? 1.45 : 0.18;
      doorKeySocket.visible = doorOpenProgress < 0.22;
      socketRing.visible = doorOpenProgress < 0.22;

      const openAngle = doorOpenProgress * (Math.PI * 0.56);
      doorLeftPivot.rotation.y = -openAngle;
      doorRightPivot.rotation.y = openAngle;

      if (doorOpenProgress > 0.02) {
        scene.background = litCaveSky.clone().lerp(brightMeadowSky, doorOpenProgress);
        sceneFog.density = Math.max(0.006, 0.018 * (1 - doorOpenProgress * 0.7));
        meadowLight.intensity = 0.25 + doorOpenProgress * 3.0;
        hemiLight.intensity = Math.max(hemiLight.intensity, 0.65 + doorOpenProgress * 0.45);
        dirLight.intensity = Math.max(dirLight.intensity, 0.5 + doorOpenProgress * 0.55);
      }
    },
    updateBadgePlacement: (active, progress, elapsed) => {
      if (!active) {
        placedBadgeGroup.visible = false;
        doorSocketLight.intensity = 0;
        return;
      }
      placedBadgeGroup.visible = true;
      const t = THREE.MathUtils.clamp(progress, 0, 1);
      const py = THREE.MathUtils.lerp(1.08, 2.25, t) + Math.sin(t * Math.PI) * 0.35;
      const pz = THREE.MathUtils.lerp(L3_BRONZE_DOOR_POS.z + 2.8, L3_BRONZE_DOOR_POS.z + 0.45, t);
      placedBadgeGroup.position.set(0, py, pz);
      placedBadgeGroup.rotation.z = (1 - t) * Math.PI * 1.5;
      placedBadgeGroup.scale.setScalar(0.85 + Math.sin(elapsed * 8) * 0.08);
      doorSocketLight.intensity = 1.8 + Math.sin(elapsed * 10) * 0.6 + (t > 0.85 ? 1.8 : 0);
    },
    updateGloveHandover: (active, progress, startPos, targetPos, elapsed) => {
      if (!active) {
        gloveGiftGroup.visible = false;
        return;
      }
      gloveGiftGroup.visible = true;
      const t = THREE.MathUtils.clamp(progress, 0, 1);
      const arc = Math.sin(t * Math.PI);
      const gx = THREE.MathUtils.lerp(startPos.x, targetPos.x, t);
      const gy = THREE.MathUtils.lerp(startPos.y, targetPos.y, t) + arc * 0.58;
      const gz = THREE.MathUtils.lerp(startPos.z, targetPos.z, t) + arc * 0.55;
      gloveGiftGroup.position.set(gx, gy, gz);
      gloveGiftGroup.rotation.y = Math.sin(elapsed * 3.5) * 0.25;
      const scale =
        t > 0.84
          ? THREE.MathUtils.lerp(1.42, 0.85, (t - 0.84) / 0.16)
          : 1.32 + Math.sin(elapsed * 7) * 0.1;
      gloveGiftGroup.scale.setScalar(scale);
    },
  };
}
