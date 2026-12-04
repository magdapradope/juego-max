import * as THREE from 'three';
import {
  createMeadowAnimalFamilies,
  createMeadowFoodMesh,
  type MeadowAnimalMemberRig,
} from './characters3d';
import {
  getMeadowStreamCenterZ,
  L4_FLOWER_ARCH_POS,
  MEADOW_PLATFORMS,
  MEADOW_RAMPS,
  MEADOW_SOLID_BOXES,
  MEADOW_STATIONS,
} from './level4Rules';
import type { GameTextureSet } from './textures';
import type { MeadowFoodPickup, MeadowState, MeadowStationId } from './types';

export interface MeadowWorldHandles {
  foodMeshes: Map<string, THREE.Group>;
  animalMembers: MeadowAnimalMemberRig[];
  updateEnvironment: (elapsedSim: number, dt: number, glovesActive: boolean) => void;
  updateStationsAndArch: (
    state: MeadowState,
    gateOpenProgress: number,
    elapsedSim: number,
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

export function buildMeadowWorld(
  scene: THREE.Scene,
  textures: GameTextureSet,
  foods: readonly MeadowFoodPickup[],
  isSoftwareGl: boolean,
): MeadowWorldHandles {
  scene.background = new THREE.Color(0x9ee0ff);
  scene.fog = new THREE.Fog(0xbdeaff, 28, 78);

  // Sunny outdoor illumination
  const hemi = new THREE.HemisphereLight(0xf0f9ff, 0x4d7c0f, 1.05);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4d4, 1.55);
  sun.position.set(16, 26, 18);
  sun.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 75;
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 24;
    sun.shadow.camera.bottom = -24;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const warmFill = new THREE.DirectionalLight(0xfde68a, 0.35);
  warmFill.position.set(-14, 10, -16);
  scene.add(warmFill);

  // Extended Meadow Floor + Distant Rolling Hills
  const grassTex = textures.forestGrass.clone();
  grassTex.needsUpdate = true;
  grassTex.repeat.set(22, 22);
  const meadowMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    color: 0x86c85e,
    roughness: 0.92,
  });
  const mainGround = new THREE.Mesh(new THREE.PlaneGeometry(130, 130), meadowMat);
  mainGround.rotation.x = -Math.PI / 2;
  mainGround.position.y = -0.01;
  mainGround.receiveShadow = true;
  scene.add(mainGround);

  // Soft sunlit dirt pathways radiating from Spawn Hub to 4 Zones + North Arch
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xd4a973, roughness: 0.9 });
  const makePath = (x: number, z: number, w: number, l: number, rotY = 0) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, l), pathMat);
    p.rotation.x = -Math.PI / 2;
    p.rotation.z = rotY;
    p.position.set(x, 0.012, z);
    p.receiveShadow = true;
    scene.add(p);
  };
  makePath(0, 4.5, 2.5, 16, 0);
  makePath(0, -10.5, 2.5, 14, 0);
  makePath(-5.2, 10.6, 2.0, 9.5, Math.PI / 2 - 0.15);
  makePath(5.4, 10.8, 2.0, 9.8, -Math.PI / 2 + 0.15);
  makePath(-5.2, -5.2, 2.0, 8.6, Math.PI / 2 + 0.25);
  makePath(5.2, -5.2, 2.0, 8.8, -Math.PI / 2 - 0.25);

  // Distant Rolling Hills around perimeter (outside playable bounds)
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x5ca346, roughness: 0.95 });
  [
    [-34, -22, 16, 6],
    [34, -20, 18, 7],
    [-36, 18, 15, 5],
    [36, 16, 17, 6],
    [-22, -40, 19, 8],
    [22, -40, 19, 8],
  ].forEach(([hx, hz, hr, hh]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 16, 12), hillMat);
    hill.scale.set(1.2, hh / hr, 1.0);
    hill.position.set(hx, -0.5, hz);
    scene.add(hill);
  });

  // Winding Central Stream (-18.5..18.5 along X, curving Z) — visible glistening water above mainGround
  const streamMat = new THREE.MeshStandardMaterial({
    map: textures.waterRipple,
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: 0.94,
  });
  const streamBankMat = new THREE.MeshStandardMaterial({ color: 0xc2a373, roughness: 0.92 });
  for (let ix = -19; ix <= 19; ix += 0.75) {
    const cz = getMeadowStreamCenterZ(ix);
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.85), streamBankMat);
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(ix, 0.016, cz);
    bank.receiveShadow = true;
    scene.add(bank);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.25), streamMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(ix, 0.028, cz);
    scene.add(water);
  }

  // Animated Waterfall on East Cliff edge feeding the stream (x = 19.8, z = -1.2)
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.88 });
  const waterfallRock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 1), cliffMat);
  waterfallRock.scale.set(0.9, 1.65, 1.4);
  waterfallRock.position.set(20.6, 2.2, getMeadowStreamCenterZ(19));
  scene.add(waterfallRock);

  const waterfallTex = textures.waterRipple.clone();
  waterfallTex.needsUpdate = true;
  waterfallTex.repeat.set(1, 3);
  const waterfallMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 4.6),
    new THREE.MeshBasicMaterial({
      map: waterfallTex,
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    }),
  );
  waterfallMesh.rotation.y = -Math.PI / 2;
  waterfallMesh.position.set(18.7, 2.1, getMeadowStreamCenterZ(19));
  scene.add(waterfallMesh);

  // Materials for Platforms, Bridges, Rocks, Ramps
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodGrain,
    color: 0xd6a168,
    roughness: 0.72,
  });
  const terraceGrassMat = new THREE.MeshStandardMaterial({
    map: textures.forestGrass,
    color: 0x76bc4d,
    roughness: 0.85,
  });
  const dirtSideMat = new THREE.MeshStandardMaterial({ color: 0x7a5434, roughness: 0.9 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x78828d, roughness: 0.85 });
  const canopyWoodMat = new THREE.MeshStandardMaterial({ color: 0x85532a, roughness: 0.8 });

  // Render MEADOW_PLATFORMS
  MEADOW_PLATFORMS.forEach((p) => {
    const w = p.maxX - p.minX;
    const d = p.maxZ - p.minZ;
    const cx = (p.minX + p.maxX) / 2;
    const cz = (p.minZ + p.maxZ) / 2;
    const h = Math.max(0.24, p.topY - p.bottomY);

    if (p.kind === 'dock') {
      // Wooden Bridge over Stream
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), woodMat);
      deck.position.set(cx, p.topY - 0.12, cz);
      deck.castShadow = !isSoftwareGl;
      deck.receiveShadow = true;
      scene.add(deck);
      // Side railings
      [-w / 2 + 0.12, w / 2 - 0.12].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, d), canopyWoodMat);
        rail.position.set(cx + rx, p.topY + 0.18, cz);
        scene.add(rail);
      });
    } else if (p.kind === 'rock') {
      const rock = new THREE.Mesh(
        new THREE.CylinderGeometry(Math.min(w, d) * 0.48, Math.min(w, d) * 0.56, h, 8),
        rockMat,
      );
      rock.scale.set(w / Math.min(w, d), 1, d / Math.min(w, d));
      rock.position.set(cx, p.topY - h / 2, cz);
      rock.receiveShadow = true;
      scene.add(rock);
    } else if (p.kind === 'crate') {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
      crate.position.set(cx, p.topY - h / 2, cz);
      crate.castShadow = !isSoftwareGl;
      crate.receiveShadow = true;
      scene.add(crate);
    } else if (p.kind === 'canopy') {
      // Treehouse Wooden Deck with green mossy rim + wooden support posts
      const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, d), woodMat);
      deck.position.set(cx, p.topY - 0.14, cz);
      deck.castShadow = !isSoftwareGl;
      deck.receiveShadow = true;
      scene.add(deck);

      [
        [p.minX + 0.35, p.minZ + 0.35],
        [p.maxX - 0.35, p.minZ + 0.35],
        [p.minX + 0.35, p.maxZ - 0.35],
        [p.maxX - 0.35, p.maxZ - 0.35],
      ].forEach(([px, pz]) => {
        const postH = Math.max(0.2, p.topY - 0.14);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, postH, 8), canopyWoodMat);
        post.position.set(px, postH / 2, pz);
        scene.add(post);
      });
    } else {
      // Elevated Grass Terrace / Mound
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.08, d), dirtSideMat);
      base.position.set(cx, (h - 0.08) / 2, cz);
      base.receiveShadow = true;
      const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.12, d + 0.08), terraceGrassMat);
      top.position.set(cx, p.topY - 0.06, cz);
      top.receiveShadow = true;
      scene.add(base, top);
    }
  });

  // Render MEADOW_RAMPS cleanly aligned with slope angle
  MEADOW_RAMPS.forEach((r) => {
    const w = r.maxX - r.minX;
    const d = r.maxZ - r.minZ;
    const cx = (r.minX + r.maxX) / 2;
    const cz = (r.minZ + r.maxZ) / 2;
    const cy = (r.yStart + r.yEnd) / 2;
    const dy = r.yEnd - r.yStart;
    const run = Math.abs(r.axisEnd - r.axisStart);
    const len = Math.hypot(run, dy);
    const angle = Math.atan2(dy, run);

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(
        r.axis === 'x' ? len : w,
        0.16,
        r.axis === 'z' ? len : d,
      ),
      woodMat,
    );
    mesh.position.set(cx, cy - 0.06, cz);
    if (r.axis === 'z') {
      mesh.rotation.x = r.axisEnd < r.axisStart ? angle : -angle;
    } else {
      mesh.rotation.z = r.axisEnd > r.axisStart ? angle : -angle;
    }
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = true;
    scene.add(mesh);

    // Subtle yellow-gold side rails for clear ramp visibility
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.45 });
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(r.axis === 'x' ? len : 0.1, 0.08, r.axis === 'z' ? len : 0.1),
      stripeMat,
    );
    rail.position.copy(mesh.position).add(new THREE.Vector3(r.axis === 'z' ? w * 0.44 : 0, 0.1, r.axis === 'x' ? d * 0.44 : 0));
    rail.rotation.copy(mesh.rotation);
    scene.add(rail);
  });

  // Garden Wooden Fences (station tables & bridge railings already have custom meshes)
  MEADOW_SOLID_BOXES.filter((b) => b.id.startsWith('mbx-garden-fence')).forEach((b) => {
    const w = b.maxX - b.minX;
    const d = b.maxZ - b.minZ;
    const h = b.topY - b.bottomY;
    const cx = (b.minX + b.maxX) / 2;
    const cz = (b.minZ + b.maxZ) / 2;
    const fence = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), canopyWoodMat);
    fence.position.set(cx, h / 2, cz);
    fence.castShadow = !isSoftwareGl;
    scene.add(fence);
  });

  // Carrot Garden Soil Rows in Zone 1
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.95 });
  [-12.2, -10.8, -9.4].forEach((sx) => {
    const row = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 3.0), soilMat);
    row.position.set(sx, 0.67, 7.6);
    scene.add(row);
  });

  // Berry Bushes in Zone 3
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
  const berryDotMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 });
  [
    [8.6, 0.95, 9.2],
    [13.0, 0.95, 9.8],
    [15.9, 1.45, 4.5],
  ].forEach(([bx, by, bz]) => {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), bushMat);
    bush.position.set(bx, by, bz);
    scene.add(bush);
    for (let k = 0; k < 4; k++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), berryDotMat);
      dot.position.set(bx + Math.cos(k * 1.6) * 0.42, by + 0.15, bz + Math.sin(k * 1.6) * 0.42);
      scene.add(dot);
    }
  });

  // Helper to build Meadow Trees (Apple trees, Canopy Bird trees, Perimeter Woods)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
  const foliageGreen = new THREE.MeshStandardMaterial({ color: 0x3f8f3d, roughness: 0.8 });
  const foliageBright = new THREE.MeshStandardMaterial({ color: 0x58b044, roughness: 0.8 });
  const appleRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });

  const addMeadowTree = (
    x: number,
    z: number,
    trunkH: number,
    canopyR: number,
    withApples = false,
  ) => {
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.48, trunkH, 10),
      trunkMat,
    );
    trunk.position.y = trunkH / 2;
    trunk.castShadow = !isSoftwareGl;
    grp.add(trunk);

    const crown1 = new THREE.Mesh(new THREE.SphereGeometry(canopyR, 12, 10), foliageGreen);
    crown1.position.y = trunkH + canopyR * 0.45;
    crown1.castShadow = !isSoftwareGl;
    const crown2 = new THREE.Mesh(new THREE.SphereGeometry(canopyR * 0.72, 10, 8), foliageBright);
    crown2.position.set(canopyR * 0.35, trunkH + canopyR * 0.75, canopyR * 0.2);
    grp.add(crown1, crown2);

    if (withApples) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const ap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), appleRedMat);
        ap.position.set(
          Math.cos(a) * canopyR * 0.85,
          trunkH + 0.25,
          Math.sin(a) * canopyR * 0.85,
        );
        grp.add(ap);
      }
    }
    scene.add(grp);
  };

  // Solid obstacle trees matching MEADOW_SOLID_OBSTACLES
  addMeadowTree(-16.4, -10.2, 3.6, 1.9, true);
  addMeadowTree(-12.2, -15.4, 3.8, 2.0, true);
  addMeadowTree(-6.0, -15.2, 3.4, 1.7, true);
  addMeadowTree(16.4, -10.2, 4.4, 2.1, false);
  addMeadowTree(16.2, -15.2, 4.8, 2.2, false);
  addMeadowTree(6.4, -15.0, 4.0, 1.9, false);
  addMeadowTree(-16.2, 13.8, 3.4, 1.8, false);
  addMeadowTree(16.2, 13.8, 3.4, 1.8, false);

  // Perimeter forest trees outside playable area
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const dist = 24 + (i % 3) * 4;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    // Leave north avenue open toward Gran Refugio
    if (tz < -16 && Math.abs(tx) < 5.5) continue;
    addMeadowTree(tx, tz, 4.2 + (i % 3) * 0.8, 2.1 + (i % 2) * 0.4, i % 4 === 0);
  }

  // Solid Boulders matching MEADOW_SOLID_OBSTACLES
  [
    [-16.0, 5.5, 0.85],
    [16.0, 1.8, 0.8],
  ].forEach(([bx, bz, br]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 1), rockMat);
    b.position.set(bx, br * 0.55, bz);
    b.castShadow = !isSoftwareGl;
    scene.add(b);
  });

  // Directional Wooden Signpost Hub at (0, 0, 8.6)
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.1, 8), canopyWoodMat);
  signPost.position.set(0, 1.05, 8.6);
  scene.add(signPost);
  [
    [-0.45, 1.75, 0.2],
    [0.45, 1.45, -0.2],
  ].forEach(([sx, sy, ry]) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 0.08), woodMat);
    plank.position.set(sx, sy, 8.6);
    plank.rotation.y = ry;
    scene.add(plank);
  });

  // 4 Animal Station Tables / Displays (Containers + Completion Glow Ring)
  const stationContainerGroups = new Map<
    MeadowStationId,
    {
      bins: THREE.Group[];
      glowRing: THREE.Mesh;
    }
  >();

  MEADOW_STATIONS.forEach((st) => {
    const sGrp = new THREE.Group();
    sGrp.position.set(st.x, st.y, st.z);

    // Table pedestal
    const table = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 1.25), woodMat);
    table.position.y = 0.21;
    table.castShadow = !isSoftwareGl;
    sGrp.add(table);

    // Golden interactive ring on ground
    const glowRing = new THREE.Mesh(
      new THREE.RingGeometry(1.45, 1.72, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
      }),
    );
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = 0.03;
    sGrp.add(glowRing);

    // Visual containers on table
    const bins: THREE.Group[] = [];
    const span = 2.6;
    for (let i = 0; i < st.groupCount; i++) {
      const bx =
        st.groupCount === 1 ? 0 : -span / 2 + (i / (st.groupCount - 1)) * span;
      const binMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.15, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 }),
      );
      binMesh.position.set(bx, 0.49, 0);
      sGrp.add(binMesh);

      const propAnchor = new THREE.Group();
      propAnchor.position.set(bx, 0.56, 0);
      const foodProp = createMeadowFoodMesh(st.foodKind, 3, 0.42);
      propAnchor.add(foodProp);
      propAnchor.visible = false;
      sGrp.add(propAnchor);
      bins.push(propAnchor);
    }

    scene.add(sGrp);
    stationContainerGroups.set(st.id, { bins, glowRing });
  });

  // Collectible Meadow Foods + Floating Precision Gloves Beacon Ring
  const foodMeshes = new Map<string, THREE.Group>();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });

  foods.forEach((f) => {
    const holder = new THREE.Group();
    holder.position.set(f.x, f.y, f.z);
    const visual = createMeadowFoodMesh(f.kind, f.value, 1.08);
    const beacon = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 20), ringMat.clone());
    beacon.rotation.x = -Math.PI / 2;
    beacon.position.y = 0.04;
    holder.add(visual, beacon);
    holder.visible = !f.collected;
    scene.add(holder);
    foodMeshes.set(f.id, holder);
  });

  // 4 Animated Meadow Animal Families
  const animalMembers = createMeadowAnimalFamilies();
  animalMembers.forEach((m) => scene.add(m.root));

  // North Arco de Flores Mágicas (Flower Archway) + Parting Vine Gates
  const archGroup = new THREE.Group();
  archGroup.position.set(L4_FLOWER_ARCH_POS.x, 0, L4_FLOWER_ARCH_POS.z);

  const archStoneMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.78 });
  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.62, 4.4, 12), archStoneMat);
  pillarL.position.set(-2.4, 2.2, 0);
  const pillarR = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.62, 4.4, 12), archStoneMat);
  pillarR.position.set(2.4, 2.2, 0);
  const lintel = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.44, 10, 24, Math.PI), archStoneMat);
  lintel.position.set(0, 4.2, 0);
  archGroup.add(pillarL, pillarR, lintel);

  // Blossoms crowning the Flower Arch
  const flowerColors = [0xf472b6, 0xfbbf24, 0x34d399, 0xa78bfa];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshStandardMaterial({
        color: flowerColors[i % flowerColors.length],
        emissive: flowerColors[i % flowerColors.length],
        emissiveIntensity: 0.25,
      }),
    );
    fl.position.set(-Math.cos(a) * 2.4, 4.2 + Math.sin(a) * 2.4, 0.35);
    archGroup.add(fl);
  }

  // Emblem plaque above arch
  const archMedallion = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 20),
    new THREE.MeshStandardMaterial({
      map: textures.flowerArchRelief,
      color: 0xffffff,
      roughness: 0.45,
    }),
  );
  archMedallion.position.set(0, 5.25, 0.42);
  archGroup.add(archMedallion);

  // Parting Blooming Vine Gates
  const vineGateMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
  const vineGateL = new THREE.Group();
  vineGateL.position.set(-1.95, 0, 0);
  const vineLeafL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.6, 0.26), vineGateMat);
  vineLeafL.position.set(0.95, 1.8, 0);
  vineGateL.add(vineLeafL);

  const vineGateR = new THREE.Group();
  vineGateR.position.set(1.95, 0, 0);
  const vineLeafR = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.6, 0.26), vineGateMat);
  vineLeafR.position.set(-0.95, 1.8, 0);
  vineGateR.add(vineLeafR);
  archGroup.add(vineGateL, vineGateR);

  scene.add(archGroup);

  // Distant Gran Refugio Sanctuary Pavilion beyond North Arch (z = -31)
  const refugioGroup = new THREE.Group();
  refugioGroup.position.set(0, 0, -31);
  const refugioBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.6, 2.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }),
  );
  refugioBase.position.y = 1.2;
  const refugioRoof = new THREE.Mesh(
    new THREE.ConeGeometry(5.2, 3.2, 8),
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xb45309,
      emissiveIntensity: 0.2,
      roughness: 0.45,
    }),
  );
  refugioRoof.position.y = 3.9;
  const refugioCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.85, 0),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.9,
    }),
  );
  refugioCrystal.position.y = 6.2;
  refugioGroup.add(refugioBase, refugioRoof, refugioCrystal);
  scene.add(refugioGroup);

  // Instanced Wildflowers (90 blossoms)
  const flowerCount = 90;
  const flowerInstanced = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.14, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }),
    flowerCount,
  );
  const flowerPalette = [
    new THREE.Color(0xf472b6),
    new THREE.Color(0xfde047),
    new THREE.Color(0x93c5fd),
    new THREE.Color(0xfef3c7),
  ];
  for (let i = 0; i < flowerCount; i++) {
    const fx = Math.sin(i * 12.9898) * 16.5;
    let fz = Math.cos(i * 78.233) * 15.0;
    if (Math.abs(fz - getMeadowStreamCenterZ(fx)) < 2.2) fz += 4.2;
    _p.set(fx, 0.08, fz);
    _m.compose(_p, _q, _s);
    flowerInstanced.setMatrixAt(i, _m);
    flowerInstanced.setColorAt(i, flowerPalette[i % flowerPalette.length]);
  }
  flowerInstanced.instanceMatrix.needsUpdate = true;
  if (flowerInstanced.instanceColor) flowerInstanced.instanceColor.needsUpdate = true;
  scene.add(flowerInstanced);

  // Butterflies & Drifting Sunlit Petals
  const butterflies: Array<{ mesh: THREE.Mesh; bx: number; by: number; bz: number; ph: number }> = [];
  const bfColors = [0xf472b6, 0xfbbf24, 0x38bdf8, 0xa78bfa];
  for (let i = 0; i < 10; i++) {
    const bf = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.22),
      new THREE.MeshBasicMaterial({
        color: bfColors[i % bfColors.length],
        side: THREE.DoubleSide,
      }),
    );
    const bx = -12 + (i % 5) * 6;
    const by = 1.6 + (i % 3) * 0.6;
    const bz = i < 5 ? 6 - i * 1.5 : -6 - (i - 5) * 1.5;
    bf.position.set(bx, by, bz);
    scene.add(bf);
    butterflies.push({ mesh: bf, bx, by, bz, ph: i * 1.3 });
  }

  // Celebration Firework Bursts (Finale)
  const fireworks: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const fw = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshBasicMaterial({
        color: flowerColors[i % flowerColors.length],
        transparent: true,
        opacity: 0,
      }),
    );
    fw.visible = false;
    scene.add(fw);
    fireworks.push(fw);
  }
  let lastFwBurst = -1;

  return {
    foodMeshes,
    animalMembers,
    updateEnvironment(elapsedSim, dt, glovesActive) {
      textures.waterRipple.offset.x -= dt * 0.28;
      waterfallTex.offset.y += dt * 0.75;
      refugioCrystal.rotation.y = elapsedSim * 1.2;

      butterflies.forEach((b) => {
        b.mesh.position.set(
          b.bx + Math.sin(elapsedSim * 1.2 + b.ph) * 1.4,
          b.by + Math.sin(elapsedSim * 2.5 + b.ph) * 0.35,
          b.bz + Math.cos(elapsedSim * 1.1 + b.ph) * 1.4,
        );
        b.mesh.rotation.y = elapsedSim * 2 + b.ph;
        b.mesh.rotation.z = Math.sin(elapsedSim * 14 + b.ph) * 0.55;
      });

      foods.forEach((f, idx) => {
        const holder = foodMeshes.get(f.id);
        if (!holder) return;
        holder.visible = !f.collected;
        if (f.collected) return;
        const visual = holder.children[0];
        const beacon = holder.children[1] as THREE.Mesh | undefined;
        if (visual) {
          visual.position.y = Math.sin(elapsedSim * 2.3 + idx) * 0.08 + 0.05;
          visual.rotation.y = elapsedSim * 0.9 + idx * 0.4;
        }
        if (beacon) {
          const mat = beacon.material as THREE.MeshBasicMaterial;
          mat.opacity = glovesActive
            ? 0.5 + Math.sin(elapsedSim * 6 + idx) * 0.25
            : 0.16;
          beacon.scale.setScalar(glovesActive ? 1.25 + Math.sin(elapsedSim * 4 + idx) * 0.15 : 1.0);
        }
      });
    },

    updateStationsAndArch(state, gateOpenProgress, elapsedSim) {
      MEADOW_STATIONS.forEach((spot) => {
        const stState = state.stations[spot.id];
        const grp = stationContainerGroups.get(spot.id);
        if (!grp) return;

        grp.bins.forEach((anchor, idx) => {
          anchor.visible = (stState.bins[idx] ?? 0) > 0;
        });

        const ringMat = grp.glowRing.material as THREE.MeshBasicMaterial;
        if (stState.completed) {
          ringMat.color.setHex(0x10b981);
          ringMat.opacity = 0.85;
          grp.glowRing.scale.setScalar(1.06);
        } else {
          ringMat.color.setHex(0xfbbf24);
          ringMat.opacity = 0.55 + Math.sin(elapsedSim * 3) * 0.2;
          grp.glowRing.scale.setScalar(1 + Math.sin(elapsedSim * 3) * 0.06);
        }
      });

      // Animate Arco de Flores parting vine gates
      const swing = gateOpenProgress * (Math.PI * 0.56);
      vineGateL.rotation.y = -swing;
      vineGateR.rotation.y = swing;

      // Animate 4 Animal Families
      animalMembers.forEach((m) => {
        const stId: MeadowStationId =
          m.kind === 'rabbit' ? 1 : m.kind === 'deer' ? 2 : m.kind === 'bear' ? 3 : 4;
        const done = state.stations[stId].completed;
        const hopSpeed = done ? 6.2 : 2.2;
        const hopAmp = done ? (m.kind === 'bird' ? 0.35 : 0.26) : m.kind === 'bird' ? 0.14 : 0.04;
        const bob = Math.abs(Math.sin(elapsedSim * hopSpeed + m.phase)) * hopAmp;
        m.root.position.set(m.baseX, m.baseY + bob, m.baseZ);
        m.headGroup.rotation.z = Math.sin(elapsedSim * (done ? 5.2 : 1.8) + m.phase) * 0.12;
      });
    },

    updateCelebration(active, elapsedSim, dt, onBurst) {
      if (!active) {
        fireworks.forEach((f) => {
          f.visible = false;
        });
        return;
      }
      const cycle = Math.floor(elapsedSim * 1.4);
      if (cycle !== lastFwBurst) {
        lastFwBurst = cycle;
        onBurst?.();
      }
      fireworks.forEach((fw, i) => {
        fw.visible = true;
        const t = (elapsedSim * 1.4 + i * 0.22) % 1;
        fw.position.set(
          Math.sin(i * 2.1) * 5.2,
          3.4 + t * 4.5,
          L4_FLOWER_ARCH_POS.z - 2.0 + Math.cos(i * 1.7) * 3.0,
        );
        fw.scale.setScalar(0.6 + t * 2.4);
        const mat = fw.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - t) * 0.9;
        void dt;
      });
    },
  };
}
