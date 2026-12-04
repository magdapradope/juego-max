import * as THREE from 'three';
import { createForestAnimals, createRiverLogMesh, type ForestAnimalRig } from './characters3d';
import { RIVER_PLATFORMS } from './level2Rules';
import type { GameTextureSet } from './textures';
import type { RiverLogItem } from './types';

export interface RiverWorldHandles {
  logMeshes: Map<string, THREE.Group>;
  totemGroup: THREE.Group;
  totemReliefMesh: THREE.Mesh;
  placedBadgeGroup: THREE.Group;
  caveBarrier: THREE.Group;
  cavePortalLight: THREE.PointLight;
  brokenBridgeGroup: THREE.Group;
  repairedBridgeGroup: THREE.Group;
  scaleCrystal: THREE.Mesh;
  gearWheel: THREE.Group;
  hopperLogsL: THREE.Group;
  hopperLogsR: THREE.Group;
  forestAnimals: ForestAnimalRig[];
  moteInstanced: THREE.InstancedMesh;
  moteData: Float32Array;
  updateWaterFlow: (dt: number, elapsed: number) => void;
  updateAddingMachineVisuals: (
    warehouseLoaded: boolean,
    riverLoaded: boolean,
    resultC: number | null,
    resultD: number | null,
    resultU: number | null,
    unlocked: boolean,
  ) => void;
  updateBridgeAndTotem: (bridgeBuilt: boolean, badgeInsertProgress: number) => void;
  updateAnimalsCrossing: (crossingProgress: number, elapsed: number, stormActive: boolean) => void;
  updateCelebration: (
    active: boolean,
    stormCleared: boolean,
    elapsed: number,
    dt: number,
    onBurst?: () => void,
  ) => void;
}

export function buildRiverWorld(
  scene: THREE.Scene,
  textures: GameTextureSet,
  logs: RiverLogItem[],
  isSoftwareGl: boolean,
): RiverWorldHandles {
  // Sad, overcast slate-gray storm lighting before rescue -> clears to warm golden sun
  const stormSky = new THREE.Color(0x3a4652);
  const sunnySky = new THREE.Color(0x69a3d9);
  scene.background = stormSky.clone();
  scene.fog = new THREE.FogExp2(0x43505c, 0.021);

  const hemiLight = new THREE.HemisphereLight(0x9fb0c2, 0x263228, 0.58);
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xbcd0e0, 0.72);
  sunLight.position.set(18, 25, 16);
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

  const rimLight = new THREE.DirectionalLight(0x88b4d8, 0.42);
  rimLight.position.set(-16, 14, -18);
  scene.add(rimLight);

  const scaleGlow = new THREE.PointLight(0xffcf6b, 1.45, 15, 1.8);
  scaleGlow.position.set(0, 2.8, 4.7);
  scene.add(scaleGlow);

  // Overcast storm cloud deck hovering high in the background
  const stormCloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0x52606e,
    roughness: 0.95,
    transparent: true,
    opacity: 0.9,
  });
  for (let i = 0; i < 12; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(2.8 + (i % 3) * 1.1, 10, 8), cloudMat);
    c.scale.set(1.9, 0.58, 1.25);
    c.position.set(-18 + i * 3.3, 12.8 + (i % 2) * 1.2, -22 - (i % 3) * 2.5);
    stormCloudGroup.add(c);
  }
  scene.add(stormCloudGroup);

  // 1. Riverbed Base & Dark Churning Storm River Current
  const riverBedMat = new THREE.MeshStandardMaterial({ color: 0x102736, roughness: 0.95 });
  const riverBed = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), riverBedMat);
  riverBed.rotation.x = -Math.PI / 2;
  riverBed.position.y = -0.95;
  scene.add(riverBed);

  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.waterRipple,
    color: 0x93aebf,
    roughness: 0.28,
    metalness: 0.14,
    transparent: true,
    opacity: 0.92,
  });
  const riverWater = new THREE.Mesh(new THREE.PlaneGeometry(90, 18), waterMat);
  riverWater.rotation.x = -Math.PI / 2;
  riverWater.position.set(0, -0.36, -3.2);
  scene.add(riverWater);

  // 2. Riverbank Materials
  const grassMat = new THREE.MeshStandardMaterial({
    map: textures.forestGrass,
    color: 0xc5d0c4,
    roughness: 0.92,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneFloor,
    bumpMap: textures.stoneBump,
    bumpScale: 0.035,
    color: 0xd9e0e5,
    roughness: 0.85,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodGrain,
    color: 0xffffff,
    roughness: 0.78,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4f3219, roughness: 0.85 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x5c666e, roughness: 0.9 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x426b36, roughness: 0.88 });

  // South Bank (-14..14, z: 3.3..18)
  const southBank = new THREE.Mesh(new THREE.BoxGeometry(44, 0.95, 16), grassMat);
  southBank.position.set(0, -0.475, 11.35);
  southBank.receiveShadow = true;
  scene.add(southBank);

  const southPlaza = new THREE.Mesh(new THREE.BoxGeometry(10, 0.06, 8), stoneMat);
  southPlaza.position.set(0, 0.01, 7.6);
  southPlaza.receiveShadow = true;
  scene.add(southPlaza);

  // North Bank (-14..14, z: -24..-9.8)
  const northBank = new THREE.Mesh(new THREE.BoxGeometry(44, 0.95, 15), grassMat);
  northBank.position.set(0, -0.475, -17.3);
  northBank.receiveShadow = true;
  scene.add(northBank);

  const northPlaza = new THREE.Mesh(new THREE.BoxGeometry(11, 0.06, 7.5), stoneMat);
  northPlaza.position.set(0, 0.01, -13.6);
  northPlaza.receiveShadow = true;
  scene.add(northPlaza);

  for (let rx = -13; rx <= 13; rx += 3.2) {
    const sRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 1), rockMat);
    sRock.scale.set(1.4, 0.55, 0.9);
    sRock.position.set(rx, -0.05, 3.25);
    const nRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 1), rockMat);
    nRock.scale.set(1.4, 0.55, 0.9);
    nRock.position.set(rx + 1.1, -0.05, -9.8);
    scene.add(sRock, nRock);
  }

  // 3. Docks, Stepping Boulders & Mossy River Islets
  RIVER_PLATFORMS.forEach((p) => {
    const w = p.maxX - p.minX;
    const d = p.maxZ - p.minZ;
    const cx = (p.minX + p.maxX) / 2;
    const cz = (p.minZ + p.maxZ) / 2;

    if (p.kind === 'dock') {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), woodMat);
      deck.position.set(cx, p.topY - 0.11, cz);
      deck.castShadow = true;
      deck.receiveShadow = true;
      scene.add(deck);
      [-w * 0.4, w * 0.4].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.0, 8), darkWoodMat);
        post.position.set(cx + px, 0.05, cz - d * 0.35);
        scene.add(post);
      });
    } else if (p.kind === 'rock') {
      const boulder = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.48, w * 0.56, p.topY + 0.65, 8), rockMat);
      boulder.position.set(cx, (p.topY - 0.65) / 2, cz);
      boulder.castShadow = true;
      boulder.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 0.12, d * 0.85), mossMat);
      cap.position.set(cx, p.topY - 0.05, cz);
      scene.add(boulder, cap);
    } else {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.5, w * 0.62, p.topY + 0.75, 10), rockMat);
      base.position.set(cx, (p.topY - 0.75) / 2, cz);
      base.receiveShadow = true;
      const grassTop = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, d), grassMat);
      grassTop.position.set(cx, p.topY - 0.09, cz);
      grassTop.receiveShadow = true;
      scene.add(base, grassTop);
    }
  });

  // 4. Broken Wooden Bridge (storm wreckage) & Repaired 433-Log Bridge
  const brokenBridgeGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const plankS = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.65), woodMat);
    plankS.position.set(i % 2 === 0 ? -0.15 : 0.18, 0.18 - i * 0.06, 2.7 - i * 0.75);
    plankS.rotation.x = i * 0.12;
    plankS.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
    brokenBridgeGroup.add(plankS);

    const plankN = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.65), woodMat);
    plankN.position.set(i % 2 === 0 ? 0.12 : -0.14, 0.16 - i * 0.06, -9.2 + i * 0.75);
    plankN.rotation.x = -i * 0.12;
    brokenBridgeGroup.add(plankN);
  }
  // Warning crossed planks blocking the broken south bridgehead while bridge is unbuilt
  const warnPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.35, 8), darkWoodMat);
  warnPostL.position.set(-1.6, 0.68, 3.25);
  const warnPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.35, 8), darkWoodMat);
  warnPostR.position.set(1.6, 0.68, 3.25);
  const warnCross = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.16, 0.14), woodMat);
  warnCross.position.set(0, 0.85, 3.25);
  warnCross.rotation.z = 0.09;
  brokenBridgeGroup.add(warnPostL, warnPostR, warnCross);
  scene.add(brokenBridgeGroup);

  const repairedBridgeGroup = new THREE.Group();
  repairedBridgeGroup.visible = false;
  const deckSpan = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 14.2), woodMat);
  deckSpan.position.set(0, 0.1, -3.3);
  deckSpan.receiveShadow = true;
  deckSpan.castShadow = true;
  repairedBridgeGroup.add(deckSpan);

  [-1.95, 1.95].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 14.2), darkWoodMat);
    rail.position.set(rx, 0.88, -3.3);
    repairedBridgeGroup.add(rail);
    for (let pz = 3.2; pz >= -9.6; pz -= 2.55) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.65, 8), darkWoodMat);
      post.position.set(rx, 0.15, pz);
      repairedBridgeGroup.add(post);
    }
  });
  scene.add(repairedBridgeGroup);

  // 5. Hunter's 125-Log Warehouse Stack at (6.2, 0, 6.2)
  const warehouseGrp = new THREE.Group();
  warehouseGrp.position.set(6.2, 0, 6.2);
  const shedDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 2.2), darkWoodMat);
  shedDeck.position.y = 0.125;
  warehouseGrp.add(shedDeck);
  const wh100 = createRiverLogMesh('hundred', 0.85);
  wh100.position.set(-0.55, 0.25, -0.35);
  warehouseGrp.add(wh100);
  for (let i = 0; i < 2; i++) {
    const wh10 = createRiverLogMesh('unit', 0.65);
    wh10.position.set(0.65, 0.25 + i * 0.25, -0.35);
    warehouseGrp.add(wh10);
  }
  for (let i = 0; i < 5; i++) {
    const wh1 = createRiverLogMesh('unit', 0.45);
    wh1.position.set(-0.75 + i * 0.35, 0.25, 0.55);
    warehouseGrp.add(wh1);
  }
  scene.add(warehouseGrp);

  // 6. Active Máquina Sumadora de Tolva y Engranajes at (0, 0, 4.7)
  // Replaces the passive 3-column CDU monument with an active log-feeding hopper & arithmetic gear console
  const scaleGrp = new THREE.Group();
  scaleGrp.position.set(0, 0, 4.7);
  scene.add(scaleGrp);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.65, roughness: 0.3 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.45, roughness: 0.45 });

  const machineBase = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.88, 1.55), darkWoodMat);
  machineBase.position.y = 0.44;
  machineBase.castShadow = true;
  machineBase.receiveShadow = true;
  scaleGrp.add(machineBase);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.12, 1.68), brassMat);
  rim.position.y = 0.9;
  scaleGrp.add(rim);

  // Central wooden mixing drum / barrel
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 1.35, 16), woodMat);
  drum.position.set(0, 1.62, -0.05);
  drum.castShadow = true;
  scaleGrp.add(drum);

  const drumBand = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.16, 16), brassMat);
  drumBand.position.set(0, 1.62, -0.05);
  scaleGrp.add(drumBand);

  // Left (125) & Right (308) diagonal log intake chutes feeding into the drum
  const hopperL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.9), woodMat);
  hopperL.position.set(-1.32, 1.48, -0.05);
  hopperL.rotation.z = -0.35;
  const hopperR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.9), woodMat);
  hopperR.position.set(1.32, 1.48, -0.05);
  hopperR.rotation.z = 0.35;
  scaleGrp.add(hopperL, hopperR);

  // Logs sitting inside Left & Right Hoppers once loaded
  const hopperLogsL = new THREE.Group();
  hopperLogsL.position.set(-1.35, 1.85, -0.05);
  const hl1 = createRiverLogMesh('hundred', 0.45);
  const hl2 = createRiverLogMesh('unit', 0.38);
  hl2.position.set(0.18, 0.25, 0);
  hopperLogsL.add(hl1, hl2);
  hopperLogsL.visible = false;
  scaleGrp.add(hopperLogsL);

  const hopperLogsR = new THREE.Group();
  hopperLogsR.position.set(1.35, 1.85, -0.05);
  const hr1 = createRiverLogMesh('hundred', 0.45);
  const hr2 = createRiverLogMesh('unit', 0.38);
  hr2.position.set(-0.18, 0.25, 0);
  hopperLogsR.add(hr1, hr2);
  hopperLogsR.visible = false;
  scaleGrp.add(hopperLogsR);

  // Rotating brass gear wheel on top right of machine
  const gearWheel = new THREE.Group();
  gearWheel.position.set(0, 2.38, -0.45);
  const gearHub = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 16), brassMat);
  gearHub.rotation.x = Math.PI / 2;
  gearWheel.add(gearHub);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.16), ironMat);
    tooth.position.set(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0);
    tooth.rotation.z = a;
    gearWheel.add(tooth);
  }
  scaleGrp.add(gearWheel);

  // Front Dynamic Arithmetic Chalkboard CanvasTexture (125 + 308 = ???)
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 512;
  boardCanvas.height = 192;
  const boardCtx = boardCanvas.getContext('2d')!;
  const boardTexture = new THREE.CanvasTexture(boardCanvas);
  boardTexture.colorSpace = THREE.SRGBColorSpace;

  const drawBoard = (text: string, solved: boolean) => {
    boardCtx.fillStyle = '#131d27';
    boardCtx.fillRect(0, 0, 512, 192);
    boardCtx.strokeStyle = solved ? '#fbbf24' : '#38bdf8';
    boardCtx.lineWidth = 10;
    boardCtx.strokeRect(8, 8, 496, 176);
    boardCtx.fillStyle = '#94a3b8';
    boardCtx.font = 'bold 26px sans-serif';
    boardCtx.textAlign = 'center';
    boardCtx.fillText('MÁQUINA SUMADORA', 256, 52);
    boardCtx.fillStyle = solved ? '#fde047' : '#f8fafc';
    boardCtx.font = 'bold 56px monospace';
    boardCtx.fillText(text, 256, 134);
    boardTexture.needsUpdate = true;
  };
  drawBoard('125 + 308 = ?', false);

  const boardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 0.86),
    new THREE.MeshStandardMaterial({ map: boardTexture, color: 0xffffff, roughness: 0.4 }),
  );
  boardMesh.position.set(0, 0.48, 0.79);
  scaleGrp.add(boardMesh);

  const scaleCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    }),
  );
  scaleCrystal.position.set(0, 3.25, 0);
  scaleGrp.add(scaleCrystal);

  // 7. Tótem de Piedra at North-West Bridgehead (-2.85, 0, -10.8)
  // Facing south (+z) so Max walks across the newly built bridge directly up to the Totem!
  const totemGroup = new THREE.Group();
  totemGroup.position.set(-2.85, 0, -10.8);
  scene.add(totemGroup);

  const totemStoneMat = new THREE.MeshStandardMaterial({ color: 0x525a63, roughness: 0.88 });
  const totemMonolith = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.3, 1.3), totemStoneMat);
  totemMonolith.position.y = 1.65;
  totemMonolith.castShadow = true;
  totemGroup.add(totemMonolith);

  const totemCap = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.28, 1.48), totemStoneMat);
  totemCap.position.y = 3.4;
  totemGroup.add(totemCap);

  const totemReliefMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.14, 24),
    new THREE.MeshStandardMaterial({
      map: textures.totemRelief,
      color: 0xffffff,
      emissive: 0x000000,
      roughness: 0.45,
    }),
  );
  totemReliefMesh.rotation.x = Math.PI / 2;
  totemReliefMesh.position.set(0, 1.9, 0.68);
  totemGroup.add(totemReliefMesh);

  // 3D Gleaming Golden Insignia Mesh that visibly moves from Max into the Totem socket
  const placedBadgeGroup = new THREE.Group();
  placedBadgeGroup.visible = false;
  const badgeDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.1, 24),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      metalness: 0.5,
      roughness: 0.22,
    }),
  );
  badgeDisc.rotation.x = Math.PI / 2;
  const badgeGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.0,
      roughness: 0.15,
    }),
  );
  badgeGem.position.z = 0.08;
  placedBadgeGroup.add(badgeDisc, badgeGem);
  placedBadgeGroup.position.set(-2.85, 1.9, -10.0);
  scene.add(placedBadgeGroup);

  // Canyon cliff walls enclosing the entire back & flanks of the North Shore so animals are visibly isolated
  const cliffBack = new THREE.Mesh(new THREE.BoxGeometry(36, 6.2, 3.0), totemStoneMat);
  cliffBack.position.set(0, 2.9, -14.5);
  cliffBack.receiveShadow = true;
  const cliffWest = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 5.5), totemStoneMat);
  cliffWest.position.set(-9.7, 2.2, -12.0);
  const cliffEast = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.8, 5.5), totemStoneMat);
  cliffEast.position.set(9.8, 2.2, -12.0);
  scene.add(cliffBack, cliffWest, cliffEast);

  // Wooden refuge railing separating the north-east animal ledge from the Totem bridgehead plaza (opens when rescued)
  const refugeSideRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 3.2), darkWoodMat);
  refugeSideRail.position.set(0.85, 0.52, -11.3);
  const refugeFrontGate = new THREE.Group();
  refugeFrontGate.position.set(0.85, 0, -9.85);
  const gateRail = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.16, 0.14), woodMat);
  gateRail.position.set(1.85, 0.72, 0);
  const gatePost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.15, 8), darkWoodMat);
  gatePost.position.set(3.7, 0.56, 0);
  refugeFrontGate.add(gateRail, gatePost);
  scene.add(refugeSideRail, refugeFrontGate);

  // Glowing Mist & Cave Archway flush against the north cliff behind bridge
  const caveBarrier = new THREE.Group();
  caveBarrier.position.set(0, 0, -13.2);
  const caveLeft = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.2, 2.0), totemStoneMat);
  caveLeft.position.set(-2.9, 2.6, 0);
  const caveRight = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5.2, 2.0), totemStoneMat);
  caveRight.position.set(2.9, 2.6, 0);
  const caveArch = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.6, 2.2), totemStoneMat);
  caveArch.position.set(0, 5.6, 0);
  caveBarrier.add(caveLeft, caveRight, caveArch);
  scene.add(caveBarrier);

  const cavePortalLight = new THREE.PointLight(0x38bdf8, 0.8, 16, 1.6);
  cavePortalLight.position.set(0, 2.6, -12.2);
  scene.add(cavePortalLight);

  // 8. 5 Trapped Forest Animals on North Bank (cross bridge when rescued!)
  const forestAnimals = createForestAnimals(textures);
  forestAnimals.forEach((a) => {
    a.root.rotation.y = 0.1; // Facing south (+z) toward Max & broken bridge
    scene.add(a.root);
  });

  // 9. Surrounding Forest Trees & Boulders
  const treeCount = 34;
  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.5, 4.5, 8);
  trunkGeo.translate(0, 2.25, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x54341c, roughness: 0.9 });
  const canopyGeo = new THREE.ConeGeometry(2.5, 5.2, 9);
  canopyGeo.translate(0, 5.6, 0);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const side = i < treeCount / 2 ? 1 : -1;
    const idx = i % (treeCount / 2);
    const tx = -18 + idx * 2.4;
    const tz = side > 0 ? 15.2 + (i % 4) * 1.4 : -19.5 - (i % 4) * 1.3;
    dummy.position.set(tx, 0, tz);
    dummy.rotation.y = i * 0.7;
    dummy.scale.setScalar(0.9 + (i % 4) * 0.14);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    canopyInst.setMatrixAt(i, dummy.matrix);
    tint.setHSL(0.31 + (i % 3) * 0.015, 0.36, 0.19 + (i % 3) * 0.03);
    canopyInst.setColorAt(i, tint);
  }
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  scene.add(trunkInst, canopyInst);

  [
    [-12.4, 9.8],
    [12.2, 9.6],
    [-4.2, -15.4],
    [4.2, -15.4],
  ].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), rockMat);
    b.scale.set(1.1, 0.85, 1.1);
    b.position.set(bx, 0.55, bz);
    b.castShadow = !isSoftwareGl;
    scene.add(b);
  });

  // 10. Storm Rain Streaks (dense rainy atmosphere until rescue clears the sky)
  const moteCount = 260;
  const moteGeo = new THREE.BoxGeometry(0.032, 0.68, 0.032);
  const moteMat = new THREE.MeshBasicMaterial({ color: 0xcbe4f9, transparent: true, opacity: 0.68 });
  const moteInstanced = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  moteInstanced.frustumCulled = false;
  const moteData = new Float32Array(moteCount * 4);
  for (let i = 0; i < moteCount; i++) {
    moteData[i * 4 + 0] = Math.sin(i * 3.7) * 14.5;
    moteData[i * 4 + 1] = (i * 0.43) % 9.5;
    moteData[i * 4 + 2] = -13 + ((i * 1.13) % 26);
    moteData[i * 4 + 3] = i * 0.55;
  }
  scene.add(moteInstanced);

  // 11. Collectible 308 River Logs (3 Bundles of 100 + 8 Single Logs)
  const logMeshes = new Map<string, THREE.Group>();
  logs.forEach((log) => {
    const grp = new THREE.Group();
    grp.position.set(log.x, log.y, log.z);

    const visual = createRiverLogMesh(log.kind, log.kind === 'hundred' ? 1.5 : 1.15);
    grp.add(visual);

    const beaconColor = log.kind === 'hundred' ? 0xf59e0b : 0x38bdf8;
    const ringRadius = log.kind === 'hundred' ? 0.92 : 0.54;
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(ringRadius * 0.76, ringRadius, 24),
      new THREE.MeshBasicMaterial({
        color: beaconColor,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.05;
    grp.add(beaconRing);

    const beamHeight = log.kind === 'hundred' ? 2.6 : 1.5;
    const beaconBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(ringRadius * 0.24, ringRadius * 0.5, beamHeight, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: beaconColor,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    beaconBeam.position.y = beamHeight * 0.5 + 0.06;
    grp.add(beaconBeam);

    scene.add(grp);
    logMeshes.set(log.id, grp);
  });

  // 12. Victory Fireworks Particle Pool
  const fwCount = 120;
  const fwGeo = new THREE.SphereGeometry(0.14, 8, 6);
  const fwMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const fwInst = new THREE.InstancedMesh(fwGeo, fwMat, fwCount);
  fwInst.frustumCulled = false;
  fwInst.visible = false;
  scene.add(fwInst);

  interface FwParticle {
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
  }
  const fwParticles: FwParticle[] = Array.from({ length: fwCount }, () => ({
    x: 0,
    y: -50,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
    maxLife: 1,
  }));
  const fwColors = [0xfde047, 0x38bdf8, 0x34d399, 0xfb923c, 0xe879f9];
  for (let i = 0; i < fwCount; i++) {
    tint.setHex(fwColors[i % fwColors.length]);
    fwInst.setColorAt(i, tint);
  }
  if (fwInst.instanceColor) fwInst.instanceColor.needsUpdate = true;

  let fwBurstTimer = 0;
  let fwSlot = 0;
  let clearBlend = 0;
  let machineSpinSpeed = 0.25;
  const currentSky = new THREE.Color();
  const fwMatrix = new THREE.Matrix4();
  const fwPos = new THREE.Vector3();
  const fwQuat = new THREE.Quaternion();
  const fwScale = new THREE.Vector3();

  const updateWaterFlow = (dt: number, elapsed: number) => {
    textures.waterRipple.offset.x = (elapsed * 0.18) % 1;
    textures.waterRipple.offset.y = Math.sin(elapsed * 0.7) * 0.04;
    scaleCrystal.rotation.y = elapsed * 0.85;
    gearWheel.rotation.z += dt * machineSpinSpeed;
  };

  const updateAddingMachineVisuals = (
    warehouseLoaded: boolean,
    riverLoaded: boolean,
    resultC: number | null,
    resultD: number | null,
    resultU: number | null,
    unlocked: boolean,
  ) => {
    hopperLogsL.visible = warehouseLoaded;
    hopperLogsR.visible = riverLoaded;
    machineSpinSpeed = unlocked ? 1.8 : warehouseLoaded && riverLoaded ? 0.9 : 0.25;

    const cStr = resultC !== null ? String(resultC) : '?';
    const dStr = resultD !== null ? String(resultD) : '?';
    const uStr = resultU !== null ? String(resultU) : '?';
    const sumStr = resultC === null && resultD === null && resultU === null ? '?' : `${cStr}${dStr}${uStr}`;
    drawBoard(`125 + 308 = ${sumStr}`, unlocked);

    (scaleCrystal.material as THREE.MeshStandardMaterial).emissive.setHex(
      unlocked ? 0xfbbf24 : 0x0284c7,
    );
    scaleGlow.intensity = unlocked ? 2.5 : 1.45;
  };

  const updateBridgeAndTotem = (bridgeBuilt: boolean, badgeInsertProgress: number) => {
    brokenBridgeGroup.visible = !bridgeBuilt;
    repairedBridgeGroup.visible = bridgeBuilt;

    const relMat = totemReliefMesh.material as THREE.MeshStandardMaterial;
    relMat.emissive.setHex(
      badgeInsertProgress > 0.15 ? 0xfbbf24 : bridgeBuilt ? 0x38bdf8 : 0x000000,
    );
    relMat.emissiveIntensity = badgeInsertProgress > 0.15 ? 1.25 : bridgeBuilt ? 0.65 : 0;

    if (badgeInsertProgress > 0.01) {
      placedBadgeGroup.visible = true;
      const t = Math.min(1, badgeInsertProgress * 2.2); // Completes insertion in first half
      const ease = 1 - Math.pow(1 - t, 3);
      placedBadgeGroup.position.set(
        THREE.MathUtils.lerp(-2.2, -2.85, ease),
        THREE.MathUtils.lerp(1.15, 1.9, ease) + Math.sin(t * Math.PI) * 0.45,
        THREE.MathUtils.lerp(-8.8, -10.05, ease),
      );
      placedBadgeGroup.rotation.y = (1 - ease) * Math.PI * 2;
      placedBadgeGroup.scale.setScalar(0.85 + ease * 0.15);
    } else {
      placedBadgeGroup.visible = false;
    }

    cavePortalLight.intensity = 0.8 + badgeInsertProgress * 2.6;
  };

  const updateAnimalsCrossing = (
    crossingProgress: number,
    elapsed: number,
    stormActive: boolean,
  ) => {
    // Retract the sanctuary refuge gate smoothly once the rescued animals start crossing
    refugeFrontGate.position.y = crossingProgress > 0.01 ? -1.35 : 0;

    forestAnimals.forEach((animal, idx) => {
      if (crossingProgress <= 0.01) {
        // Trapped anxiously on north riverbank
        animal.root.position.set(animal.startX, 0, animal.startZ);
        animal.root.rotation.y = 0.1 + Math.sin(elapsed * 1.4 + idx) * 0.08;
        animal.bodyPivot.position.y = Math.abs(Math.sin(elapsed * 2.2 + idx)) * (stormActive ? 0.015 : 0.03);
        animal.headGroup.rotation.x = stormActive ? 0.14 : 0;
        return;
      }

      // Stagger each animal slightly across the 433-log bridge
      const stagger = idx * 0.07;
      const localP = THREE.MathUtils.clamp((crossingProgress - stagger) / (1 - stagger * 0.8), 0, 1);

      // Path waypoints: step out clear of side rail (z -> -9.2) -> funnel onto bridge (x ~ -0.85..+0.4, z: -9.2 -> +3.6) -> fan out beside Hunter & Max
      let ax: number;
      let az: number;
      const bridgeLaneX = -0.85 + idx * 0.42;
      if (localP < 0.14) {
        const t = localP / 0.14;
        ax = animal.startX;
        az = THREE.MathUtils.lerp(animal.startZ, -9.2, t);
      } else if (localP < 0.28) {
        const t = (localP - 0.14) / 0.14;
        ax = THREE.MathUtils.lerp(animal.startX, bridgeLaneX, t);
        az = -9.2;
      } else if (localP < 0.78) {
        const t = (localP - 0.28) / 0.5;
        ax = bridgeLaneX;
        az = THREE.MathUtils.lerp(-9.2, 3.6, t);
      } else {
        const t = (localP - 0.78) / 0.22;
        ax = THREE.MathUtils.lerp(bridgeLaneX, animal.endX, t);
        az = THREE.MathUtils.lerp(3.6, animal.endZ, t);
      }

      const dx = ax - animal.root.position.x;
      const dz = az - animal.root.position.z;
      if (Math.hypot(dx, dz) > 0.002) {
        animal.root.rotation.y = Math.atan2(dx, dz);
      } else {
        animal.root.rotation.y = Math.PI * 0.85;
      }

      const onBridgeDeck = az > -10.2 && az < 3.6 ? 0.25 : 0;
      const gait = localP < 1 ? Math.abs(Math.sin(elapsed * (animal.hopMode ? 10 : 12) + idx)) : Math.abs(Math.sin(elapsed * 5 + idx)) * 0.4;
      const hopAmp = animal.hopMode ? 0.22 : 0.07;
      animal.root.position.set(ax, onBridgeDeck, az);
      animal.bodyPivot.position.y = gait * hopAmp;
      animal.headGroup.rotation.x = Math.sin(elapsed * 4 + idx) * 0.06;
    });
  };

  const updateCelebration = (
    active: boolean,
    stormCleared: boolean,
    elapsed: number,
    dt: number,
    onBurst?: () => void,
  ) => {
    const targetClear = stormCleared || active ? 1 : 0;
    clearBlend = THREE.MathUtils.damp(clearBlend, targetClear, 1.4, dt);

    currentSky.copy(stormSky).lerp(sunnySky, clearBlend);
    (scene.background as THREE.Color).copy(currentSky);
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(currentSky);
      scene.fog.density = THREE.MathUtils.lerp(0.021, 0.011, clearBlend);
    }

    sunLight.intensity = THREE.MathUtils.lerp(0.72, 1.55, clearBlend);
    sunLight.color.setHex(0xbcd0e0).lerp(new THREE.Color(0xffe0a3), clearBlend);
    hemiLight.intensity = THREE.MathUtils.lerp(0.58, 0.88, clearBlend);
    cloudMat.opacity = THREE.MathUtils.lerp(0.9, 0.08, clearBlend);
    stormCloudGroup.visible = clearBlend < 0.92;
    waterMat.color.setHex(0x93aebf).lerp(new THREE.Color(0xffffff), clearBlend);

    // Rain falls clearly while storm persists; fades away cleanly into calm sunlit mist when cleared
    moteInstanced.visible = clearBlend < 0.85;
    moteMat.opacity = (1 - clearBlend) * 0.72;

    if (!active) {
      fwInst.visible = false;
      fwBurstTimer = 0;
      return;
    }

    fwInst.visible = true;
    fwBurstTimer -= dt;
    if (fwBurstTimer <= 0) {
      fwBurstTimer = 0.85;
      onBurst?.();
      const originX = Math.sin(elapsed * 2.4) * 5.5;
      const originY = 5.4 + (fwSlot % 3) * 1.1;
      const originZ = -6.0 - (fwSlot % 2) * 3.5;
      const batchStart = (fwSlot % 3) * 40;
      fwSlot += 1;

      for (let j = 0; j < 40; j++) {
        const p = fwParticles[batchStart + j];
        const theta = (j / 40) * Math.PI * 2 + (j % 3) * 0.4;
        const phi = Math.acos(1 - 2 * ((j + 0.5) / 40));
        const speed = 3.8 + (j % 5) * 0.85;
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
    logMeshes,
    totemGroup,
    totemReliefMesh,
    placedBadgeGroup,
    caveBarrier,
    cavePortalLight,
    brokenBridgeGroup,
    repairedBridgeGroup,
    scaleCrystal,
    gearWheel,
    hopperLogsL,
    hopperLogsR,
    forestAnimals,
    moteInstanced,
    moteData,
    updateWaterFlow,
    updateAddingMachineVisuals,
    updateBridgeAndTotem,
    updateAnimalsCrossing,
    updateCelebration,
  };
}
