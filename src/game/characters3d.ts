import * as THREE from 'three';
import type { GameTextureSet } from './textures';
import type { MeadowFoodKind, RiverLogKind, SeedKind } from './types';

export interface MaxRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  eyelidL: THREE.Mesh;
  eyelidR: THREE.Mesh;
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  tailGroup: THREE.Group;
  capeMesh: THREE.Mesh;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
  snoutCarry: THREE.Group;
  trayGroup: THREE.Group;
  trayPips: THREE.Group;
  sniffRing: THREE.Mesh;
  contactShadow: THREE.Mesh;
  lanternGroup?: THREE.Group;
  lanternBeam?: THREE.Mesh;
  lanternCore?: THREE.Mesh;
  glovePads?: THREE.Mesh[];
  gloveEquipObjects?: THREE.Object3D[];
  magicSawGroup?: THREE.Group;
  magicSawAura?: THREE.Mesh;
}

export interface NalaRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  tailGroup: THREE.Group;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
}

export interface HunterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  tailGroup: THREE.Group;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
}

export interface LunaRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  beakLower: THREE.Mesh;
  eyelidL: THREE.Mesh;
  eyelidR: THREE.Mesh;
  wingL: THREE.Mesh;
  wingR: THREE.Mesh;
}

export interface LulaRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Mesh;
  eyelidL: THREE.Mesh;
  eyelidR: THREE.Mesh;
  earL: THREE.Group;
  earR: THREE.Group;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
  tailMesh: THREE.Mesh;
}

export interface SimbaRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Mesh;
  eyelidL: THREE.Mesh;
  eyelidR: THREE.Mesh;
  armL: THREE.Mesh;
  armR: THREE.Mesh;
  gogglesGroup: THREE.Group;
}

export function createSeedMesh(kind: SeedKind, scale = 1): THREE.Group {
  const group = new THREE.Group();

  if (kind === 'unit') {
    // Small glowing golden teardrop/acorn seed + tiny sprout leaf
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.1,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: 0x7c4a1d,
      roughness: 0.78,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x65a30d,
      emissive: 0x365314,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), bodyMat);
    core.scale.set(0.85, 1.2, 0.85);
    core.position.y = 0.22;
    core.castShadow = true;

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
    cap.position.y = 0.3;

    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 6), leafMat);
    leaf.position.set(0.06, 0.48, 0);
    leaf.rotation.z = -0.5;

    group.add(core, cap, leaf);
  } else if (kind === 'ten') {
    // Medium spiral-winged emerald-amber Brote de Decena pod
    const podMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.5,
      roughness: 0.25,
      metalness: 0.15,
    });
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xca8a04,
      emissiveIntensity: 0.35,
      roughness: 0.4,
    });

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.44, 10), podMat);
    stem.position.y = 0.28;
    stem.castShadow = true;

    const bud = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), wingMat);
    bud.position.y = 0.52;

    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.14), podMat);
    wingL.position.set(-0.2, 0.36, 0);
    wingL.rotation.z = 0.45;

    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.14), podMat);
    wingR.position.set(0.2, 0.36, 0);
    wingR.rotation.z = -0.45;

    group.add(stem, bud, wingL, wingR);
  } else {
    // Large radiant Flor de Centena lotus blossom seed
    const centerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.2,
    });
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 0.4,
      roughness: 0.35,
    });
    const calyxMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.65,
    });

    const base = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.26, 8), calyxMat);
    base.position.y = 0.22;
    base.rotation.x = Math.PI;
    group.add(base);

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), centerMat);
    core.position.y = 0.42;
    core.castShadow = true;
    group.add(core);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), petalMat);
      petal.scale.set(0.65, 1.5, 0.35);
      petal.position.set(Math.cos(angle) * 0.27, 0.43, Math.sin(angle) * 0.27);
      petal.rotation.y = -angle;
      petal.rotation.z = -0.55;
      group.add(petal);
    }
  }

  group.scale.setScalar(scale);
  return group;
}

export function createRiverLogMesh(kind: RiverLogKind, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.85 });
  const endMat = new THREE.MeshStandardMaterial({ color: 0xe6c38d, roughness: 0.72 });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 0.32,
    roughness: 0.35,
    metalness: 0.2,
  });

  if (kind === 'unit') {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.88, 12), barkMat);
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.22;
    log.castShadow = true;

    [-0.445, 0.445].forEach((x) => {
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), endMat);
      cap.position.set(x, 0.22, 0);
      cap.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(cap);
    });

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 16), ropeMat);
    band.rotation.y = Math.PI / 2;
    band.position.y = 0.22;

    group.add(log, band);
  } else {
    // Large lashed bundle of 100 logs (triangular stack of 6 visible timber logs tied with golden rope)
    const offsets = [
      [-0.22, 0.18],
      [0, 0.18],
      [0.22, 0.18],
      [-0.11, 0.38],
      [0.11, 0.38],
      [0, 0.58],
    ];
    offsets.forEach(([oz, oy]) => {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.02, 10), barkMat);
      log.rotation.z = Math.PI / 2;
      log.position.set(0, oy, oz);
      log.castShadow = true;
      group.add(log);

      [-0.515, 0.515].forEach((ex) => {
        const cap = new THREE.Mesh(new THREE.CircleGeometry(0.105, 10), endMat);
        cap.position.set(ex, oy, oz);
        cap.rotation.y = ex > 0 ? Math.PI / 2 : -Math.PI / 2;
        group.add(cap);
      });
    });

    [-0.28, 0.28].forEach((rx) => {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 8, 18), ropeMat);
      strap.rotation.y = Math.PI / 2;
      strap.position.set(rx, 0.34, 0);
      group.add(strap);
    });
  }

  group.scale.setScalar(scale);
  return group;
}

export function createCarriedWoodBeamMesh(
  units: number,
  count: number,
  isRemainder: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const len = Math.max(0.32, Math.min(0.82, units * 0.14));
  const woodMat = new THREE.MeshStandardMaterial({
    color: isRemainder ? 0x10b981 : 0xd99b43,
    emissive: isRemainder ? 0x059669 : 0x92400e,
    emissiveIntensity: isRemainder ? 0.35 : 0.14,
    roughness: 0.58,
  });
  const notchMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.75 });
  const stacks = Math.min(3, Math.max(1, count));
  for (let s = 0; s < stacks; s++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.16), woodMat);
    plank.position.set(0, s * 0.11, 0);
    plank.castShadow = true;
    group.add(plank);
    for (let u = 1; u < units; u++) {
      const nx = -len * 0.5 + (u / units) * len;
      const notch = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.106, 0.165), notchMat);
      notch.position.set(nx, s * 0.11, 0);
      group.add(notch);
    }
  }
  return group;
}

export function createMaxModel(
  textures: GameTextureSet,
  hasLasso = false,
  hasLantern = false,
  hasPrecisionGloves = false,
  hasMagicSaw = false,
): MaxRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xe69f38, roughness: 0.78 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7d794, roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x261910, roughness: 0.25 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x2b1810, roughness: 0.2, metalness: 0.1 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xf47b89, roughness: 0.45 });
  const bandanaMat = new THREE.MeshStandardMaterial({ map: textures.maxBandana, color: 0xffffff, roughness: 0.65 });
  const backpackMat = new THREE.MeshStandardMaterial({ color: 0x1d5fd1, roughness: 0.55 });
  const backpackBadgeMat = new THREE.MeshStandardMaterial({ map: textures.maxBackpackPaw, color: 0xffffff, roughness: 0.45 });
  const capeMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, side: THREE.DoubleSide });

  // Soft contact shadow disc
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.7 }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  root.add(contactShadow);

  // Torso (golden puppy body)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.56, 8, 14), furMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.54, 0);
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Chest ruff
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), creamMat);
  chest.scale.set(0.95, 1.05, 0.85);
  chest.position.set(0, 0.58, 0.31);
  bodyPivot.add(chest);

  // Red plaid bandana collar + front triangle bib
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.068, 8, 18), bandanaMat);
  collar.rotation.x = Math.PI / 2 - 0.2;
  collar.position.set(0, 0.77, 0.31);
  bodyPivot.add(collar);

  const bib = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.28, 4), bandanaMat);
  bib.rotation.x = Math.PI;
  bib.rotation.y = Math.PI / 4;
  bib.position.set(0, 0.62, 0.45);
  bodyPivot.add(bib);

  // Blue explorer backpack with yellow paw badge
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.36), backpackMat);
  pack.position.set(0, 0.76, -0.04);
  pack.castShadow = true;
  bodyPivot.add(pack);

  const packTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 12), backpackMat);
  packTop.rotation.z = Math.PI / 2;
  packTop.position.set(0, 0.89, -0.04);
  bodyPivot.add(packTop);

  const badgeL = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), backpackBadgeMat);
  badgeL.rotation.y = -Math.PI / 2;
  badgeL.position.set(-0.205, 0.77, -0.04);
  const badgeR = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), backpackBadgeMat);
  badgeR.rotation.y = Math.PI / 2;
  badgeR.position.set(0.205, 0.77, -0.04);
  bodyPivot.add(badgeL, badgeR);

  if (hasLasso) {
    // Golden Cuerda Mágica coiled compactly around Max's neck collar above/behind the plaid bandana without covering the MAX bib
    const lassoMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.2,
    });
    const neckCoil1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 8, 20), lassoMat);
    neckCoil1.rotation.x = Math.PI / 2 - 0.18;
    neckCoil1.position.set(0, 0.835, 0.305);
    const neckCoil2 = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.024, 8, 20), lassoMat);
    neckCoil2.rotation.x = Math.PI / 2 - 0.18;
    neckCoil2.position.set(0, 0.865, 0.31);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), lassoMat);
    knot.position.set(-0.18, 0.83, 0.34);
    bodyPivot.add(neckCoil1, neckCoil2, knot);
  }

  let lanternGroup: THREE.Group | undefined;
  let lanternBeam: THREE.Mesh | undefined;
  let lanternCore: THREE.Mesh | undefined;
  if (hasLantern) {
    lanternGroup = new THREE.Group();
    lanternGroup.position.set(0.36, 0.64, 0.42);
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.3,
      metalness: 0.7,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.04,
      roughness: 0.2,
    });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.06, 8), brassMat);
    cap.position.y = 0.12;
    lanternCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), coreMat);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 8), brassMat);
    base.position.y = -0.11;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 6, 12, Math.PI), brassMat);
    handle.position.y = 0.15;

    // Volumetric forward flashlight cone (starts OFF until player illuminates!)
    const beamGeo = new THREE.ConeGeometry(1.55, 4.8, 18, 1, true);
    beamGeo.translate(0, -2.4, 0);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    lanternBeam = new THREE.Mesh(beamGeo, beamMat);
    lanternBeam.position.set(0, 0, 0.05);
    lanternBeam.visible = false;

    lanternGroup.add(cap, lanternCore, base, handle, lanternBeam);
    bodyPivot.add(lanternGroup);
  }

  // Tapered Flowing Red Cape (anchored behind collar, curved smoothly)
  const capeShape = new THREE.Shape();
  capeShape.moveTo(-0.18, 0);
  capeShape.lineTo(0.18, 0);
  capeShape.lineTo(0.28, -0.52);
  capeShape.quadraticCurveTo(0, -0.60, -0.28, -0.52);
  capeShape.closePath();
  const capeGeo = new THREE.ShapeGeometry(capeShape, 6);
  const capeMesh = new THREE.Mesh(capeGeo, capeMat);
  capeMesh.position.set(0, 0.84, -0.22);
  capeMesh.rotation.x = 1.08;
  capeMesh.castShadow = true;
  bodyPivot.add(capeMesh);

  // 4 Articulated Legs with paws grounded cleanly at y = 0
  const gloveLeatherMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.65 });
  const gloveTrimMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.4, metalness: 0.25 });
  const glovePads: THREE.Mesh[] = [];
  const gloveEquipObjects: THREE.Object3D[] = [];

  const makeLeg = (x: number, z: number): THREE.Group => {
    const legGroup = new THREE.Group();
    legGroup.position.set(x, 0.42, z);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.36, 10), furMat);
    upper.position.y = -0.18;
    upper.castShadow = true;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), creamMat);
    paw.scale.set(1, 0.65, 1.25);
    paw.position.set(0, -0.36, 0.03);
    legGroup.add(upper, paw);

    if (hasPrecisionGloves) {
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.14, 12), gloveLeatherMat);
      cuff.position.set(0, -0.29, 0.015);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.018, 6, 14), gloveTrimMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.set(0, -0.225, 0.015);
      const padMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      });
      const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.03), padMat);
      emblem.position.set(0, -0.29, 0.11);
      glovePads.push(emblem);
      gloveEquipObjects.push(cuff, trim, emblem);
      legGroup.add(cuff, trim, emblem);
    }

    bodyPivot.add(legGroup);
    return legGroup;
  };

  const legFL = makeLeg(-0.16, 0.26);
  const legFR = makeLeg(0.16, 0.26);
  const legBL = makeLeg(-0.16, -0.24);
  const legBR = makeLeg(0.16, -0.24);

  // Articulated Head Group (raised & forward so golden head & ears read clearly from all angles)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0.39);
  bodyPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), furMat);
  cranium.scale.set(1.04, 0.96, 1.0);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), creamMat);
  snout.scale.set(1.0, 0.8, 1.24);
  snout.position.set(0, -0.04, 0.23);
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), noseMat);
  nose.scale.set(1.2, 0.85, 0.9);
  nose.position.set(0, 0.02, 0.38);
  headGroup.add(nose);

  // Articulated lower jaw & tongue for voice lip-sync
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.095, 0.18);
  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), creamMat);
  lowerJaw.scale.set(0.92, 0.42, 1.32);
  lowerJaw.position.set(0, -0.015, 0.11);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), tongueMat);
  tongue.scale.set(0.85, 0.32, 1.25);
  tongue.position.set(0, 0.005, 0.12);
  tongue.rotation.x = 0.22;
  jawGroup.add(lowerJaw, tongue);
  headGroup.add(jawGroup);

  // Eyes + specular highlights + blinking eyelids
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyelids: THREE.Mesh[] = [];
  [-0.1, 0.1].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), darkMat);
    eye.position.set(ex, 0.075, 0.22);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), whiteMat);
    glint.position.set(ex + 0.014, 0.09, 0.26);
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      furMat,
    );
    eyelid.position.set(ex, 0.078, 0.222);
    eyelid.scale.y = 0.05;
    eyelids.push(eyelid);
    headGroup.add(eye, glint, eyelid);
  });
  const [eyelidL, eyelidR] = eyelids;

  // Floppy Golden Ears
  const earGeo = new THREE.SphereGeometry(0.125, 10, 10);
  earGeo.scale(0.62, 1.48, 0.92);
  const earL = new THREE.Mesh(earGeo, furMat);
  earL.position.set(-0.25, 0.02, -0.03);
  earL.rotation.z = 0.35;
  const earR = new THREE.Mesh(earGeo, furMat);
  earR.position.set(0.25, 0.02, -0.03);
  earR.rotation.z = -0.35;
  headGroup.add(earL, earR);

  // Snout carry anchor (for visible mouth carrying)
  const snoutCarry = new THREE.Group();
  snoutCarry.position.set(0, -0.06, 0.39);
  headGroup.add(snoutCarry);

  // Fluffy Wagging Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.64, -0.34);
  bodyPivot.add(tailGroup);

  const tailMain = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 10), furMat);
  tailMain.position.set(0, 0.18, -0.1);
  tailMain.rotation.x = -0.65;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), creamMat);
  tailTip.position.set(0, 0.36, -0.22);
  tailGroup.add(tailMain, tailTip);

  // Floating Collection Tray orbiting gently beside Max
  const trayGroup = new THREE.Group();
  trayGroup.position.set(-0.72, 1.05, -0.15);
  root.add(trayGroup);

  const trayRimMat = new THREE.MeshStandardMaterial({
    color: 0xd4a359,
    emissive: 0x78350f,
    emissiveIntensity: 0.25,
    metalness: 0.55,
    roughness: 0.3,
  });
  const trayDish = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.07, 16), trayRimMat);
  trayGroup.add(trayDish);

  const trayPips = new THREE.Group();
  trayPips.position.y = 0.06;
  trayGroup.add(trayPips);

  // Sniffing pulse ring on ground
  const sniffRing = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.55, 32),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  sniffRing.rotation.x = -Math.PI / 2;
  sniffRing.position.y = 0.04;
  root.add(sniffRing);

  let magicSawGroup: THREE.Group | undefined;
  let magicSawAura: THREE.Mesh | undefined;
  if (hasMagicSaw) {
    // Sierra Mágica de los Cortes Iguales: wooden handle with gold trim, green gems, silver blade with green-gold glow
    magicSawGroup = new THREE.Group();
    magicSawGroup.position.set(-0.32, 0.78, 0.04);
    magicSawGroup.rotation.set(0.18, 0.25, -0.35);

    const handleWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c3f18, roughness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.28,
      metalness: 0.65,
      roughness: 0.28,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.9,
      roughness: 0.18,
    });
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x34d399,
      emissiveIntensity: 0.35,
      metalness: 0.75,
      roughness: 0.22,
    });

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.06), handleWoodMat);
    const ferrule = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.072), goldMat);
    ferrule.position.y = 0.085;
    const gem1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), gemMat);
    gem1.position.set(-0.04, 0.085, 0.036);
    const gem2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), gemMat);
    gem2.position.set(0.03, 0.02, 0.034);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.022), bladeMat);
    blade.position.set(0, 0.31, 0);
    const goldSpine = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.43, 0.03), goldMat);
    goldSpine.position.set(0.036, 0.31, 0);

    magicSawAura = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.28, 18),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    magicSawAura.position.set(0, 0.32, 0);
    magicSawGroup.add(handle, ferrule, gem1, gem2, blade, goldSpine, magicSawAura);
    bodyPivot.add(magicSawGroup);
  }

  return {
    root,
    bodyPivot,
    headGroup,
    jawGroup,
    eyelidL,
    eyelidR,
    earL,
    earR,
    tailGroup,
    capeMesh,
    legFL,
    legFR,
    legBL,
    legBR,
    snoutCarry,
    trayGroup,
    trayPips,
    sniffRing,
    contactShadow,
    lanternGroup,
    lanternBeam,
    lanternCore,
    glovePads,
    gloveEquipObjects,
    magicSawGroup,
    magicSawAura,
  };
}

export function createNalaModel(textures: GameTextureSet): NalaRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const caramelMat = new THREE.MeshStandardMaterial({ color: 0xb46c34, roughness: 0.78 });
  const darkBrownMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.82 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf8f2e6, roughness: 0.85 });
  const beigeMat = new THREE.MeshStandardMaterial({ color: 0xe6d0af, roughness: 0.8 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf29a8c, roughness: 0.55 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x24160e, roughness: 0.2 });
  const bandanaMat = new THREE.MeshStandardMaterial({ map: textures.nalaBandana, color: 0xffffff, roughness: 0.65 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 20),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.65 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  // Upright squirrel torso + cream belly + dark stripe
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), caramelMat);
  torso.scale.set(0.95, 1.32, 0.92);
  torso.position.set(0, 0.34, 0);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), creamMat);
  belly.scale.set(0.82, 1.15, 0.6);
  belly.position.set(0, 0.33, 0.13);
  bodyPivot.add(belly);

  const stripe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), darkBrownMat);
  stripe.scale.set(0.55, 1.15, 0.45);
  stripe.position.set(0, 0.36, -0.17);
  bodyPivot.add(stripe);

  // Hind feet
  [-0.12, 0.12].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), beigeMat);
    foot.scale.set(0.85, 0.55, 1.6);
    foot.position.set(fx, 0.045, 0.08);
    bodyPivot.add(foot);
  });

  // Front paws
  const armGeo = new THREE.CapsuleGeometry(0.045, 0.14, 6, 8);
  const armL = new THREE.Mesh(armGeo, beigeMat);
  armL.position.set(-0.2, 0.42, 0.12);
  armL.rotation.z = 0.45;
  armL.rotation.x = -0.35;
  const armR = new THREE.Mesh(armGeo, beigeMat);
  armR.position.set(0.2, 0.42, 0.12);
  armR.rotation.z = -0.45;
  armR.rotation.x = -0.35;
  bodyPivot.add(armL, armR);

  // Purple/Pink Plaid Bandana
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 16), bandanaMat);
  collar.rotation.x = Math.PI / 2 - 0.15;
  collar.position.set(0, 0.58, 0.02);
  const bib = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 4), bandanaMat);
  bib.rotation.x = Math.PI;
  bib.rotation.y = Math.PI / 4;
  bib.position.set(0, 0.48, 0.18);
  bodyPivot.add(collar, bib);

  // Squirrel Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.74, 0.04);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), caramelMat);
  head.scale.set(1.06, 0.95, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  const cheeks = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), creamMat);
  cheeks.scale.set(1.22, 0.65, 0.72);
  cheeks.position.set(0, -0.06, 0.12);
  headGroup.add(cheeks);

  const blaze = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.06), creamMat);
  blaze.position.set(0, 0.06, 0.17);
  blaze.rotation.x = -0.35;
  headGroup.add(blaze);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), pinkMat);
  nose.position.set(0, -0.02, 0.22);
  headGroup.add(nose);

  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.02), creamMat);
  teeth.position.set(0, -0.08, 0.21);
  headGroup.add(teeth);

  // Big expressive eyes
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.085, 0.085].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), eyeMat);
    eye.position.set(ex, 0.045, 0.17);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), whiteMat);
    glint.position.set(ex + 0.015, 0.062, 0.21);
    headGroup.add(eye, glint);
  });

  // Rounded Squirrel Ears with pink interior
  [-0.12, 0.12].forEach((ex, i) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 8), caramelMat);
    ear.position.set(ex, 0.21, -0.02);
    ear.rotation.z = i === 0 ? 0.22 : -0.22;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.09, 6), pinkMat);
    inner.position.set(ex, 0.2, 0.015);
    inner.rotation.z = ear.rotation.z;
    headGroup.add(ear, inner);
  });

  // Large Fluffy Curled Tail (3 overlapping curved segments)
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.24, -0.18);
  bodyPivot.add(tailGroup);

  const t1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), caramelMat);
  t1.scale.set(0.9, 1.35, 0.9);
  t1.position.set(0, 0.15, -0.12);
  t1.rotation.x = -0.35;

  const t2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), caramelMat);
  t2.scale.set(0.95, 1.45, 0.95);
  t2.position.set(0, 0.44, -0.22);
  t2.rotation.x = 0.2;

  const t3 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), creamMat);
  t3.scale.set(0.85, 1.15, 0.85);
  t3.position.set(0, 0.68, -0.13);
  t3.rotation.x = 0.7;

  tailGroup.add(t1, t2, t3);

  return {
    root,
    bodyPivot,
    headGroup,
    tailGroup,
    armL,
    armR,
  };
}

export function createHunterModel(textures: GameTextureSet): HunterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xb4531f, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe7b77d, roughness: 0.85 });
  const darkNoseMat = new THREE.MeshStandardMaterial({ color: 0x2b170e, roughness: 0.25 });
  const tailMat = new THREE.MeshStandardMaterial({ map: textures.hunterTail, color: 0xffffff, roughness: 0.78 });
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 20),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.68 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  // Sturdy beaver torso + lighter tan belly
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), furMat);
  torso.scale.set(1.02, 1.24, 0.96);
  torso.position.set(0, 0.48, 0);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), bellyMat);
  belly.scale.set(0.84, 1.1, 0.72);
  belly.position.set(0, 0.46, 0.195);
  bodyPivot.add(belly);

  // Flat dark-brown webbed beaver feet
  [-0.17, 0.17].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), tailMat);
    foot.scale.set(1.0, 0.45, 1.65);
    foot.position.set(fx, 0.05, 0.12);
    bodyPivot.add(foot);
  });

  // Builder arms
  const armGeo = new THREE.CapsuleGeometry(0.075, 0.24, 6, 10);
  const armL = new THREE.Mesh(armGeo, furMat);
  armL.position.set(-0.35, 0.58, 0.12);
  armL.rotation.z = 0.42;
  armL.rotation.x = -0.25;
  const armR = new THREE.Mesh(armGeo, furMat);
  armR.position.set(0.35, 0.58, 0.12);
  armR.rotation.z = -0.42;
  armR.rotation.x = -0.25;
  bodyPivot.add(armL, armR);

  // Expressive Beaver Head with buck teeth & cheek pads
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.06, 0.05);
  bodyPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 14), furMat);
  cranium.scale.set(1.06, 0.96, 1.0);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Fluffy head hair tufts
  [-0.04, 0.04].forEach((tx, idx) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), furMat);
    tuft.position.set(tx, 0.31, 0.02);
    tuft.rotation.z = idx === 0 ? 0.22 : -0.22;
    headGroup.add(tuft);
  });

  // Rounded tan muzzle cheeks + nose + buck teeth
  [-0.085, 0.085].forEach((mx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), bellyMat);
    cheek.scale.set(1.05, 0.9, 0.95);
    cheek.position.set(mx, -0.075, 0.24);
    headGroup.add(cheek);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), darkNoseMat);
  nose.scale.set(1.3, 0.85, 0.95);
  nose.position.set(0, 0.015, 0.31);
  headGroup.add(nose);

  [-0.042, 0.042].forEach((tx) => {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.095, 0.03), teethMat);
    tooth.position.set(tx, -0.155, 0.29);
    headGroup.add(tooth);
  });

  // Big bright eyes + white glint
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.11, 0.11].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), darkNoseMat);
    eye.position.set(ex, 0.09, 0.245);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), whiteMat);
    glint.position.set(ex + 0.02, 0.11, 0.30);
    headGroup.add(eye, glint);
  });

  // Rounded small beaver ears
  [-0.24, 0.24].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), furMat);
    ear.scale.set(0.85, 1.0, 0.55);
    ear.position.set(ex, 0.23, -0.02);
    headGroup.add(ear);
  });

  // Iconic Flat Cross-Hatched Beaver Paddle Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.24, -0.26);
  bodyPivot.add(tailGroup);

  const paddle = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), tailMat);
  paddle.scale.set(0.95, 0.24, 1.48);
  paddle.position.set(0, 0.02, -0.34);
  paddle.rotation.x = 0.22;
  paddle.castShadow = true;
  tailGroup.add(paddle);

  return {
    root,
    bodyPivot,
    headGroup,
    tailGroup,
    armL,
    armR,
  };
}

export interface ForestAnimalRig {
  id: 'deer' | 'bunny' | 'raccoon' | 'owl' | 'hedgehog';
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  hopMode: boolean;
}

export function createForestAnimals(textures: GameTextureSet): ForestAnimalRig[] {
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e140e, roughness: 0.2 });

  const makeShadow = (r: number) => {
    const s = new THREE.Mesh(new THREE.CircleGeometry(r, 16), shadowMat);
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.015;
    return s;
  };

  // 1. Ciervo (Fawn Deer)
  const deerRoot = new THREE.Group();
  const deerPivot = new THREE.Group();
  deerRoot.add(makeShadow(0.45), deerPivot);
  const deerFur = new THREE.MeshStandardMaterial({ color: 0xb96c35, roughness: 0.78 });
  const deerCream = new THREE.MeshStandardMaterial({ color: 0xf4dec1, roughness: 0.85 });
  const deerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.44, 6, 12), deerFur);
  deerBody.rotation.x = Math.PI / 2;
  deerBody.position.set(0, 0.54, 0);
  deerPivot.add(deerBody);
  [
    [-0.12, 0.18],
    [0.12, 0.18],
    [-0.12, -0.18],
    [0.12, -0.18],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.48, 8), deerFur);
    leg.position.set(lx, 0.24, lz);
    deerPivot.add(leg);
  });
  // White spots on back
  [
    [-0.1, 0.68, -0.05],
    [0.11, 0.67, 0.04],
    [0, 0.71, -0.14],
  ].forEach(([sx, sy, sz]) => {
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), deerCream);
    spot.position.set(sx, sy, sz);
    deerPivot.add(spot);
  });
  const deerHead = new THREE.Group();
  deerHead.position.set(0, 0.88, 0.28);
  const deerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.3, 8), deerFur);
  deerNeck.position.set(0, -0.12, -0.06);
  deerNeck.rotation.x = 0.28;
  const deerSkull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), deerFur);
  const deerSnout = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), deerCream);
  deerSnout.position.set(0, -0.04, 0.14);
  const deerNose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
  deerNose.position.set(0, -0.01, 0.23);
  [-0.11, 0.11].forEach((ex, idx) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), deerFur);
    ear.position.set(ex, 0.14, -0.04);
    ear.rotation.z = idx === 0 ? 0.55 : -0.55;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
    eye.position.set(ex * 0.68, 0.04, 0.12);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), whiteMat);
    glint.position.set(ex * 0.68 + 0.01, 0.05, 0.15);
    deerHead.add(ear, eye, glint);
  });
  deerHead.add(deerNeck, deerSkull, deerSnout, deerNose);
  deerPivot.add(deerHead);

  // 2. Conejito (Bunny)
  const bunnyRoot = new THREE.Group();
  const bunnyPivot = new THREE.Group();
  bunnyRoot.add(makeShadow(0.32), bunnyPivot);
  const bunnyFur = new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.85 });
  const bunnyPink = new THREE.MeshStandardMaterial({ color: 0xf7a7b3, roughness: 0.55 });
  const bunnyBody = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), bunnyFur);
  bunnyBody.scale.set(0.92, 1.15, 0.95);
  bunnyBody.position.set(0, 0.24, 0);
  const bunnyTail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), whiteMat);
  bunnyTail.position.set(0, 0.18, -0.19);
  const bunnyHead = new THREE.Group();
  bunnyHead.position.set(0, 0.48, 0.06);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), bunnyFur);
  const bNose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), bunnyPink);
  bNose.position.set(0, -0.02, 0.16);
  [-0.065, 0.065].forEach((ex, i) => {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 4, 8), bunnyFur);
    ear.position.set(ex, 0.22, -0.02);
    ear.rotation.z = i === 0 ? 0.18 : -0.18;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
    eye.position.set(ex, 0.03, 0.13);
    bunnyHead.add(ear, eye);
  });
  bunnyHead.add(bHead, bNose);
  bunnyPivot.add(bunnyBody, bunnyTail, bunnyHead);

  // 3. Mapache (Raccoon)
  const raccoonRoot = new THREE.Group();
  const raccoonPivot = new THREE.Group();
  raccoonRoot.add(makeShadow(0.38), raccoonPivot);
  const racGray = new THREE.MeshStandardMaterial({ color: 0x7d8590, roughness: 0.82 });
  const racDark = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.78 });
  const racBody = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), racGray);
  racBody.scale.set(0.95, 1.18, 0.95);
  racBody.position.set(0, 0.3, 0);
  const racTail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.36, 8), racDark);
  racTail.position.set(0, 0.24, -0.24);
  racTail.rotation.x = -0.95;
  const racHead = new THREE.Group();
  racHead.position.set(0, 0.58, 0.05);
  const rSkull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), racGray);
  const rMask = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.08), racDark);
  rMask.position.set(0, 0.02, 0.13);
  [-0.075, 0.075].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 6), racGray);
    ear.position.set(ex * 1.4, 0.17, 0);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), whiteMat);
    eye.position.set(ex, 0.03, 0.16);
    racHead.add(ear, eye);
  });
  racHead.add(rSkull, rMask);
  raccoonPivot.add(racBody, racTail, racHead);

  // 4. Búho (Owl)
  const owlRoot = new THREE.Group();
  const owlPivot = new THREE.Group();
  owlRoot.add(makeShadow(0.28), owlPivot);
  const owlBrown = new THREE.MeshStandardMaterial({ color: 0x6f4a2e, roughness: 0.82 });
  const owlCream = new THREE.MeshStandardMaterial({ color: 0xefe1c4, roughness: 0.85 });
  const owlGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3 });
  const owlBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), owlBrown);
  owlBody.scale.set(0.95, 1.25, 0.9);
  owlBody.position.set(0, 0.26, 0);
  const owlBelly = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), owlCream);
  owlBelly.position.set(0, 0.24, 0.09);
  const owlHead = new THREE.Group();
  owlHead.position.set(0, 0.48, 0.02);
  const oHead = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), owlBrown);
  const oBeak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 6), owlGold);
  oBeak.rotation.x = Math.PI / 2;
  oBeak.position.set(0, -0.02, 0.15);
  [-0.06, 0.06].forEach((ex) => {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.048, 10), owlGold);
    disc.position.set(ex, 0.03, 0.13);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
    pupil.position.set(ex, 0.03, 0.135);
    owlHead.add(disc, pupil);
  });
  owlHead.add(oHead, oBeak);
  owlPivot.add(owlBody, owlBelly, owlHead);

  // 5. Erizo (Hedgehog)
  const hedRoot = new THREE.Group();
  const hedPivot = new THREE.Group();
  hedRoot.add(makeShadow(0.28), hedPivot);
  const hedSpines = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.92 });
  const hedFaceMat = new THREE.MeshStandardMaterial({ color: 0xe6c8a0, roughness: 0.85 });
  const hedBack = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), hedSpines);
  hedBack.scale.set(1.0, 0.85, 1.15);
  hedBack.position.set(0, 0.18, -0.03);
  const hedHead = new THREE.Group();
  hedHead.position.set(0, 0.16, 0.14);
  const hSnout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 10), hedFaceMat);
  hSnout.rotation.x = Math.PI / 2;
  const hNose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), eyeMat);
  hNose.position.set(0, 0, 0.11);
  [-0.055, 0.055].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    eye.position.set(ex, 0.04, 0.03);
    hedHead.add(eye);
  });
  hedHead.add(hSnout, hNose);
  hedPivot.add(hedBack, hedHead);

  const specs: Array<{
    id: ForestAnimalRig['id'];
    root: THREE.Group;
    bodyPivot: THREE.Group;
    headGroup: THREE.Group;
    startX: number;
    startZ: number;
    endX: number;
    endZ: number;
    hopMode: boolean;
  }> = [
    { id: 'deer', root: deerRoot, bodyPivot: deerPivot, headGroup: deerHead, startX: 2.3, startZ: -11.4, endX: 4.9, endZ: 4.5, hopMode: false },
    { id: 'bunny', root: bunnyRoot, bodyPivot: bunnyPivot, headGroup: bunnyHead, startX: 1.4, startZ: -10.8, endX: 2.2, endZ: 6.4, hopMode: true },
    { id: 'raccoon', root: raccoonRoot, bodyPivot: raccoonPivot, headGroup: racHead, startX: 3.3, startZ: -11.0, endX: 4.4, endZ: 6.2, hopMode: false },
    { id: 'owl', root: owlRoot, bodyPivot: owlPivot, headGroup: owlHead, startX: 3.9, startZ: -10.5, endX: 3.7, endZ: 4.2, hopMode: true },
    { id: 'hedgehog', root: hedRoot, bodyPivot: hedPivot, headGroup: hedHead, startX: 2.0, startZ: -10.4, endX: 1.5, endZ: 7.1, hopMode: false },
  ];

  specs.forEach((s) => {
    s.root.position.set(s.startX, 0, s.startZ);
  });

  return specs;
}

export function createLunaModel(textures: GameTextureSet): LunaRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const indigoMat = new THREE.MeshStandardMaterial({ color: 0x6b67a8, roughness: 0.78 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd8, roughness: 0.85 });
  const scarfMat = new THREE.MeshStandardMaterial({ map: textures.lunaScarf, color: 0xffffff, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.65 });
  const eyeDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e130c, roughness: 0.2 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.65 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  // Plump owl torso + cream speckled chest
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), indigoMat);
  torso.scale.set(0.96, 1.24, 0.94);
  torso.position.set(0, 0.44, 0);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), creamMat);
  chest.scale.set(0.86, 1.08, 0.68);
  chest.position.set(0, 0.42, 0.14);
  bodyPivot.add(chest);

  // Owl talons
  [-0.12, 0.12].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), goldMat);
    foot.scale.set(1.1, 0.45, 1.5);
    foot.position.set(fx, 0.04, 0.08);
    bodyPivot.add(foot);
  });

  // Teal & gold scarf collar + hanging sash
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.068, 8, 18), scarfMat);
  scarf.rotation.x = Math.PI / 2 - 0.12;
  scarf.position.set(0, 0.72, 0.02);
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.05), scarfMat);
  sash.position.set(0.14, 0.56, 0.23);
  sash.rotation.z = -0.18;
  bodyPivot.add(scarf, sash);

  // Articulated Wings
  const wingGeo = new THREE.SphereGeometry(0.22, 12, 10);
  wingGeo.scale(0.36, 1.32, 0.78);
  const wingL = new THREE.Mesh(wingGeo, indigoMat);
  wingL.position.set(-0.31, 0.46, -0.02);
  wingL.rotation.z = 0.2;
  const wingR = new THREE.Mesh(wingGeo, indigoMat);
  wingR.position.set(0.31, 0.46, -0.02);
  wingR.rotation.z = -0.2;
  bodyPivot.add(wingL, wingR);

  // Wise Owl Head + Ear Tufts + Tiny Gold Spectacles
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.92, 0.04);
  bodyPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 14), indigoMat);
  cranium.scale.set(1.06, 0.94, 0.96);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), creamMat);
  faceMask.scale.set(1.06, 0.88, 0.62);
  faceMask.position.set(0, -0.02, 0.13);
  headGroup.add(faceMask);

  // Ear feather tufts
  [-0.2, 0.2].forEach((tx, idx) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.17, 6), indigoMat);
    tuft.position.set(tx, 0.22, 0);
    tuft.rotation.z = idx === 0 ? 0.62 : -0.62;
    headGroup.add(tuft);
  });

  // Golden upper & articulated lower beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 6), goldMat);
  beak.rotation.x = Math.PI / 2 + 0.14;
  beak.position.set(0, -0.032, 0.27);
  headGroup.add(beak);

  const beakLower = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.075, 6), goldMat);
  beakLower.rotation.x = Math.PI / 2 + 0.28;
  beakLower.position.set(0, -0.062, 0.245);
  headGroup.add(beakLower);

  // Golden amber eyes + blinking eyelids + round spectacles
  const lunaEyelids: THREE.Mesh[] = [];
  [-0.1, 0.1].forEach((ex) => {
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.065, 12), goldMat);
    iris.position.set(ex, 0.04, 0.235);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), eyeDarkMat);
    pupil.position.set(ex, 0.04, 0.24);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), whiteMat);
    glint.position.set(ex + 0.015, 0.058, 0.278);
    const eyelid = new THREE.Mesh(
      new THREE.CircleGeometry(0.068, 12),
      indigoMat,
    );
    eyelid.position.set(ex, 0.068, 0.246);
    eyelid.scale.y = 0.04;
    lunaEyelids.push(eyelid);
    const glassesRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 6, 16), goldMat);
    glassesRim.position.set(ex, 0.032, 0.265);
    headGroup.add(iris, pupil, glint, eyelid, glassesRim);
  });
  const [eyelidL, eyelidR] = lunaEyelids;

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), goldMat);
  bridge.position.set(0, 0.045, 0.27);
  headGroup.add(bridge);

  return {
    root,
    bodyPivot,
    headGroup,
    beakLower,
    eyelidL,
    eyelidR,
    wingL,
    wingR,
  };
}

export function createLulaModel(textures: GameTextureSet): LulaRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xedd3ae, roughness: 0.82 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff8ed, roughness: 0.86 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 });
  const ribbonMat = new THREE.MeshStandardMaterial({
    map: textures.lulaRibbon,
    color: 0xffffff,
    roughness: 0.62,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3 });
  const eyeDarkMat = new THREE.MeshStandardMaterial({ color: 0x241409, roughness: 0.2 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 18),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  // Upright bunny torso + cream belly + emerald gardener neckerchief
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), furMat);
  torso.scale.set(0.95, 1.28, 0.94);
  torso.position.set(0, 0.35, 0);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), creamMat);
  belly.scale.set(0.84, 1.1, 0.62);
  belly.position.set(0, 0.34, 0.12);
  bodyPivot.add(belly);

  const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.24, 12, 1, true, -0.9, 1.8), ribbonMat);
  apron.position.set(0, 0.28, 0.04);
  bodyPivot.add(apron);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.048, 8, 16), ribbonMat);
  collar.rotation.x = Math.PI / 2 - 0.12;
  collar.position.set(0, 0.57, 0.02);
  const flowerPin = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), goldMat);
  flowerPin.position.set(0, 0.56, 0.19);
  bodyPivot.add(collar, flowerPin);

  // Bunny hind feet
  [-0.12, 0.12].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), creamMat);
    foot.scale.set(0.8, 0.52, 1.75);
    foot.position.set(fx, 0.045, 0.09);
    bodyPivot.add(foot);
  });

  // Foraging arms
  const armGeo = new THREE.CapsuleGeometry(0.048, 0.15, 6, 8);
  const armL = new THREE.Mesh(armGeo, furMat);
  armL.position.set(-0.22, 0.43, 0.11);
  armL.rotation.z = 0.42;
  armL.rotation.x = -0.35;
  const armR = new THREE.Mesh(armGeo, furMat);
  armR.position.set(0.22, 0.43, 0.11);
  armR.rotation.z = -0.42;
  armR.rotation.x = -0.35;
  bodyPivot.add(armL, armR);

  // Fluffy white cotton tail
  const tailMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), creamMat);
  tailMesh.position.set(0, 0.24, -0.24);
  bodyPivot.add(tailMesh);

  // Bunny Head + Articulated Jaw + Tall Expressive Ears
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.74, 0.03);
  bodyPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), furMat);
  cranium.scale.set(1.06, 0.96, 1.0);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const cheeks = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), creamMat);
  cheeks.scale.set(1.18, 0.65, 0.72);
  cheeks.position.set(0, -0.055, 0.12);
  headGroup.add(cheeks);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), pinkMat);
  nose.position.set(0, -0.015, 0.22);
  headGroup.add(nose);

  const jawGroup = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), creamMat);
  jawGroup.scale.set(0.9, 0.45, 0.85);
  jawGroup.position.set(0, -0.1, 0.17);
  headGroup.add(jawGroup);

  const lids: THREE.Mesh[] = [];
  [-0.088, 0.088].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), eyeDarkMat);
    eye.position.set(ex, 0.045, 0.18);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), whiteMat);
    glint.position.set(ex + 0.014, 0.06, 0.218);
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      furMat,
    );
    eyelid.position.set(ex, 0.048, 0.184);
    eyelid.scale.y = 0.05;
    lids.push(eyelid);
    headGroup.add(eye, glint, eyelid);
  });
  const [eyelidL, eyelidR] = lids;

  const makeEar = (ex: number, rotZ: number) => {
    const earGrp = new THREE.Group();
    earGrp.position.set(ex, 0.19, -0.01);
    earGrp.rotation.z = rotZ;
    const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 6, 8), furMat);
    outer.scale.set(0.95, 1.0, 0.55);
    outer.position.y = 0.15;
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.17, 4, 8), pinkMat);
    inner.scale.set(0.85, 1.0, 0.35);
    inner.position.set(0, 0.14, 0.024);
    earGrp.add(outer, inner);
    headGroup.add(earGrp);
    return earGrp;
  };
  const earL = makeEar(-0.1, 0.18);
  const earR = makeEar(0.1, -0.18);

  return {
    root,
    bodyPivot,
    headGroup,
    jawGroup,
    eyelidL,
    eyelidR,
    earL,
    earR,
    armL,
    armR,
    tailMesh,
  };
}

export function createMeadowFoodMesh(kind: MeadowFoodKind, value: number, scale = 1): THREE.Group {
  const group = new THREE.Group();

  if (kind === 'carrot') {
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.25,
      roughness: 0.45,
    });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 });
    const count = value >= 3 ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const cGrp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 10), orangeMat);
      body.rotation.x = Math.PI;
      body.position.y = 0.24;
      body.castShadow = true;
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 7), leafMat);
      top.position.y = 0.52;
      cGrp.add(body, top);
      if (count > 1) {
        const angle = (i / count) * Math.PI * 2;
        cGrp.position.set(Math.cos(angle) * 0.14, 0, Math.sin(angle) * 0.14);
        cGrp.rotation.z = (i - 1) * 0.22;
      }
      group.add(cGrp);
    }
  } else if (kind === 'apple') {
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.25,
      roughness: 0.28,
    });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 });
    const offsets: Array<[number, number, number]> =
      value >= 3 ? [[-0.16, 0.16, 0.08], [0.16, 0.16, 0.08], [0, 0.36, -0.06]] : [[0, 0.2, 0]];
    offsets.forEach(([ox, oy, oz]) => {
      const apple = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), redMat);
      apple.position.set(ox, oy, oz);
      apple.castShadow = true;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 5), leafMat);
      leaf.position.set(ox + 0.05, oy + 0.17, oz);
      leaf.rotation.z = -0.6;
      group.add(apple, leaf);
    });
  } else if (kind === 'berry') {
    const blueMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x4338ca,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    const roseMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.3,
      roughness: 0.35,
    });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });
    const baseLeaf = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), leafMat);
    baseLeaf.position.y = 0.06;
    group.add(baseLeaf);
    const pts: Array<[number, number, number, boolean]> = [
      [-0.13, 0.18, 0.08, true],
      [0.13, 0.18, 0.08, false],
      [0, 0.2, -0.14, true],
      [0, 0.33, 0.0, false],
    ];
    pts.forEach(([bx, by, bz, isBlue]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), isBlue ? blueMat : roseMat);
      b.position.set(bx, by, bz);
      b.castShadow = true;
      group.add(b);
    });
  } else {
    // Golden Seeds cluster
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.2,
    });
    const pouchMat = new THREE.MeshStandardMaterial({ color: 0xb08956, roughness: 0.85 });
    const pouch = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 10), pouchMat);
    pouch.position.y = 0.14;
    pouch.castShadow = true;
    group.add(pouch);
    [
      [-0.08, 0.29, 0.05],
      [0.09, 0.29, 0.04],
      [0, 0.33, -0.07],
    ].forEach(([sx, sy, sz], i) => {
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), goldMat);
      seed.scale.set(0.75, 1.35, 0.75);
      seed.position.set(sx, sy, sz);
      seed.rotation.z = (i - 1) * 0.25;
      group.add(seed);
    });
  }

  group.scale.setScalar(scale);
  return group;
}

export interface MeadowAnimalMemberRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  kind: 'rabbit' | 'deer' | 'bear' | 'bird';
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
}

export function createMeadowAnimalFamilies(): MeadowAnimalMemberRig[] {
  const members: MeadowAnimalMemberRig[] = [];
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1c120b, roughness: 0.2 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // 1. 5 Rabbits near Zone 1 (-11.0, 0.65, 6.2)
  const rabFur = new THREE.MeshStandardMaterial({ color: 0xf3eadc, roughness: 0.85 });
  const rabPink = new THREE.MeshStandardMaterial({ color: 0xf7a7b3, roughness: 0.55 });
  [
    [-12.9, 0.65, 5.2],
    [-11.9, 0.65, 4.9],
    [-10.9, 0.65, 4.8],
    [-9.9, 0.65, 4.9],
    [-8.9, 0.65, 5.2],
  ].forEach(([x, y, z], idx) => {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), rabFur);
    body.scale.set(0.95, 1.15, 0.95);
    body.position.y = 0.2;
    const head = new THREE.Group();
    head.position.set(0, 0.42, 0.05);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), rabFur);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), rabPink);
    nose.position.set(0, -0.02, 0.14);
    [-0.05, 0.05].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.17, 4, 6), rabFur);
      ear.position.set(ex, 0.18, -0.01);
      ear.rotation.z = i === 0 ? 0.18 : -0.18;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
      eye.position.set(ex, 0.02, 0.12);
      head.add(ear, eye);
    });
    head.add(skull, nose);
    bodyPivot.add(body, head);
    root.position.set(x, y, z);
    members.push({ root, bodyPivot, headGroup: head, kind: 'rabbit', baseX: x, baseY: y, baseZ: z, phase: idx * 0.9 });
  });

  // 2. 4 Spotted Deer near Zone 2 (-11.4, 1.05, -10.8)
  const deerFur = new THREE.MeshStandardMaterial({ color: 0xb96c35, roughness: 0.78 });
  const deerCream = new THREE.MeshStandardMaterial({ color: 0xf4dec1, roughness: 0.85 });
  [
    [-13.5, 1.05, -12.1],
    [-12.0, 1.05, -12.3],
    [-10.4, 1.05, -12.3],
    [-9.0, 1.05, -11.9],
  ].forEach(([x, y, z], idx) => {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.4, 6, 10), deerFur);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.5;
    bodyPivot.add(body);
    [
      [-0.1, 0.16],
      [0.1, 0.16],
      [-0.1, -0.16],
      [0.1, -0.16],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.03, 0.45, 6), deerFur);
      leg.position.set(lx, 0.22, lz);
      bodyPivot.add(leg);
    });
    const head = new THREE.Group();
    head.position.set(0, 0.82, 0.25);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.28, 8), deerFur);
    neck.position.set(0, -0.12, -0.05);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), deerFur);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), deerCream);
    snout.position.set(0, -0.03, 0.12);
    [-0.09, 0.09].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), deerFur);
      ear.position.set(ex, 0.13, -0.03);
      ear.rotation.z = i === 0 ? 0.5 : -0.5;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), eyeMat);
      eye.position.set(ex * 0.72, 0.03, 0.11);
      head.add(ear, eye);
    });
    head.add(neck, skull, snout);
    bodyPivot.add(head);
    root.position.set(x, y, z);
    members.push({ root, bodyPivot, headGroup: head, kind: 'deer', baseX: x, baseY: y, baseZ: z, phase: idx * 1.1 });
  });

  // 3. 3 Friendly Bears near Zone 3 (11.4, 0.85, 7.2)
  const bearFur = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.85 });
  const bearSnout = new THREE.MeshStandardMaterial({ color: 0xd9b38c, roughness: 0.85 });
  [
    [9.4, 0.85, 5.4],
    [11.4, 0.85, 5.1],
    [13.4, 0.85, 5.4],
  ].forEach(([x, y, z], idx) => {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), bearFur);
    torso.scale.set(1.05, 1.18, 0.95);
    torso.position.y = 0.42;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), bearSnout);
    belly.position.set(0, 0.4, 0.16);
    const head = new THREE.Group();
    head.position.set(0, 0.86, 0.06);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), bearFur);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bearSnout);
    muzzle.position.set(0, -0.04, 0.19);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), eyeMat);
    nose.position.set(0, 0.0, 0.28);
    [-0.17, 0.17].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), bearFur);
      ear.position.set(ex, 0.2, 0);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
      eye.position.set(ex * 0.55, 0.05, 0.2);
      head.add(ear, eye);
    });
    head.add(skull, muzzle, nose);
    bodyPivot.add(torso, belly, head);
    root.position.set(x, y, z);
    members.push({ root, bodyPivot, headGroup: head, kind: 'bear', baseX: x, baseY: y, baseZ: z, phase: idx * 1.3 });
  });

  // 4. 6 Colorful Songbirds near Zone 4 (11.2, 2.05, -11.2) — perched behind table, clear of summit ramp
  const birdColors = [0x38bdf8, 0xf472b6, 0xfbbf24, 0x34d399, 0xa78bfa, 0xfb7185];
  [
    [8.5, 2.05, -12.8],
    [9.4, 2.05, -13.1],
    [10.3, 2.05, -12.9],
    [11.2, 2.05, -13.1],
    [12.1, 2.05, -12.9],
    [11.9, 2.05, -12.2],
  ].forEach(([x, y, z], idx) => {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);
    const plumage = new THREE.MeshStandardMaterial({ color: birdColors[idx % birdColors.length], roughness: 0.45 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), plumage);
    body.scale.set(0.95, 1.0, 1.25);
    body.position.y = 0.18;
    const head = new THREE.Group();
    head.position.set(0, 0.3, 0.09);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), plumage);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 6), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.01, 0.11);
    [-0.045, 0.045].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), whiteMat);
      eye.position.set(ex, 0.03, 0.08);
      head.add(eye);
    });
    head.add(skull, beak);
    [-0.14, 0.14].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.14), plumage);
      wing.position.set(wx, 0.2, 0);
      bodyPivot.add(wing);
    });
    bodyPivot.add(body, head);
    root.position.set(x, y, z);
    members.push({ root, bodyPivot, headGroup: head, kind: 'bird', baseX: x, baseY: y, baseZ: z, phase: idx * 0.8 });
  });

  return members;
}

export function createSimbaModel(textures: GameTextureSet): SimbaRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const quillMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.88 });
  const tanFurMat = new THREE.MeshStandardMaterial({ color: 0xd99f68, roughness: 0.8 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfce7c8, roughness: 0.85 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x3f7d20, roughness: 0.68 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.55 });
  const goggleFrameMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.25 });
  const goggleLensMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.15,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e1109, roughness: 0.2 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.65 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  // Hedgehog body + cream belly
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), tanFurMat);
  torso.scale.set(1.02, 1.15, 0.94);
  torso.position.y = 0.44;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), creamMat);
  belly.scale.set(0.92, 1.08, 0.62);
  belly.position.set(0, 0.43, 0.14);
  bodyPivot.add(belly);

  // Back spiky quill shell
  for (let row = 0; row < 3; row++) {
    for (let i = -2; i <= 2; i++) {
      const quill = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 6), quillMat);
      quill.position.set(i * 0.11, 0.34 + row * 0.13, -0.22 - (2 - Math.abs(i)) * 0.03);
      quill.rotation.x = -1.25;
      quill.rotation.z = -i * 0.22;
      bodyPivot.add(quill);
    }
  }

  // Green carpenter explorer backpack + rolled bedroll + hammer
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.18), packMat);
  pack.position.set(0, 0.5, -0.28);
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 10), packMat);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 0.68, -0.28);
  const hammerHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 6), woodMat);
  hammerHandle.position.set(0.18, 0.48, -0.25);
  hammerHandle.rotation.z = -0.35;
  const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.045), metalMat);
  hammerHead.position.set(0.23, 0.6, -0.25);
  hammerHead.rotation.z = -0.35;
  bodyPivot.add(pack, bedroll, hammerHandle, hammerHead);

  // Red neckerchief collar
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.052, 8, 16), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 0.68, 0.04);
  bodyPivot.add(scarf);

  // Feet
  [-0.12, 0.12].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), tanFurMat);
    foot.scale.set(0.95, 0.62, 1.35);
    foot.position.set(fx, 0.06, 0.06);
    bodyPivot.add(foot);
  });

  // Arms + blueprint scroll in right paw
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 8), tanFurMat);
  armL.position.set(-0.26, 0.5, 0.08);
  armL.rotation.z = 0.55;
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 8), tanFurMat);
  armR.position.set(0.26, 0.52, 0.12);
  armR.rotation.z = -0.55;
  armR.rotation.x = -0.4;
  const blueprint = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }),
  );
  blueprint.rotation.x = Math.PI / 2;
  blueprint.position.set(0.04, -0.1, 0.12);
  armR.add(blueprint);
  bodyPivot.add(armL, armR);

  // Articulated Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0.05);
  bodyPivot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), tanFurMat);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Crown quills radiating from head
  for (let i = -3; i <= 3; i++) {
    const hq = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 6), quillMat);
    hq.position.set(i * 0.08, 0.18 - Math.abs(i) * 0.02, -0.12);
    hq.rotation.x = -0.85;
    hq.rotation.z = -i * 0.28;
    headGroup.add(hq);
  }

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), creamMat);
  snout.scale.set(1.05, 0.78, 1.25);
  snout.position.set(0, -0.04, 0.19);
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), darkMat);
  nose.position.set(0, -0.01, 0.34);
  headGroup.add(nose);

  const jawGroup = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), creamMat);
  jawGroup.scale.set(0.9, 0.45, 0.9);
  jawGroup.position.set(0, -0.1, 0.18);
  headGroup.add(jawGroup);

  // Round ears
  [-0.22, 0.22].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), tanFurMat);
    ear.scale.set(0.85, 0.95, 0.5);
    ear.position.set(ex, 0.08, 0.02);
    headGroup.add(ear);
  });

  // Expressive eyes + blink lids
  const lids: THREE.Mesh[] = [];
  [-0.085, 0.085].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), darkMat);
    eye.position.set(ex, 0.045, 0.2);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), whiteMat);
    glint.position.set(ex + 0.014, 0.06, 0.236);
    const eyelid = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      tanFurMat,
    );
    eyelid.position.set(ex, 0.048, 0.204);
    eyelid.scale.y = 0.05;
    lids.push(eyelid);
    headGroup.add(eye, glint, eyelid);
  });
  const [eyelidL, eyelidR] = lids;

  // Yellow carpenter goggles on forehead
  const gogglesGroup = new THREE.Group();
  gogglesGroup.position.set(0, 0.17, 0.15);
  gogglesGroup.rotation.x = -0.35;
  [-0.085, 0.085].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 8, 14), goggleFrameMat);
    rim.position.x = gx;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.058, 12), goggleLensMat);
    lens.position.set(gx, 0, 0.012);
    gogglesGroup.add(rim, lens);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.02), goggleFrameMat);
  gogglesGroup.add(bridge);
  headGroup.add(gogglesGroup);

  return {
    root,
    bodyPivot,
    headGroup,
    jawGroup,
    eyelidL,
    eyelidR,
    armL,
    armR,
    gogglesGroup,
  };
}



