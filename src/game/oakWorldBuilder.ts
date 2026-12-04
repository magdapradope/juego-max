import * as THREE from 'three';
import {
  L5_ATRIUM_INNER_RADIUS,
  L5_MECHANISM_POS,
  L5_OAK_RADIUS,
  L5_PANTRY_POS,
  OAK_ELEVATORS,
  OAK_RAMPS,
  OAK_STATIONS,
  getHelicalStairSteps,
  getOakElevatorY,
  getOakFloorHoles,
} from './level5Rules';
import type { GameTextureSet } from './textures';
import type { OakElevatorId, OakElevatorState, OakRoundId, OakState } from './types';

export interface OakWorldHandles {
  updateWorldState: (
    oakState: OakState,
    elevators: Record<OakElevatorId, OakElevatorState>,
    stairGrowth: number,
    mechanismSpin: number,
    badgeInserted: boolean,
    elapsedSim: number,
    dt: number,
  ) => void;
  updateCelebration: (
    active: boolean,
    elapsedSim: number,
    dt: number,
    onBurst?: () => void,
  ) => void;
}

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3(1, 1, 1);

export function buildOakWorld(
  scene: THREE.Scene,
  textures: GameTextureSet,
  isSoftwareGl: boolean,
): OakWorldHandles {
  // Bright sunlit forest canopy visible above & through arched oak windows
  scene.background = new THREE.Color(0x9bdcff);
  scene.fog = new THREE.FogExp2(0xd8c39a, 0.014);

  const hemi = new THREE.HemisphereLight(0xfff8dc, 0x9b6b3b, 1.45);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffefc2, 1.65);
  sun.position.set(10, 24, 12);
  sun.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 45;
    sun.shadow.camera.left = -15;
    sun.shadow.camera.right = 15;
    sun.shadow.camera.top = 15;
    sun.shadow.camera.bottom = -15;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const heartGlow = new THREE.PointLight(0x38bdf8, 1.5, 18);
  heartGlow.position.set(0, 5.8, 1.4);
  scene.add(heartGlow);

  const warmPlinthLight = new THREE.PointLight(0xfbbf24, 1.6, 22);
  warmPlinthLight.position.set(0, 2.3, 6.2);
  scene.add(warmPlinthLight);

  const upperSunLight = new THREE.PointLight(0xfde68a, 1.4, 24);
  upperSunLight.position.set(0, 9.6, 3.2);
  scene.add(upperSunLight);

  // Materials
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x734625, roughness: 0.88, side: THREE.DoubleSide });
  const innerBarkMat = new THREE.MeshStandardMaterial({ color: 0xa06436, roughness: 0.84, side: THREE.BackSide });
  const woodFloorTex = textures.woodGrain.clone();
  woodFloorTex.needsUpdate = true;
  woodFloorTex.repeat.set(6, 6);
  const woodFloorMat = new THREE.MeshStandardMaterial({
    map: woodFloorTex,
    color: 0xf2cfa0,
    roughness: 0.72,
  });
  const deckWoodTex = textures.woodGrain.clone();
  deckWoodTex.needsUpdate = true;
  deckWoodTex.wrapS = THREE.RepeatWrapping;
  deckWoodTex.wrapT = THREE.RepeatWrapping;
  deckWoodTex.repeat.set(0.28, 0.28);
  const deckPlankMat = new THREE.MeshStandardMaterial({
    map: deckWoodTex,
    color: 0xe8b978,
    roughness: 0.7,
  });
  const plankMat = new THREE.MeshStandardMaterial({
    map: textures.woodGrain,
    color: 0xe6b472,
    roughness: 0.7,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x8c5528, roughness: 0.78 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.72 });
  const brightLeafMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.65 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd69e2e, roughness: 0.7 });
  const bannerMat = new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.65, side: THREE.DoubleSide });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.45 });

  // 1. Hollow Great Oak Ground, Enclosing Lower Bark Wall (Floors 1-3) & Open-Air Floor 4 Terrace
  const groundDisc = new THREE.Mesh(new THREE.CircleGeometry(L5_OAK_RADIUS + 0.8, 40), woodFloorMat);
  groundDisc.rotation.x = -Math.PI / 2;
  groundDisc.position.y = -0.01;
  groundDisc.receiveShadow = true;
  scene.add(groundDisc);

  // Cap closed perimeter bark wall at Floor 4 balustrade height (y = 10.45) so Floor 4 opens to sky & treetops
  const barkWall = new THREE.Mesh(
    new THREE.CylinderGeometry(L5_OAK_RADIUS + 0.85, L5_OAK_RADIUS + 1.2, 10.6, 36, 1, true),
    innerBarkMat,
  );
  barkWall.position.y = 5.25;
  scene.add(barkWall);

  // Low honey-wood perimeter balustrade on Floor 4 (y = 9.6..10.42)
  const topPerimeterRail = new THREE.Mesh(
    new THREE.TorusGeometry(L5_OAK_RADIUS + 0.35, 0.085, 8, 40),
    plankMat,
  );
  topPerimeterRail.rotation.x = Math.PI / 2;
  topPerimeterRail.position.y = 10.42;
  scene.add(topPerimeterRail);

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.84, 6), darkWoodMat);
    post.position.set(
      Math.cos(a) * (L5_OAK_RADIUS + 0.35),
      9.6 + 0.42,
      Math.sin(a) * (L5_OAK_RADIUS + 0.35),
    );
    scene.add(post);
  }

  // Exterior sunny canopy foliage ring at top of oak + distant forest treetops visible from Floor 4
  const canopyRing = new THREE.Mesh(
    new THREE.TorusGeometry(L5_OAK_RADIUS + 0.6, 2.2, 10, 32),
    brightLeafMat,
  );
  canopyRing.rotation.x = Math.PI / 2;
  canopyRing.position.y = 15.6;
  scene.add(canopyRing);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const dist = 23 + (i % 3) * 3.5;
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(3.4 + (i % 2) * 1.1, 1),
      i % 2 === 0 ? brightLeafMat : leafMat,
    );
    crown.position.set(Math.cos(a) * dist, 7.5 + (i % 3) * 1.8, Math.sin(a) * dist);
    scene.add(crown);
  }

  // Structural vertical tree ribs & arched sunlit windows (Floors 2-3; Floor 4 is open-air!)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx = Math.cos(angle) * (L5_OAK_RADIUS + 0.42);
    const rz = Math.sin(angle) * (L5_OAK_RADIUS + 0.42);
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 16.0, 8), barkMat);
    rib.position.set(rx, 8.0, rz);
    scene.add(rib);

    const winAngle = angle + Math.PI / 8;
    [4.9, 8.1].forEach((wy) => {
      const winGrp = new THREE.Group();
      winGrp.position.set(
        Math.cos(winAngle) * (L5_OAK_RADIUS + 0.55),
        wy,
        Math.sin(winAngle) * (L5_OAK_RADIUS + 0.55),
      );
      winGrp.lookAt(0, wy, 0);
      const skyPane = new THREE.Mesh(
        new THREE.CircleGeometry(1.05, 14, 0, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0xbfe9ff }),
      );
      const lowerPane = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 1.3),
        new THREE.MeshBasicMaterial({ color: 0x99e0b5 }),
      );
      lowerPane.position.y = -0.65;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.18), darkWoodMat);
      frame.position.y = -1.3;
      winGrp.add(skyPane, lowerPane, frame);
      scene.add(winGrp);
    });
  }

  // Warm hanging lanterns around the hollow interior
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lanternY = i % 2 === 0 ? 2.6 : 5.8;
    const lGrp = new THREE.Group();
    lGrp.position.set(Math.cos(a) * 10.6, lanternY, Math.sin(a) * 10.6);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
      }),
    );
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 8), darkWoodMat);
    cap.position.y = 0.2;
    lGrp.add(bulb, cap);
    scene.add(lGrp);
  }

  // 2. Multi-Story Balcony Walkways (Floors 2, 3, 4) with Real Shaft/Stairwell Cutouts & Atrium Railings
  const floorNums: Array<2 | 3 | 4> = [2, 3, 4];
  floorNums.forEach((floorNum) => {
    const fy = floorNum === 2 ? 3.2 : floorNum === 3 ? 6.4 : 9.6;
    const deckShape = new THREE.Shape();
    deckShape.absarc(0, 0, L5_OAK_RADIUS + 0.7, 0, Math.PI * 2, false);

    const atriumHole = new THREE.Path();
    atriumHole.absarc(0, 0, L5_ATRIUM_INNER_RADIUS - 0.08, 0, Math.PI * 2, true);
    deckShape.holes.push(atriumHole);

    // Rotation -PI/2 around X maps shape (sx, sy) -> world (sx, -sy), so sy = -worldZ
    const holes = getOakFloorHoles(floorNum);
    holes.forEach((h) => {
      const rectHole = new THREE.Path();
      rectHole.moveTo(h.minX, -h.maxZ);
      rectHole.lineTo(h.minX, -h.minZ);
      rectHole.lineTo(h.maxX, -h.minZ);
      rectHole.lineTo(h.maxX, -h.maxZ);
      rectHole.closePath();
      deckShape.holes.push(rectHole);

      // Timber collar trim around each elevator/stairwell opening
      const cx = (h.minX + h.maxX) * 0.5;
      const cz = (h.minZ + h.maxZ) * 0.5;
      const hw = h.maxX - h.minX;
      const hd = h.maxZ - h.minZ;
      const trimN = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.18, 0.1, 0.1), darkWoodMat);
      trimN.position.set(cx, fy + 0.03, h.minZ);
      const trimS = trimN.clone();
      trimS.position.z = h.maxZ;
      const trimW = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, hd + 0.18), darkWoodMat);
      trimW.position.set(h.minX, fy + 0.03, cz);
      const trimE = trimW.clone();
      trimE.position.x = h.maxX;
      scene.add(trimN, trimS, trimW, trimE);
    });

    const extrudedDeckGeo = new THREE.ExtrudeGeometry(deckShape, {
      depth: 0.16,
      bevelEnabled: false,
      curveSegments: 36,
    });
    const deckMesh = new THREE.Mesh(extrudedDeckGeo, deckPlankMat);
    deckMesh.rotation.x = -Math.PI / 2;
    deckMesh.position.y = fy - 0.16;
    deckMesh.receiveShadow = true;
    scene.add(deckMesh);

    const deckRim = new THREE.Mesh(
      new THREE.TorusGeometry(L5_ATRIUM_INNER_RADIUS, 0.16, 8, 40),
      darkWoodMat,
    );
    deckRim.rotation.x = Math.PI / 2;
    deckRim.position.y = fy - 0.08;
    scene.add(deckRim);

    const handrail = new THREE.Mesh(
      new THREE.TorusGeometry(L5_ATRIUM_INNER_RADIUS, 0.075, 8, 40),
      plankMat,
    );
    handrail.rotation.x = Math.PI / 2;
    handrail.position.y = fy + 0.78;
    scene.add(handrail);

    // Baluster posts around the atrium railing
    for (let p = 0; p < 16; p++) {
      const a = (p / 16) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.82, 6), darkWoodMat);
      post.position.set(
        Math.cos(a) * L5_ATRIUM_INNER_RADIUS,
        fy + 0.39,
        Math.sin(a) * L5_ATRIUM_INNER_RADIUS,
      );
      scene.add(post);
    }
  });

  // 3. Central Monumental Oak Heart Column, Purple Banner, Glowing Heart Crystal, & Central Oak Mechanism
  const trunkGroup = new THREE.Group();
  trunkGroup.position.set(0, 0, -0.4);
  scene.add(trunkGroup);

  const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.35, 14.5, 18), barkMat);
  mainTrunk.position.y = 7.25;
  mainTrunk.castShadow = true;
  trunkGroup.add(mainTrunk);

  // Mid-height observation ring & glowing cyan Heart Crystal matching reference artwork
  const crystalBalcony = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 1.95, 0.32, 20), plankMat);
  crystalBalcony.position.y = 4.25;
  trunkGroup.add(crystalBalcony);

  const heartCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.92, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.2,
    }),
  );
  heartCrystal.scale.set(0.95, 1.38, 0.58);
  heartCrystal.position.set(0, 5.85, 1.55);
  trunkGroup.add(heartCrystal);

  // Purple royal oak banner positioned cleanly above the arched doorway below crystal balcony
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.05), bannerMat);
  banner.position.set(0, 4.95, 2.02);
  const bannerEmblem = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 14),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45 }),
  );
  bannerEmblem.position.set(0, 4.98, 2.04);
  trunkGroup.add(banner, bannerEmblem);

  // Grand Arched "PUERTA DEL ÁRBOL MILENARIO" carved on south trunk face (facing +Z toward spawn)
  const oakDoorGroup = new THREE.Group();
  oakDoorGroup.position.set(0, 0, 2.38);
  trunkGroup.add(oakDoorGroup);

  const doorStoneFrameMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.65 });
  const doorPortalGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const doorLeafMat = new THREE.MeshStandardMaterial({
    map: textures.woodGrain,
    color: 0xb46927,
    roughness: 0.55,
  });
  const doorRuneMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.55,
    roughness: 0.28,
  });

  // Inner luminous portal backdrop (revealed when the double doors swing open)
  const portalInnerBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(1.76, 2.45),
    doorPortalGlowMat,
  );
  portalInnerBackdrop.position.set(0, 1.24, -0.06);
  oakDoorGroup.add(portalInnerBackdrop);

  // Carved stone & golden-oak jambs and arch crown
  [-0.98, 0.98].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.48, 0.34), doorStoneFrameMat);
    jamb.position.set(jx, 1.24, 0.04);
    const jambCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.38), brassMat);
    jambCap.position.set(jx, 2.5, 0.05);
    oakDoorGroup.add(jamb, jambCap);
  });
  const archLintel = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.34, 0.38), darkWoodMat);
  archLintel.position.set(0, 2.66, 0.05);
  const archTopGold = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.1, 8, 22, Math.PI),
    brassMat,
  );
  archTopGold.position.set(0, 2.88, 0.12);
  oakDoorGroup.add(archLintel, archTopGold);

  // Hinged left & right carved wooden double doors
  const doorLeftPivot = new THREE.Group();
  doorLeftPivot.position.set(-0.86, 0, 0.04);
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.44, 0.12), doorLeafMat);
  leftLeaf.position.set(0.42, 1.22, 0);
  const leftCrossTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.15), brassMat);
  leftCrossTop.position.set(0.42, 1.92, 0.01);
  const leftCrossBot = leftCrossTop.clone();
  leftCrossBot.position.y = 0.52;
  const leftRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 14), brassMat);
  leftRing.position.set(0.72, 1.18, 0.09);
  doorLeftPivot.add(leftLeaf, leftCrossTop, leftCrossBot, leftRing);

  const doorRightPivot = new THREE.Group();
  doorRightPivot.position.set(0.86, 0, 0.04);
  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.44, 0.12), doorLeafMat);
  rightLeaf.position.set(-0.42, 1.22, 0);
  const rightCrossTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.15), brassMat);
  rightCrossTop.position.set(-0.42, 1.92, 0.01);
  const rightCrossBot = rightCrossTop.clone();
  rightCrossBot.position.y = 0.52;
  const rightRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 14), brassMat);
  rightRing.position.set(-0.72, 1.18, 0.09);
  doorRightPivot.add(rightLeaf, rightCrossTop, rightCrossBot, rightRing);

  // Center glowing rune medallion mounted across door seam
  const doorSlotMedallion = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.055, 8, 20),
    doorRuneMat,
  );
  doorSlotMedallion.position.set(0, 1.42, 0.13);
  oakDoorGroup.add(doorLeftPivot, doorRightPivot, doorSlotMedallion);

  // Carved signboard directly above the Puerta del Árbol Milenario
  const doorSignCanvas = document.createElement('canvas');
  doorSignCanvas.width = 640;
  doorSignCanvas.height = 176;
  const dctx = doorSignCanvas.getContext('2d');
  if (dctx) {
    dctx.fillStyle = '#24160b';
    dctx.fillRect(0, 0, 640, 176);
    dctx.strokeStyle = '#fbbf24';
    dctx.lineWidth = 10;
    dctx.strokeRect(8, 8, 624, 160);
    dctx.fillStyle = '#fde047';
    dctx.font = 'bold 40px sans-serif';
    dctx.textAlign = 'center';
    dctx.textBaseline = 'middle';
    dctx.fillText('PUERTA DEL ÁRBOL MILENARIO', 320, 60);
    dctx.fillStyle = '#6ee7b7';
    dctx.font = 'bold 31px sans-serif';
    dctx.fillText('COLOCA AQUÍ TU INSIGNIA [E]', 320, 118);
  }
  const doorSignMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(doorSignCanvas),
  });
  const doorSignBoard = new THREE.Group();
  const doorSignBack = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.5, 0.08), darkWoodMat);
  const doorSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 0.46), doorSignMat);
  doorSignMesh.position.z = 0.045;
  doorSignBoard.add(doorSignBack, doorSignMesh);
  doorSignBoard.position.set(0, 2.68, 0.26);
  oakDoorGroup.add(doorSignBoard);

  // Central Oak Mechanism Pedestal at L5_MECHANISM_POS (0, 0, 2.6) directly in front of the Puerta del Árbol Milenario
  const mechGroup = new THREE.Group();
  mechGroup.position.set(L5_MECHANISM_POS.x, 0, L5_MECHANISM_POS.z);
  scene.add(mechGroup);

  const mechBeaconRingMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
  });
  const mechBeaconRing = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.48, 28), mechBeaconRingMat);
  mechBeaconRing.rotation.x = -Math.PI / 2;
  mechBeaconRing.position.y = 0.03;
  const mechBeaconBeamMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mechBeaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.85, 3.4, 16, 1, true),
    mechBeaconBeamMat,
  );
  mechBeaconBeam.position.y = 1.7;

  const mechStep = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.42, 0.18, 18), darkWoodMat);
  mechStep.position.y = 0.09;
  const mechColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 1.15, 14), stoneMat);
  mechColumn.position.y = 0.72;
  const mechGear = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.08, 8, 16), brassMat);
  mechGear.position.set(0, 1.32, 0);
  mechGear.rotation.x = Math.PI / 2;
  const mechSocketMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.2,
    roughness: 0.25,
  });
  const mechSocket = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mechSocketMat);
  mechSocket.position.set(0, 1.52, 0);
  const mechBadgeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x10b981,
      emissiveIntensity: 0.75,
      metalness: 0.4,
      roughness: 0.2,
    }),
  );
  mechBadgeMesh.position.set(0, 1.55, 0.12);
  mechBadgeMesh.rotation.x = Math.PI / 2;
  mechBadgeMesh.visible = false;
  mechGroup.add(
    mechBeaconRing,
    mechBeaconBeam,
    mechStep,
    mechColumn,
    mechGear,
    mechSocket,
    mechBadgeMesh,
  );

  // 4. Simba's Ground-Floor Carpentry Props (planks, stones, rope, tool crate, checklist board)
  const buildCarpentryCluster = (cx: number, cz: number) => {
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    for (let i = 0; i < 4; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.28), plankMat);
      plank.position.set(0, 0.06 + i * 0.13, (i % 2) * 0.12 - 0.15);
      plank.rotation.y = (i - 1) * 0.08;
      g.add(plank);
    }
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.54), darkWoodMat);
    crate.position.set(-0.65, 0.22, 0.28);
    const stoneBlock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), stoneMat);
    stoneBlock.position.set(0.65, 0.24, 0.25);
    const ropeCoil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 8, 16), ropeMat);
    ropeCoil.rotation.x = Math.PI / 2;
    ropeCoil.position.set(0.1, 0.6, -0.05);
    g.add(crate, stoneBlock, ropeCoil);
    scene.add(g);
  };
  buildCarpentryCluster(4.9, 7.6);
  buildCarpentryCluster(-5.4, 7.4);

  // 5. 3 Working Rope-and-Pulley Montacargas
  const elevatorVisuals = new Map<
    OakElevatorId,
    {
      cage: THREE.Group;
      pulleyTop: THREE.Mesh;
      beaconMat: THREE.MeshStandardMaterial;
      ropeL: THREE.Mesh;
      ropeR: THREE.Mesh;
      topY: number;
    }
  >();

  OAK_ELEVATORS.forEach((spec) => {
    const cx = (spec.minX + spec.maxX) * 0.5;
    const cz = (spec.minZ + spec.maxZ) * 0.5;
    const elevRoot = new THREE.Group();
    elevRoot.position.set(cx, 0, cz);
    scene.add(elevRoot);

    const frameHeight = spec.topY + 2.3;
    [
      [-1.22, -1.22],
      [1.22, -1.22],
      [-1.22, 1.22],
      [1.22, 1.22],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, frameHeight - spec.bottomY, 0.12), darkWoodMat);
      post.position.set(px, spec.bottomY + (frameHeight - spec.bottomY) * 0.5, pz);
      elevRoot.add(post);
    });

    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.18, 2.64), darkWoodMat);
    topBeam.position.y = frameHeight;
    elevRoot.add(topBeam);

    const pulleyTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), brassMat);
    pulleyTop.rotation.z = Math.PI / 2;
    pulleyTop.position.set(0, frameHeight - 0.15, 0);
    elevRoot.add(pulleyTop);

    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      roughness: 0.25,
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), beaconMat);
    beacon.position.set(0, spec.bottomY + 1.9, 1.24);
    elevRoot.add(beacon);

    // Clear floor-pair signboard on each Montacargas entrance
    const elevSignCanvas = document.createElement('canvas');
    elevSignCanvas.width = 384;
    elevSignCanvas.height = 112;
    const ectx = elevSignCanvas.getContext('2d');
    if (ectx) {
      ectx.fillStyle = '#1b140d';
      ectx.fillRect(0, 0, 384, 112);
      ectx.strokeStyle = '#fde047';
      ectx.lineWidth = 8;
      ectx.strokeRect(6, 6, 372, 100);
      ectx.fillStyle = '#fde047';
      ectx.font = 'bold 30px sans-serif';
      ectx.textAlign = 'center';
      ectx.textBaseline = 'middle';
      ectx.fillText('MONTACARGAS', 192, 38);
      ectx.fillStyle = '#6ee7b7';
      ectx.font = 'bold 28px sans-serif';
      ectx.fillText(`PLANTA ${spec.fromFloor} ↔ PLANTA ${spec.toFloor}`, 192, 78);
    }
    const elevSignMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(elevSignCanvas),
    });
    const makeElevSignBoard = (sy: number) => {
      const board = new THREE.Group();
      const backing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.06), darkWoodMat);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.38), elevSignMat);
      front.position.z = 0.035;
      const back = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.38), elevSignMat);
      back.position.z = -0.035;
      back.rotation.y = Math.PI;
      board.add(backing, front, back);
      board.position.set(0, sy, 1.24);
      return board;
    };
    const elevSignBottom = makeElevSignBoard(spec.bottomY + 2.28);
    const elevSignTop = makeElevSignBoard(spec.topY + 2.15);
    elevRoot.add(elevSignBottom, elevSignTop);

    // Moving wooden cage platform
    const cage = new THREE.Group();
    cage.position.y = spec.bottomY;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 2.38), plankMat);
    deck.position.y = -0.05;
    deck.receiveShadow = true;
    cage.add(deck);
    // Corner cage posts + top ring
    [
      [-1.08, -1.08],
      [1.08, -1.08],
      [-1.08, 1.08],
      [1.08, 1.08],
    ].forEach(([px, pz]) => {
      const cp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 0.08), darkWoodMat);
      cp.position.set(px, 0.68, pz);
      cage.add(cp);
    });
    const cageRoof = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 2.26), darkWoodMat);
    cageRoof.position.y = 1.36;
    cage.add(cageRoof);
    elevRoot.add(cage);

    const ropeL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), ropeMat);
    const ropeR = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), ropeMat);
    elevRoot.add(ropeL, ropeR);

    elevatorVisuals.set(spec.id, {
      cage,
      pulleyTop,
      beaconMat,
      ropeL,
      ropeR,
      topY: frameHeight,
    });
  });

  // 6. Unlocked Alternate Wooden Ramps/Stairs (16 smooth overlapping treads + side stringers)
  const rampMeshes = new Map<OakRoundId, THREE.Group>();
  OAK_RAMPS.forEach((ramp) => {
    const rGrp = new THREE.Group();
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const t = (i + 1) / steps;
      const tMid = (i + 0.5) / steps;
      const sx =
        ramp.axis === 'x'
          ? ramp.axisStart + (ramp.axisEnd - ramp.axisStart) * tMid
          : (ramp.minX + ramp.maxX) * 0.5;
      const sz =
        ramp.axis === 'z'
          ? ramp.axisStart + (ramp.axisEnd - ramp.axisStart) * tMid
          : (ramp.minZ + ramp.maxZ) * 0.5;
      const sy = ramp.yStart + (ramp.yEnd - ramp.yStart) * t;
      const stepW = ramp.axis === 'x' ? Math.abs(ramp.axisEnd - ramp.axisStart) / steps : ramp.maxX - ramp.minX;
      const stepD = ramp.axis === 'z' ? Math.abs(ramp.axisEnd - ramp.axisStart) / steps : ramp.maxZ - ramp.minZ;
      const step = new THREE.Mesh(new THREE.BoxGeometry(stepW * 1.02, 0.18, stepD * 1.08), plankMat);
      step.position.set(sx, sy - 0.09, sz);
      rGrp.add(step);
    }

    // Side diagonal timber stringer rails
    const runLen = Math.abs(ramp.axisEnd - ramp.axisStart);
    const rise = ramp.yEnd - ramp.yStart;
    const hypLen = Math.hypot(runLen, rise);
    const slopeAngle = Math.atan2(rise, runLen);
    const midX = (ramp.minX + ramp.maxX) * 0.5;
    const midZ = (ramp.axisStart + ramp.axisEnd) * 0.5;
    const midY = (ramp.yStart + ramp.yEnd) * 0.5;
    [-0.86, 0.86].forEach((offsetX) => {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, hypLen), darkWoodMat);
      stringer.position.set(midX + offsetX, midY + 0.38, midZ);
      stringer.rotation.x = slopeAngle;
      rGrp.add(stringer);
    });

    scene.add(rGrp);
    if (ramp.requiresRoundDone) {
      rampMeshes.set(ramp.requiresRoundDone, rGrp);
    }
  });

  // 7. 4 Family Refuge Stations with Carpentry Workbenches, Physical 3D Beams, Progressive Refuges & Animals
  function buildStationAnimal(kind: OakRoundId): THREE.Group {
    const g = new THREE.Group();
    const furColor =
      kind === 1 ? 0xc2410c : kind === 2 ? 0xea580c : kind === 3 ? 0x64748b : 0x78350f;
    const bellyColor =
      kind === 1 ? 0xfed7aa : kind === 2 ? 0xfff7ed : kind === 3 ? 0xe2e8f0 : 0xd97706;
    const furMat = new THREE.MeshStandardMaterial({ color: furColor, roughness: 0.72 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: bellyColor, roughness: 0.75 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), furMat);
    body.scale.set(0.95, 1.15, 0.9);
    body.position.y = 0.2;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), bellyMat);
    belly.position.set(0, 0.2, 0.08);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), furMat);
    head.position.set(0, 0.43, 0.03);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
    eyeL.position.set(-0.055, 0.45, 0.145);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
    eyeR.position.set(0.055, 0.45, 0.145);
    g.add(body, belly, head, eyeL, eyeR);

    if (kind === 1) {
      // Squirrel bushy tail & ears
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), furMat);
      tail.scale.set(0.65, 1.55, 0.75);
      tail.position.set(0, 0.34, -0.19);
      tail.rotation.x = 0.35;
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 6), furMat);
      earL.position.set(-0.08, 0.56, 0.02);
      const earR = earL.clone();
      earR.position.x = 0.08;
      g.add(tail, earL, earR);
    } else if (kind === 2) {
      // Fox pointy snout, triangular ears & white-tipped tail
      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), bellyMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, 0.4, 0.18);
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), furMat);
      earL.position.set(-0.09, 0.58, 0.02);
      const earR = earL.clone();
      earR.position.x = 0.09;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 8), furMat);
      tail.rotation.x = -Math.PI / 2.6;
      tail.position.set(0, 0.18, -0.22);
      g.add(snout, earL, earR, tail);
    } else if (kind === 3) {
      // Owl wide golden eye discs, beak & wings
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      const ringL = new THREE.Mesh(new THREE.RingGeometry(0.028, 0.046, 10), ringMat);
      ringL.position.set(-0.055, 0.45, 0.15);
      const ringR = ringL.clone();
      ringR.position.x = 0.055;
      const beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.032, 0.08, 6),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }),
      );
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.41, 0.17);
      const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), furMat);
      wingL.scale.set(0.45, 1.3, 0.8);
      wingL.position.set(-0.18, 0.24, 0);
      const wingR = wingL.clone();
      wingR.position.x = 0.18;
      g.add(ringL, ringR, beak, wingL, wingR);
    } else {
      // Beaver flat paddle tail & cheerful buck teeth
      const paddleTail = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.04, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x3f2a1d, roughness: 0.85 }),
      );
      paddleTail.position.set(0, 0.08, -0.24);
      const toothMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.02), toothMat);
      teeth.position.set(0, 0.37, 0.16);
      g.add(paddleTail, teeth);
    }
    return g;
  }

  const stationVisuals = new Map<
    OakRoundId,
    {
      wholeBeam: THREE.Mesh;
      workbenchSegmentsGroup: THREE.Group;
      workbenchSegmentMeshes: THREE.Mesh[];
      repairedRoofs: THREE.Group[];
      damagedDebris: THREE.Mesh[];
      lampMats: THREE.MeshStandardMaterial[];
      animals: THREE.Group[];
      beaconMat: THREE.MeshStandardMaterial;
      pantryDoorPivot?: THREE.Group;
      pantryStoredPlank?: THREE.Mesh;
      pantryGemMat?: THREE.MeshStandardMaterial;
      pantryRingMat?: THREE.MeshBasicMaterial;
      pantryColumnMat?: THREE.MeshBasicMaterial;
    }
  >();

  OAK_STATIONS.forEach((st) => {
    const sGrp = new THREE.Group();
    sGrp.position.set(st.x, st.y, st.z);
    scene.add(sGrp);

    const tableOffX = st.workbenchX - st.x;
    const tableOffZ = st.workbenchZ - st.z;
    const refCenterOffX = st.refugeCenterX - st.x;
    const refCenterOffZ = st.refugeCenterZ - st.z;

    // Carpentry Workbench Table (matches OAK_SOLID_BOXES dimensions)
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.72, 1.05), darkWoodMat);
    table.position.set(tableOffX, 0.36, tableOffZ);
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 1.16), plankMat);
    tableTop.position.set(tableOffX, 0.76, tableOffZ);
    const rulerStrip = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.02, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 }),
    );
    rulerStrip.position.set(tableOffX, 0.83, tableOffZ + 0.36);
    sGrp.add(table, tableTop, rulerStrip);

    // Physical 3D Whole Beam on Workbench (hidden once cut)
    const wholeBeamMat = new THREE.MeshStandardMaterial({
      map: textures.woodGrain,
      color: 0xd97706,
      roughness: 0.62,
    });
    const wholeBeam = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 0.28), wholeBeamMat);
    wholeBeam.position.set(tableOffX, 0.91, tableOffZ - 0.08);
    sGrp.add(wholeBeam);

    // Dynamic Cut Beam Segments sitting physically on Workbench (max 8 pieces)
    const workbenchSegmentsGroup = new THREE.Group();
    workbenchSegmentsGroup.position.set(tableOffX, 0.91, tableOffZ - 0.08);
    sGrp.add(workbenchSegmentsGroup);

    const workbenchSegmentMeshes: THREE.Mesh[] = [];
    for (let p = 0; p < 8; p++) {
      const segMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.16, 0.28),
        new THREE.MeshStandardMaterial({
          map: textures.woodGrain,
          color: 0xe6b472,
          roughness: 0.62,
        }),
      );
      segMesh.visible = false;
      workbenchSegmentsGroup.add(segMesh);
      workbenchSegmentMeshes.push(segMesh);
    }

    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), beaconMat);
    beacon.position.set(tableOffX, 1.38, tableOffZ);
    sGrp.add(beacon);

    // Family Refuge Shelters (exact count: 3, 4, 6, 4) arranged around refugeCenter
    const repairedRoofs: THREE.Group[] = [];
    const damagedDebris: THREE.Mesh[] = [];
    const lampMats: THREE.MeshStandardMaterial[] = [];
    const animals: THREE.Group[] = [];

    for (let i = 0; i < st.requiredPieces; i++) {
      const cols = st.requiredPieces === 6 ? 3 : st.requiredPieces;
      const col = i % cols;
      const row = st.requiredPieces === 6 ? Math.floor(i / 3) : 0;
      const spreadX = (col - (cols - 1) * 0.5) * 0.88;
      const spreadZ = row === 0 ? 0 : -0.82;
      const sx = refCenterOffX + spreadX;
      const sz = refCenterOffZ + spreadZ;

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 0.42, 8),
        st.id === 2 ? stoneMat : st.id === 3 ? leafMat : plankMat,
      );
      base.position.set(sx, 0.21, sz);
      sGrp.add(base);

      // Progressive repaired timber beam + roof + glowing lantern
      const repGroup = new THREE.Group();
      repGroup.position.set(sx, 0, sz);
      const installedBeam = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.18), plankMat);
      installedBeam.position.y = 0.45;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(0.4, 0.36, 8),
        st.id === 4
          ? brightLeafMat
          : st.id === 3
            ? leafMat
            : new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 }),
      );
      roof.position.y = 0.66;
      const lampMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.1,
      });
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), lampMat);
      lamp.position.set(0, 0.42, 0.32);
      repGroup.add(installedBeam, roof, lamp);
      repGroup.visible = false;
      sGrp.add(repGroup);
      repairedRoofs.push(repGroup);
      lampMats.push(lampMat);

      // Damaged crooked plank (visible until that slot is repaired)
      const debris = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.14), darkWoodMat);
      debris.position.set(sx, 0.44, sz);
      debris.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.36;
      sGrp.add(debris);
      damagedDebris.push(debris);

      // Family animal beside refuge
      if (i < Math.min(3, st.requiredPieces)) {
        const animal = buildStationAnimal(st.id);
        animal.position.set(sx + 0.32, 0, sz + 0.42);
        animal.rotation.y = st.id === 4 ? Math.PI : 0.25;
        sGrp.add(animal);
        animals.push(animal);
      }
    }

    let pantryDoorPivot: THREE.Group | undefined;
    let pantryStoredPlank: THREE.Mesh | undefined;
    let pantryGemMat: THREE.MeshStandardMaterial | undefined;
    let pantryRingMat: THREE.MeshBasicMaterial | undefined;
    let pantryColumnMat: THREE.MeshBasicMaterial | undefined;
    if (st.id === 4) {
      const pantryRoot = new THREE.Group();
      pantryRoot.position.set(L5_PANTRY_POS.x - st.x, 0, L5_PANTRY_POS.z - st.z);

      // Raised emerald-and-gold stone/timber plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 1.24), stoneMat);
      plinth.position.y = 0.07;
      pantryRoot.add(plinth);

      // 4 Timber Pavilion Posts + Emerald Canopy Roof
      const emeraldMat = new THREE.MeshStandardMaterial({
        color: 0x059669,
        emissive: 0x047857,
        emissiveIntensity: 0.25,
        roughness: 0.55,
      });
      [
        [-0.64, -0.48],
        [0.64, -0.48],
        [-0.64, 0.48],
        [0.64, 0.48],
      ].forEach(([px, pz]) => {
        const pPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.95, 0.11), darkWoodMat);
        pPost.position.set(px, 1.05, pz);
        pantryRoot.add(pPost);
      });
      const canopyDeck = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.16, 1.34), emeraldMat);
      canopyDeck.position.y = 2.08;
      const canopyPeak = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.46, 4), brassMat);
      canopyPeak.rotation.y = Math.PI / 4;
      canopyPeak.position.y = 2.38;
      pantryRoot.add(canopyDeck, canopyPeak);

      // 3D "DESPENSA COMUNITARIA" Signboard facing toward Castores station
      const signCanvas = document.createElement('canvas');
      signCanvas.width = 512;
      signCanvas.height = 144;
      const sctx = signCanvas.getContext('2d');
      if (sctx) {
        sctx.fillStyle = '#064e3b';
        sctx.fillRect(0, 0, 512, 144);
        sctx.strokeStyle = '#fbbf24';
        sctx.lineWidth = 10;
        sctx.strokeRect(8, 8, 496, 128);
        sctx.fillStyle = '#fef08a';
        sctx.font = 'bold 42px sans-serif';
        sctx.textAlign = 'center';
        sctx.textBaseline = 'middle';
        sctx.fillText('DESPENSA', 256, 48);
        sctx.fillStyle = '#a7f3d0';
        sctx.font = 'bold 34px sans-serif';
        sctx.fillText('COMUNITARIA', 256, 98);
      }
      const signTex = new THREE.CanvasTexture(signCanvas);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
      const signBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.42), signMat);
      signBoard.position.set(0, 1.88, -0.58);
      signBoard.rotation.y = Math.PI;
      const signBoardBack = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.42), signMat);
      signBoardBack.position.set(0, 1.88, 0.58);
      pantryRoot.add(signBoard, signBoardBack);

      // Floor beacon ring & vertical light beam
      pantryRingMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      });
      const pantryRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.24, 28), pantryRingMat);
      pantryRing.rotation.x = -Math.PI / 2;
      pantryRing.position.y = 0.03;
      pantryColumnMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const pantryColumn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.85, 3.2, 16, 1, true),
        pantryColumnMat,
      );
      pantryColumn.position.y = 1.65;
      pantryRoot.add(pantryRing, pantryColumn);

      const chestBox = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.68, 0.74), darkWoodMat);
      chestBox.position.y = 0.48;
      const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.78), brassMat);
      chestBand.position.y = 0.7;

      // Hinged door/lid at top-back of chest
      pantryDoorPivot = new THREE.Group();
      pantryDoorPivot.position.set(0, 0.82, -0.35);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.16, 0.76), plankMat);
      lid.position.set(0, 0.06, 0.35);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.08), brassMat);
      clasp.position.set(0, 0.02, 0.74);
      pantryGemMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.85,
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), pantryGemMat);
      gem.position.set(0, 0.28, 0.35);
      pantryDoorPivot.add(lid, clasp, gem);

      // Visible 2-unit leftover plank stored inside chest
      pantryStoredPlank = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.12, 0.24),
        new THREE.MeshStandardMaterial({
          map: textures.woodGrain,
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.45,
          roughness: 0.5,
        }),
      );
      pantryStoredPlank.position.set(0, 0.83, 0.02);
      pantryStoredPlank.visible = false;

      pantryRoot.add(chestBox, chestBand, pantryDoorPivot, pantryStoredPlank);
      sGrp.add(pantryRoot);
    }

    stationVisuals.set(st.id, {
      wholeBeam,
      workbenchSegmentsGroup,
      workbenchSegmentMeshes,
      repairedRoofs,
      damagedDebris,
      lampMats,
      animals,
      beaconMat,
      pantryDoorPivot,
      pantryStoredPlank,
      pantryGemMat,
      pantryRingMat,
      pantryColumnMat,
    });
  });

  // 8. Growing Helical Wooden Staircase around Central Pillar (44 smooth steps + crown landing)
  const helicalStairGroup = new THREE.Group();
  scene.add(helicalStairGroup);

  const stairSteps: THREE.Mesh[] = [];
  const helicalDefs = getHelicalStairSteps();
  helicalDefs.forEach((def) => {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(def.width, 0.14, def.depth),
      new THREE.MeshStandardMaterial({
        color: 0xf6c465,
        emissive: 0xd97706,
        emissiveIntensity: 0.28,
        roughness: 0.52,
      }),
    );
    step.position.set(def.x, def.topY - 0.07, def.z);
    step.rotation.y = -def.angle;
    step.visible = false;
    helicalStairGroup.add(step);
    stairSteps.push(step);
  });

  const lastDef = helicalDefs[helicalDefs.length - 1];
  const crownLanding = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.05, 0.18, 18),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.4,
      roughness: 0.42,
    }),
  );
  crownLanding.position.set(lastDef.x, lastDef.topY - 0.09, lastDef.z);
  crownLanding.visible = false;
  helicalStairGroup.add(crownLanding);

  // 9. Pooled Ambient Warm Firefly/Pollen Motes + Victory Fireworks
  const moteCount = isSoftwareGl ? 24 : 44;
  const moteMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.055, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    moteCount,
  );
  scene.add(moteMesh);

  const fireworkCount = isSoftwareGl ? 24 : 48;
  const fireworkGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const fireworkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const fireworkMesh = new THREE.InstancedMesh(fireworkGeo, fireworkMat, fireworkCount);
  fireworkMesh.visible = false;
  scene.add(fireworkMesh);

  const fwParticles = Array.from({ length: fireworkCount }, () => ({
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    life: 0,
    color: new THREE.Color(0xfbbf24),
  }));
  let nextBurstAt = 0;

  return {
    updateWorldState(oakState, elevators, stairGrowth, mechanismSpin, badgeInserted, elapsedSim, dt) {
      // Crystal, Puerta del Árbol Milenario & mechanism pulse
      heartCrystal.rotation.y = elapsedSim * 0.55;
      heartCrystal.position.y = 5.85 + Math.sin(elapsedSim * 1.8) * 0.14;
      mechGear.rotation.z = mechanismSpin;
      mechBadgeMesh.visible = badgeInserted;
      mechSocketMat.emissive.setHex(oakState.allCompleted ? 0x10b981 : 0xf59e0b);
      mechSocketMat.emissiveIntensity = oakState.allCompleted ? 0.85 + Math.sin(elapsedSim * 4) * 0.25 : 0.25;

      const doorsOpen = badgeInserted || oakState.gateUnlocked;
      const doorTargetAngle = doorsOpen ? 1.32 : 0;
      const dampDt = Math.max(0.008, Math.min(0.05, dt || 0.016));
      doorLeftPivot.rotation.y = THREE.MathUtils.damp(doorLeftPivot.rotation.y, -doorTargetAngle, 5, dampDt);
      doorRightPivot.rotation.y = THREE.MathUtils.damp(doorRightPivot.rotation.y, doorTargetAngle, 5, dampDt);
      doorSlotMedallion.visible = !doorsOpen;
      doorRuneMat.emissiveIntensity = oakState.allCompleted
        ? 1.05 + Math.sin(elapsedSim * 4.2) * 0.35
        : 0.35;
      const pulse = 0.5 + 0.5 * Math.sin(elapsedSim * 4.2);
      mechBeaconRingMat.opacity = oakState.allCompleted ? 0.58 + pulse * 0.38 : 0.2;
      mechBeaconBeamMat.opacity = oakState.allCompleted && !doorsOpen ? 0.22 + pulse * 0.18 : 0.03;

      // Update 3 Working Montacargas
      OAK_ELEVATORS.forEach((spec) => {
        const st = elevators[spec.id];
        const vis = elevatorVisuals.get(spec.id);
        if (!vis) return;
        const cageY = getOakElevatorY(spec, st);
        vis.cage.position.y = cageY;
        if (st.moving) {
          vis.pulleyTop.rotation.x += 0.14;
        }
        vis.beaconMat.color.setHex(st.unlocked ? 0x34d399 : 0xf59e0b);
        vis.beaconMat.emissive.setHex(st.unlocked ? 0x10b981 : 0x78350f);

        const ropeLen = Math.max(0.2, vis.topY - (cageY + 1.36));
        const midY = cageY + 1.36 + ropeLen * 0.5;
        vis.ropeL.scale.set(1, ropeLen, 1);
        vis.ropeL.position.set(-0.35, midY, 0);
        vis.ropeR.scale.set(1, ropeLen, 1);
        vis.ropeR.position.set(0.35, midY, 0);
      });

      // Update 3 Ramps visibility
      ([1, 2, 3] as OakRoundId[]).forEach((rid) => {
        const grp = rampMeshes.get(rid);
        if (grp) {
          grp.visible = oakState.rounds[rid].completed;
        }
      });

      // Update 4 Carpentry Workbenches, Physical Beam Splits, Progressive Refuges, Animals & Despensa
      OAK_STATIONS.forEach((spec) => {
        const vis = stationVisuals.get(spec.id);
        if (!vis) return;
        const round = oakState.rounds[spec.id];

        vis.wholeBeam.visible = !round.hasCut && !round.completed;

        const onTablePieces = round.hasCut
          ? round.pieces.filter((p) => p.status === 'workbench')
          : [];
        const totalOnTableLen = Math.max(
          1,
          onTablePieces.reduce((acc, p) => acc + p.length, 0),
        );
        const usableWidth = Math.min(1.4, (totalOnTableLen / spec.beamLength) * 1.38);
        let cursorX = -usableWidth * 0.5;
        vis.workbenchSegmentMeshes.forEach((mesh, idx) => {
          const piece = onTablePieces[idx];
          if (!piece) {
            mesh.visible = false;
            return;
          }
          const segW = Math.max(0.14, (piece.length / totalOnTableLen) * usableWidth - 0.04);
          mesh.visible = true;
          mesh.scale.set(segW, 1, 1);
          mesh.position.set(cursorX + segW * 0.5, 0, 0);
          const mat = mesh.material as THREE.MeshStandardMaterial;
          const isRemainderPiece =
            spec.expectedRemainder > 0 && piece.length === spec.expectedRemainder;
          mat.color.setHex(
            isRemainderPiece ? 0xfbbf24 : round.highlightUnequalBeam ? 0xfb923c : 0xe6b472,
          );
          cursorX += segW + 0.05;
        });

        vis.repairedRoofs.forEach((grp, slotIdx) => {
          const slotFilled = round.installedSlots[slotIdx] !== null || round.completed;
          grp.visible = slotFilled;
          if (vis.damagedDebris[slotIdx]) {
            vis.damagedDebris[slotIdx].visible = !slotFilled;
          }
          if (vis.lampMats[slotIdx]) {
            vis.lampMats[slotIdx].emissiveIntensity = slotFilled
              ? 0.9 + Math.sin(elapsedSim * 3.2 + slotIdx) * 0.25
              : 0.08;
          }
        });

        vis.animals.forEach((animal, idx) => {
          if (round.completed) {
            animal.position.y = Math.abs(Math.sin(elapsedSim * 5.8 + idx * 1.1)) * 0.22;
            animal.rotation.z = Math.sin(elapsedSim * 4.5 + idx) * 0.08;
          } else {
            animal.position.y = Math.abs(Math.sin(elapsedSim * 2.1 + idx)) * 0.03;
            animal.rotation.z = 0;
          }
        });

        if (vis.pantryDoorPivot && vis.pantryStoredPlank && vis.pantryGemMat) {
          const shouldOpen = round.pantryDoorOpen || round.phase === 'remainder_pantry';
          vis.pantryDoorPivot.rotation.x = THREE.MathUtils.damp(
            vis.pantryDoorPivot.rotation.x,
            shouldOpen ? -0.78 : 0,
            6,
            0.016,
          );
          vis.pantryStoredPlank.visible = round.pantryStoredUnits >= 2;
          vis.pantryGemMat.emissiveIntensity =
            round.pantryStoredUnits >= 2 ? 1.25 + Math.sin(elapsedSim * 4) * 0.25 : 0.65;
          if (vis.pantryRingMat && vis.pantryColumnMat) {
            const activeNeed =
              oakState.carryingKind === 'remainder' || round.phase === 'remainder_pantry';
            const pulse = 0.5 + 0.5 * Math.sin(elapsedSim * 4.5);
            vis.pantryRingMat.opacity = activeNeed ? 0.55 + pulse * 0.4 : round.unlocked ? 0.45 : 0.16;
            vis.pantryColumnMat.opacity = activeNeed
              ? 0.28 + pulse * 0.22
              : round.unlocked && !round.completed
                ? 0.14
                : 0.04;
          }
        }

        vis.beaconMat.color.setHex(round.completed ? 0x34d399 : round.unlocked ? 0xfbbf24 : 0x64748b);
        vis.beaconMat.emissive.setHex(round.completed ? 0x10b981 : round.unlocked ? 0xd97706 : 0x1e293b);
      });

      // Growing helical wooden staircase
      const clampedGrowth = Math.max(0, Math.min(1, stairGrowth));
      const visibleSteps = Math.floor(clampedGrowth * stairSteps.length);
      stairSteps.forEach((step, idx) => {
        step.visible = idx < visibleSteps;
      });
      crownLanding.visible = clampedGrowth >= 0.96;

      // Ambient warm motes
      for (let i = 0; i < moteCount; i++) {
        const a = i * 0.72 + elapsedSim * 0.28;
        const r = 3.2 + (i % 7) * 1.15;
        const my = 0.8 + ((i * 1.37 + elapsedSim * 0.45) % 11.5);
        _p.set(Math.cos(a) * r, my, Math.sin(a) * r);
        _s.setScalar(0.75 + 0.35 * Math.sin(elapsedSim * 2.5 + i));
        _m.compose(_p, _q, _s);
        moteMesh.setMatrixAt(i, _m);
      }
      moteMesh.instanceMatrix.needsUpdate = true;
    },

    updateCelebration(active, elapsedSim, dt, onBurst) {
      fireworkMesh.visible = active;
      if (!active) return;

      if (elapsedSim >= nextBurstAt) {
        nextBurstAt = elapsedSim + 1.15;
        onBurst?.();
        const palette = [0xfbbf24, 0x34d399, 0x38bdf8, 0xf472b6, 0xa78bfa];
        const bx = (Math.random() - 0.5) * 6;
        const by = 8.5 + Math.random() * 4.5;
        const bz = (Math.random() - 0.5) * 6;
        fwParticles.forEach((p, i) => {
          const theta = (i / fireworkCount) * Math.PI * 2;
          const phi = ((i * 7) % 11) / 11 * Math.PI;
          const spd = 2.6 + (i % 5) * 0.55;
          p.x = bx;
          p.y = by;
          p.z = bz;
          p.vx = Math.cos(theta) * Math.sin(phi) * spd;
          p.vy = Math.cos(phi) * spd + 1.5;
          p.vz = Math.sin(theta) * Math.sin(phi) * spd;
          p.life = 1.0;
          p.color.setHex(palette[i % palette.length]);
        });
      }

      fwParticles.forEach((p, idx) => {
        if (p.life > 0) {
          p.life = Math.max(0, p.life - dt * 0.85);
          p.vy -= dt * 3.4;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
        }
        _p.set(p.x, p.y, p.z);
        _s.setScalar(p.life > 0 ? p.life : 0.001);
        _m.compose(_p, _q, _s);
        fireworkMesh.setMatrixAt(idx, _m);
        fireworkMesh.setColorAt(idx, p.color);
      });
      fireworkMesh.instanceMatrix.needsUpdate = true;
      if (fireworkMesh.instanceColor) fireworkMesh.instanceColor.needsUpdate = true;
    },
  };
}
