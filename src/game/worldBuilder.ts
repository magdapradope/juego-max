import * as THREE from 'three';
import { createSeedMesh } from './characters3d';
import { MOVING_BRANCHES, STATIC_PLATFORMS } from './mathRules';
import type { GameTextureSet } from './textures';
import type { SeedItem } from './types';

export interface WorldHandles {
  seedMeshes: Map<string, THREE.Group>;
  movingBranchMeshes: Map<string, THREE.Group>;
  gateLeftDoor: THREE.Group;
  gateRightDoor: THREE.Group;
  gateGears: THREE.Mesh[];
  gateReliefMesh: THREE.Mesh;
  machineCrystal: THREE.Mesh;
  tubeContentsC: THREE.Group;
  tubeContentsD: THREE.Group;
  tubeContentsU: THREE.Group;
  moteInstanced: THREE.InstancedMesh;
  moteData: Float32Array;
  updateMachineVisuals: (tubeC: number, tubeD: number, tubeU: number, unlocked: boolean) => void;
  updateGateVisuals: (openProgress: number, unlocked: boolean) => void;
  updateCelebration: (active: boolean, elapsed: number, dt: number, onBurst?: () => void) => void;
}

export function buildGreenhouseWorld(
  scene: THREE.Scene,
  textures: GameTextureSet,
  seeds: SeedItem[],
  isSoftwareGl: boolean,
): WorldHandles {
  // Horizon atmosphere & warm/cool lighting contrast
  const horizonColor = new THREE.Color(0x6d8c61);
  scene.background = horizonColor;
  scene.fog = new THREE.FogExp2(0x6d8c61, 0.015);

  const hemiLight = new THREE.HemisphereLight(0xd8f0ff, 0x2f3e22, 0.62);
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffdca0, 1.32);
  sunLight.position.set(16, 26, 14);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 70;
    const d = 22;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
  }
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xbbe6ff, 0.55);
  rimLight.position.set(-18, 14, -20);
  scene.add(rimLight);

  const machineGlow = new THREE.PointLight(0xffcf6b, 1.5, 16, 1.8);
  machineGlow.position.set(0, 2.5, 0);
  scene.add(machineGlow);

  // 1. Extended Forest Meadow Ground (never an empty void)
  const meadowMat = new THREE.MeshStandardMaterial({
    map: textures.forestGrass,
    color: 0xffffff,
    roughness: 0.92,
  });
  const meadowFloor = new THREE.Mesh(new THREE.CircleGeometry(75, 48), meadowMat);
  meadowFloor.rotation.x = -Math.PI / 2;
  meadowFloor.position.y = -0.025;
  meadowFloor.receiveShadow = true;
  scene.add(meadowFloor);

  // 2. Greenhouse Mossy Stone Floor (offset >= 0.02 above meadow)
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneFloor,
    bumpMap: textures.stoneBump,
    bumpScale: 0.04,
    color: 0xffffff,
    roughness: 0.88,
  });
  const ghFloor = new THREE.Mesh(new THREE.BoxGeometry(29.5, 0.08, 34), stoneMat);
  ghFloor.position.set(0, -0.04, -1.0);
  ghFloor.receiveShadow = true;
  scene.add(ghFloor);

  // Stone Dais beneath the Central Sorting Machine (y = 0.04)
  const daisMat = new THREE.MeshStandardMaterial({
    color: 0x6f7562,
    roughness: 0.85,
  });
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.08, 8), daisMat);
  dais.position.set(0, 0.02, 0);
  dais.receiveShadow = true;
  scene.add(dais);

  // 3. Ancient Glass Greenhouse Structure (arches, ironwork, glass panels, climbing vines)
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x2f3b31,
    roughness: 0.55,
    metalness: 0.45,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x4d7c38,
    roughness: 0.9,
  });
  const glassMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xdff6e8,
        roughness: 0.15,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xdff6e8,
        roughness: 0.12,
        metalness: 0.05,
        transmission: 0.72,
        transparent: true,
        opacity: 0.88,
        ior: 1.5,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

  const archZPositions = [-14, -7, 0, 7, 13.5];
  archZPositions.forEach((az) => {
    // Left & Right Stone/Iron Pillars
    [-14.5, 14.5].forEach((ax) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.9), daisMat);
      base.position.set(ax, 0.7, az);
      base.castShadow = true;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 7.2, 8), ironMat);
      post.position.set(ax, 4.9, az);
      post.castShadow = true;
      scene.add(base, post);

      // Moss cushion at base
      const moss = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), mossMat);
      moss.scale.set(1.2, 0.55, 1.2);
      moss.position.set(ax * 0.97, 0.25, az);
      scene.add(moss);
    });

    // Vaulted Roof Arch using TubeGeometry
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-14.5, 8.3, az),
      new THREE.Vector3(-8.2, 11.4, az),
      new THREE.Vector3(0, 12.6, az),
      new THREE.Vector3(8.2, 11.4, az),
      new THREE.Vector3(14.5, 8.3, az),
    ]);
    const archGeo = new THREE.TubeGeometry(curve, 24, 0.16, 8, false);
    const arch = new THREE.Mesh(archGeo, ironMat);
    arch.castShadow = true;
    scene.add(arch);
  });

  // Longitudinal Roof Ridge & Side Glass Walls
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 30, 8), ironMat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.set(0, 12.6, -0.5);
  scene.add(ridge);

  // Side Glass Panels (left & right walls) + Skylight Glass Roof Slopes
  [-14.5, 14.5].forEach((wx) => {
    const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(29.5, 6.8), glassMat);
    sideGlass.position.set(wx, 4.8, -0.5);
    sideGlass.rotation.y = wx < 0 ? Math.PI / 2 : -Math.PI / 2;
    sideGlass.renderOrder = 3;
    scene.add(sideGlass);
  });

  [-1, 1].forEach((side) => {
    const roofPanel = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 29.5), glassMat);
    roofPanel.position.set(side * 7.2, 10.45, -0.5);
    roofPanel.rotation.x = -Math.PI / 2;
    roofPanel.rotation.y = side * 0.29;
    roofPanel.renderOrder = 3;
    scene.add(roofPanel);
  });

  // Climbing Vines draping across greenhouse rafters and walls
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b6e28, roughness: 0.85 });
  const vineSpecs = [
    [new THREE.Vector3(-14.3, 0.5, -7), new THREE.Vector3(-13.8, 5.2, -6.5), new THREE.Vector3(-11.5, 9.6, -6.2), new THREE.Vector3(-8.5, 7.6, -6.0)],
    [new THREE.Vector3(14.3, 0.5, 0), new THREE.Vector3(13.9, 6.0, 0.6), new THREE.Vector3(10.5, 10.6, 0.3), new THREE.Vector3(9.2, 8.2, 0.1)],
    [new THREE.Vector3(-14.3, 0.5, 7), new THREE.Vector3(-13.9, 5.8, 6.8), new THREE.Vector3(-12.2, 8.6, 7.1), new THREE.Vector3(-11.0, 6.5, 7.3)],
    [new THREE.Vector3(14.3, 0.5, -14), new THREE.Vector3(13.7, 5.5, -13.5), new THREE.Vector3(9.8, 10.2, -13.8), new THREE.Vector3(6.5, 8.3, -13.6)],
  ];
  vineSpecs.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const vine = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.08, 6, false), vineMat);
    scene.add(vine);
  });

  // 4. Golden Volumetric Sunbeams slanting through greenhouse skylights
  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.048,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rayCoords = [
    { x: 0, z: 0, r: 1.9 },
    { x: -7.5, z: 3.5, r: 1.45 },
    { x: 7.5, z: -2.0, r: 1.45 },
    { x: -5.5, z: -10.5, r: 1.5 },
    { x: 5.5, z: -10.5, r: 1.5 },
  ];
  rayCoords.forEach((rc) => {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(rc.r * 0.55, rc.r * 1.15, 14, 16, 1, true), rayMat);
    beam.position.set(rc.x - 1.6, 6.2, rc.z - 1.0);
    beam.rotation.z = -0.25;
    beam.rotation.x = 0.16;
    beam.renderOrder = 4;
    scene.add(beam);
  });

  // 5. Wooden Shelves, Stepping Crates, Canopy Platforms & Swaying Moving Branches
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodGrain,
    color: 0xffffff,
    roughness: 0.78,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4f3219, roughness: 0.85 });

  STATIC_PLATFORMS.forEach((plat) => {
    const w = plat.maxX - plat.minX;
    const d = plat.maxZ - plat.minZ;
    const cx = (plat.minX + plat.maxX) / 2;
    const cz = (plat.minZ + plat.maxZ) / 2;

    if (plat.kind === 'crate') {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(w, plat.topY, d), woodMat);
      crate.position.set(cx, plat.topY / 2, cz);
      crate.castShadow = true;
      crate.receiveShadow = true;
      scene.add(crate);
    } else if (plat.kind === 'shelf') {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), woodMat);
      plank.position.set(cx, plat.topY - 0.11, cz);
      plank.castShadow = true;
      plank.receiveShadow = true;
      scene.add(plank);

      // 4 sturdy wooden support posts
      [
        [plat.minX + 0.2, plat.minZ + 0.2],
        [plat.maxX - 0.2, plat.minZ + 0.2],
        [plat.minX + 0.2, plat.maxZ - 0.2],
        [plat.maxX - 0.2, plat.maxZ - 0.2],
      ].forEach(([px, pz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, plat.topY - 0.1, 8), darkWoodMat);
        leg.position.set(px, (plat.topY - 0.1) / 2, pz);
        leg.castShadow = true;
        scene.add(leg);
      });

      // Decorative small potted fern at back edge of shelf
      const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 }));
      miniPot.position.set(cx - w * 0.34, plat.topY + 0.13, plat.minZ + 0.35);
      const miniLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mossMat);
      miniLeaf.position.set(cx - w * 0.34, plat.topY + 0.36, plat.minZ + 0.35);
      scene.add(miniPot, miniLeaf);
    } else if (plat.kind === 'canopy') {
      // Elevated botanical wood deck supported by gnarled tree trunk
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, d), woodMat);
      deck.position.set(cx, plat.topY - 0.14, cz);
      deck.castShadow = true;
      deck.receiveShadow = true;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, plat.topY - 0.14, 10), darkWoodMat);
      trunk.position.set(cx, (plat.topY - 0.14) / 2, cz);
      trunk.castShadow = true;
      const mossTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.08, d + 0.08), mossMat);
      mossTrim.position.set(cx, plat.topY - 0.24, cz);
      scene.add(deck, trunk, mossTrim);
    }
  });

  // Swaying Moving Branch Platforms
  const movingBranchMeshes = new Map<string, THREE.Group>();
  MOVING_BRANCHES.forEach((branch) => {
    const grp = new THREE.Group();
    grp.position.set(branch.baseX, branch.baseY, branch.baseZ);

    const log = new THREE.Mesh(
      new THREE.BoxGeometry(branch.halfWidth * 2, branch.thickness, branch.halfDepth * 2),
      darkWoodMat,
    );
    log.position.y = -branch.thickness / 2;
    log.castShadow = true;
    log.receiveShadow = true;

    const mossTop = new THREE.Mesh(
      new THREE.BoxGeometry(branch.halfWidth * 1.9, 0.08, branch.halfDepth * 1.85),
      mossMat,
    );
    mossTop.position.y = -0.02;

    const glowPod = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xca8a04, emissiveIntensity: 0.7 }),
    );
    glowPod.position.set(0, -0.35, 0);

    grp.add(log, mossTop, glowPod);
    scene.add(grp);
    movingBranchMeshes.set(branch.id, grp);
  });

  // 6. 4 Magical Glowing Flowerpots (Macetas Mágicas)
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb95c34, roughness: 0.75 });
  const magicBudMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  [
    [-12.2, 10.2],
    [12.2, 10.2],
    [-12.2, -11.5],
    [12.2, -11.5],
  ].forEach(([px, pz]) => {
    const potGroup = new THREE.Group();
    potGroup.position.set(px, 0, pz);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.45, 0.95, 14), terracottaMat);
    pot.position.y = 0.475;
    pot.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 8, 18), terracottaMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.95;
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), mossMat);
    foliage.position.y = 1.18;
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), magicBudMat);
    crystal.position.y = 1.65;
    potGroup.add(pot, rim, foliage, crystal);
    scene.add(potGroup);
  });

  // 7. Gran Máquina Clasificadora de Semillas at (0, 0, 0)
  const machineGroup = new THREE.Group();
  machineGroup.position.set(0, 0.06, 0);
  scene.add(machineGroup);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a359,
    metalness: 0.8,
    roughness: 0.25,
  });
  const tubeGlassMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xe0f7fa,
        roughness: 0.12,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xe0f7fa,
        roughness: 0.1,
        metalness: 0.05,
        transmission: 0.8,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

  // Wooden Console Base
  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.95, 1.55), woodMat);
  consoleBase.position.y = 0.475;
  consoleBase.castShadow = true;
  consoleBase.receiveShadow = true;
  machineGroup.add(consoleBase);

  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.12, 1.65), brassMat);
  brassTrim.position.y = 0.96;
  machineGroup.add(brassTrim);

  // Central Energy Crystal Housing
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: 0.2,
  });
  const machineCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), crystalMat);
  machineCrystal.position.set(0, 3.65, 0);
  machineGroup.add(machineCrystal);

  const tubePositions = [
    { x: -1.05, plaque: textures.plaqueC },
    { x: 0, plaque: textures.plaqueD },
    { x: 1.05, plaque: textures.plaqueU },
  ];

  const tubeContentsC = new THREE.Group();
  const tubeContentsD = new THREE.Group();
  const tubeContentsU = new THREE.Group();
  const tubeContentGroups = [tubeContentsC, tubeContentsD, tubeContentsU];

  tubePositions.forEach((tp, idx) => {
    // Bottom & Top Brass Caps
    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.18, 16), brassMat);
    botCap.position.set(tp.x, 1.1, 0);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.18, 16), brassMat);
    topCap.position.set(tp.x, 3.05, 0);

    // Transparent Glass Tube
    const glassCylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.85, 20, 1, true), tubeGlassMat);
    glassCylinder.position.set(tp.x, 2.08, 0);
    glassCylinder.renderOrder = 3;

    // Front Label Plaque (C, D, U)
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.68),
      new THREE.MeshStandardMaterial({ map: tp.plaque, color: 0xffffff, roughness: 0.45 }),
    );
    plaque.position.set(tp.x, 0.52, 0.79);

    // Content container inside tube
    const contentGrp = tubeContentGroups[idx];
    contentGrp.position.set(tp.x, 1.24, 0);

    // Connecting curved pipe to central crystal
    const pipeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(tp.x, 3.12, 0),
      new THREE.Vector3(tp.x * 0.55, 3.55, 0),
      new THREE.Vector3(0, 3.65, 0),
    ]);
    const pipe = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 10, 0.06, 8, false), brassMat);

    machineGroup.add(botCap, topCap, glassCylinder, plaque, contentGrp, pipe);
  });

  // 8. Portón de Salida (Stone Exit Gate with Gears & Relief Socket) at (0, 0, -17)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -17.0);
  scene.add(gateGroup);

  const gateStoneMat = new THREE.MeshStandardMaterial({ color: 0x626759, roughness: 0.88 });
  [-3.2, 3.2].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 6.2, 1.7), gateStoneMat);
    pillar.position.set(px, 3.1, 0);
    pillar.castShadow = true;
    gateGroup.add(pillar);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.3, 1.9), gateStoneMat);
  lintel.position.set(0, 6.45, 0);
  lintel.castShadow = true;
  gateGroup.add(lintel);

  const gateLeftDoor = new THREE.Group();
  gateLeftDoor.position.set(-1.18, 0, 0);
  const doorLMesh = new THREE.Mesh(new THREE.BoxGeometry(2.35, 5.7, 0.55), gateStoneMat);
  doorLMesh.position.y = 2.85;
  gateLeftDoor.add(doorLMesh);

  const gateRightDoor = new THREE.Group();
  gateRightDoor.position.set(1.18, 0, 0);
  const doorRMesh = new THREE.Mesh(new THREE.BoxGeometry(2.35, 5.7, 0.55), gateStoneMat);
  doorRMesh.position.y = 2.85;
  gateRightDoor.add(doorRMesh);

  const gateGears: THREE.Mesh[] = [];
  const gearGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.16, 10);
  gearGeo.rotateX(Math.PI / 2);
  [
    { parent: gateLeftDoor, x: -0.35, y: 2.2 },
    { parent: gateLeftDoor, x: 0.35, y: 3.4 },
    { parent: gateRightDoor, x: 0.35, y: 2.2 },
    { parent: gateRightDoor, x: -0.35, y: 3.4 },
  ].forEach((g) => {
    const gear = new THREE.Mesh(gearGeo, brassMat);
    gear.position.set(g.x, g.y, 0.34);
    g.parent.add(gear);
    gateGears.push(gear);
  });

  const gateReliefMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24),
    new THREE.MeshStandardMaterial({
      map: textures.gateRelief,
      color: 0xffffff,
      emissive: 0x000000,
      roughness: 0.5,
    }),
  );
  gateReliefMesh.rotation.x = Math.PI / 2;
  gateReliefMesh.position.set(0, 2.7, 0.35);
  gateLeftDoor.add(gateReliefMesh);

  gateGroup.add(gateLeftDoor, gateRightDoor);

  // 9. Natural Forest Perimeter (InstancedMesh Trees, Mossy Rocks, Fern Clusters & Wildflowers)
  const treeCount = 36;
  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.52, 4.5, 8);
  trunkGeo.translate(0, 2.25, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x54341c, roughness: 0.9 });
  const canopyGeo = new THREE.ConeGeometry(2.6, 5.4, 9);
  canopyGeo.translate(0, 5.8, 0);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
  trunkInst.castShadow = !isSoftwareGl;
  canopyInst.castShadow = !isSoftwareGl;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2;
    const radius = 24 + ((i * 7) % 15);
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;
    const scale = 0.92 + ((i * 19) % 30) * 0.01;
    dummy.position.set(tx, -0.02, tz);
    dummy.rotation.y = angle;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    canopyInst.setMatrixAt(i, dummy.matrix);

    tint.setHSL(0.30 + ((i % 5) - 2) * 0.015, 0.48, 0.22 + (i % 4) * 0.03);
    canopyInst.setColorAt(i, tint);
  }
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  scene.add(trunkInst, canopyInst);

  // Soft bush/fern cushions tucked strictly along outer greenhouse walls (outside walkable radius)
  const bushCount = 40;
  const bushGeo = new THREE.DodecahedronGeometry(0.38, 1);
  bushGeo.scale(1.1, 0.62, 1.1);
  bushGeo.translate(0, 0.14, 0);
  const bushMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
  const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, bushCount);
  for (let i = 0; i < bushCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const bx = side * (13.95 + ((i * 1.3) % 0.6));
    const bz = -13.2 + ((i * 1.7) % 26.5);
    dummy.position.set(bx, 0, bz);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.scale.setScalar(0.75 + (i % 3) * 0.16);
    dummy.updateMatrix();
    bushInst.setMatrixAt(i, dummy.matrix);
    tint.setHex(i % 6 === 0 ? 0xf59e0b : i % 5 === 0 ? 0xec4899 : 0x3f7a38);
    bushInst.setColorAt(i, tint);
  }
  bushInst.computeBoundingSphere();
  if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
  scene.add(bushInst);

  // 10. Floating Golden Pollen Motes (pooled InstancedMesh)
  const moteCount = 70;
  const moteGeo = new THREE.SphereGeometry(0.055, 6, 6);
  const moteMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.78 });
  const moteInstanced = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  moteInstanced.frustumCulled = false;
  const moteData = new Float32Array(moteCount * 4);
  for (let i = 0; i < moteCount; i++) {
    moteData[i * 4 + 0] = (Math.sin(i * 4.3) * 12);
    moteData[i * 4 + 1] = 0.6 + ((i * 0.37) % 5.5);
    moteData[i * 4 + 2] = (Math.cos(i * 6.1) * 13);
    moteData[i * 4 + 3] = i * 0.65;
  }
  scene.add(moteInstanced);

  // 11. Spawn the 17 Collectible Seed Meshes: hidden/camouflaged in grass tufts until Max sniffs them!
  const seedMeshes = new Map<string, THREE.Group>();
  const tuftBladeGeo = new THREE.ConeGeometry(0.11, 0.34, 5);
  tuftBladeGeo.translate(0, 0.17, 0);
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0x4b7f3a, roughness: 0.85 });

  seeds.forEach((seed) => {
    const grp = new THREE.Group();
    grp.position.set(seed.x, seed.y, seed.z);

    const scale = seed.kind === 'unit' ? 1.5 : seed.kind === 'ten' ? 1.95 : 2.5;
    const visual = createSeedMesh(seed.kind, scale);
    if (!seed.sniffed) {
      visual.scale.setScalar(seed.y === 0 ? 0.44 : 0.72);
    }
    grp.add(visual);

    const beaconColor =
      seed.kind === 'hundred' ? 0xf59e0b : seed.kind === 'ten' ? 0x10b981 : 0xfde047;
    const ringRadius = seed.kind === 'hundred' ? 0.72 : seed.kind === 'ten' ? 0.56 : 0.42;

    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(ringRadius * 0.76, ringRadius, 24),
      new THREE.MeshBasicMaterial({
        color: beaconColor,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.035;
    beaconRing.visible = seed.sniffed;
    grp.add(beaconRing);

    const beamHeight = seed.kind === 'hundred' ? 2.8 : seed.kind === 'ten' ? 2.1 : 1.45;
    const beaconBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(ringRadius * 0.25, ringRadius * 0.55, beamHeight, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: beaconColor,
        transparent: true,
        opacity: seed.kind === 'hundred' ? 0.2 : 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    beaconBeam.position.y = beamHeight * 0.5 + 0.05;
    beaconBeam.visible = seed.sniffed;
    grp.add(beaconBeam);

    // Grassy camouflage tuft concealing un-sniffed floor seeds
    const camoTuft = new THREE.Group();
    for (let b = 0; b < 5; b++) {
      const ang = (b / 5) * Math.PI * 2;
      const blade = new THREE.Mesh(tuftBladeGeo, tuftMat);
      blade.position.set(Math.cos(ang) * 0.14, 0, Math.sin(ang) * 0.14);
      blade.rotation.z = Math.cos(ang) * 0.35;
      blade.rotation.x = -Math.sin(ang) * 0.35;
      camoTuft.add(blade);
    }
    camoTuft.visible = !seed.sniffed && seed.y === 0;
    grp.add(camoTuft);

    const shad = new THREE.Mesh(
      new THREE.CircleGeometry(ringRadius * 0.88, 16),
      new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.52 }),
    );
    shad.rotation.x = -Math.PI / 2;
    shad.position.y = 0.015;
    grp.add(shad);

    scene.add(grp);
    seedMeshes.set(seed.id, grp);
  });

  // 12. Victory 3D Fireworks (Pólvora) Instanced Particle Pool
  const fwCount = 120;
  const fwGeo = new THREE.SphereGeometry(0.14, 8, 6);
  const fwMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const fwInst = new THREE.InstancedMesh(fwGeo, fwMat, fwCount);
  fwInst.frustumCulled = false;
  fwInst.visible = false;
  scene.add(fwInst);

  interface FireworkParticle {
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
  }

  const fwParticles: FireworkParticle[] = Array.from({ length: fwCount }, () => ({
    x: 0,
    y: -50,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
    maxLife: 1,
  }));
  const fwColors = [0xfde047, 0xf43f5e, 0x34d399, 0x38bdf8, 0xe879f9, 0xfb923c];
  for (let i = 0; i < fwCount; i++) {
    tint.setHex(fwColors[i % fwColors.length]);
    fwInst.setColorAt(i, tint);
  }
  if (fwInst.instanceColor) fwInst.instanceColor.needsUpdate = true;

  let fwBurstTimer = 0;
  let fwSlot = 0;
  let celebrationBlend = 0;
  const daySky = new THREE.Color(0x6d8c61);
  const partySky = new THREE.Color(0x2d244c);
  const currentSky = new THREE.Color();
  const fwMatrix = new THREE.Matrix4();
  const fwPos = new THREE.Vector3();
  const fwQuat = new THREE.Quaternion();
  const fwScale = new THREE.Vector3();

  // Dynamic updaters for 3D Sorting Machine, Stone Gate & Victory Celebration
  const updateMachineVisuals = (tubeC: number, tubeD: number, tubeU: number, unlocked: boolean) => {
    const clearGrp = (g: THREE.Group) => {
      while (g.children.length > 0) {
        g.remove(g.children[0]);
      }
    };
    clearGrp(tubeContentsC);
    clearGrp(tubeContentsD);
    clearGrp(tubeContentsU);

    for (let i = 0; i < Math.min(tubeC, 3); i++) {
      const m = createSeedMesh('hundred', 0.65);
      m.position.y = i * 0.45;
      tubeContentsC.add(m);
    }
    for (let i = 0; i < Math.min(tubeD, 10); i++) {
      const m = createSeedMesh('ten', 0.48);
      m.position.set((i % 2 === 0 ? -0.09 : 0.09), Math.floor(i / 2) * 0.3, 0);
      tubeContentsD.add(m);
    }
    for (let i = 0; i < Math.min(tubeU, 14); i++) {
      const m = createSeedMesh('unit', 0.52);
      const col = i % 3;
      const row = Math.floor(i / 3);
      m.position.set((col - 1) * 0.14, row * 0.24, ((i % 2) - 0.5) * 0.1);
      tubeContentsU.add(m);
    }

    (machineCrystal.material as THREE.MeshStandardMaterial).emissive.setHex(unlocked ? 0xfbbf24 : 0x0284c7);
    (machineCrystal.material as THREE.MeshStandardMaterial).emissiveIntensity = unlocked ? 1.25 : 0.45;
    machineGlow.color.setHex(unlocked ? 0xfde047 : 0xffcf6b);
    machineGlow.intensity = unlocked ? 2.4 : 1.5;
  };

  const updateGateVisuals = (openProgress: number, unlocked: boolean) => {
    const slide = openProgress * 2.15;
    gateLeftDoor.position.x = -1.18 - slide;
    gateRightDoor.position.x = 1.18 + slide;
    gateGears.forEach((gear, idx) => {
      gear.rotation.z = openProgress * Math.PI * 2.5 * (idx % 2 === 0 ? 1 : -1);
    });
    const relMat = gateReliefMesh.material as THREE.MeshStandardMaterial;
    relMat.emissive.setHex(unlocked ? 0xf59e0b : 0x000000);
    relMat.emissiveIntensity = unlocked ? 0.65 : 0;
  };

  const updateCelebration = (
    active: boolean,
    elapsed: number,
    dt: number,
    onBurst?: () => void,
  ) => {
    const targetBlend = active ? 1 : 0;
    celebrationBlend = THREE.MathUtils.damp(celebrationBlend, targetBlend, 2.2, dt);

    currentSky.copy(daySky).lerp(partySky, celebrationBlend);
    (scene.background as THREE.Color).copy(currentSky);
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(currentSky);
    }
    rayMat.opacity = 0.048 + celebrationBlend * 0.035;
    moteMat.color.setHex(celebrationBlend > 0.35 ? 0xfbbf24 : 0xfef08a);

    if (!active) {
      fwInst.visible = false;
      fwBurstTimer = 0;
      return;
    }

    fwInst.visible = true;
    if (active) {
      fwBurstTimer -= dt;
      if (fwBurstTimer <= 0) {
        fwBurstTimer = 0.85;
        onBurst?.();
        const originX = Math.sin(elapsed * 2.7) * 6.5;
        const originY = 5.8 + (fwSlot % 3) * 1.4;
        const originZ = -21.5 - (fwSlot % 2) * 3.5;
        const batchStart = (fwSlot % 3) * 40;
        fwSlot += 1;

        for (let j = 0; j < 40; j++) {
          const p = fwParticles[batchStart + j];
          const theta = (j / 40) * Math.PI * 2 + (j % 3) * 0.4;
          const phi = Math.acos(1 - 2 * ((j + 0.5) / 40));
          const speed = 3.8 + (j % 5) * 0.9;
          p.x = originX;
          p.y = originY;
          p.z = originZ;
          p.vx = Math.sin(phi) * Math.cos(theta) * speed;
          p.vy = Math.cos(phi) * speed + 1.5;
          p.vz = Math.sin(phi) * Math.sin(theta) * speed;
          p.life = 1.45;
          p.maxLife = 1.45;
        }
      }
    }

    for (let i = 0; i < fwCount; i++) {
      const p = fwParticles[i];
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 4.2 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const s = Math.max(0.01, (p.life / p.maxLife) * 1.35);
        fwPos.set(p.x, p.y, p.z);
        fwScale.setScalar(s);
      } else {
        fwPos.set(0, -60, 0);
        fwScale.setScalar(0.001);
      }
      fwMatrix.compose(fwPos, fwQuat, fwScale);
      fwInst.setMatrixAt(i, fwMatrix);
    }
    fwInst.instanceMatrix.needsUpdate = true;
  };

  return {
    seedMeshes,
    movingBranchMeshes,
    gateLeftDoor,
    gateRightDoor,
    gateGears,
    gateReliefMesh,
    machineCrystal,
    tubeContentsC,
    tubeContentsD,
    tubeContentsU,
    moteInstanced,
    moteData,
    updateMachineVisuals,
    updateGateVisuals,
    updateCelebration,
  };
}
