import assert from 'node:assert/strict';
import test from 'node:test';
import {
  OAK_ELEVATORS,
  OAK_RAMPS,
  OAK_SOLID_BOXES,
  OAK_SOLID_OBSTACLES,
  OAK_STATIONS,
  L5_MECHANISM_POS,
  L5_MISSION_CARD,
  L5_PANTRY_POS,
  INITIAL_LEVEL5_DIALOGUES,
  SIMBA_ALL_MISSIONS_COMPLETE_DIALOGUE,
  SIMBA_REMAINDER_DISCOVERY_DIALOGUE,
  VICTORY_LEVEL5_DIALOGUES,
  activateOakElevator,
  buildSimbaChatDialogue,
  clearCutMarks,
  computeBeamSegments,
  createInitialOakElevators,
  createOakState,
  formatUnits,
  getHelicalStairSteps,
  getOakFloorFromY,
  getOakFloorY,
  installOakPieceOnRefuge,
  interactWithPantryChest,
  moveCutMark,
  openOakRound,
  performMagicSawCut,
  pickupOakWorkbenchPieces,
  resolveOakCollisions,
  restoreOakBeam,
  setCutMarks,
  stepOakElevators,
  toggleCutMark,
  triggerOakHint,
} from './level5Rules';
import { createInitialProgress, recordLevelCompletion } from './progressStore';

test('Level 5 carpentry mission card, dialogues, and discovery story preserve continuity', () => {
  assert.equal(L5_MISSION_CARD.title, 'MISIÓN 5 — EL TALLER DE LOS CORTES MÁGICOS');
  assert.equal(L5_MISSION_CARD.buttonLabel, 'COMENZAR AVENTURA');

  const introTxt = INITIAL_LEVEL5_DIALOGUES.map((d) => d.text).join(' ');
  assert.match(introTxt, /Simba/i);
  assert.match(introTxt, /Sierra Mágica de los Cortes Iguales/i);

  const discoveryTxt = SIMBA_REMAINDER_DISCOVERY_DIALOGUE.map((d) => d.text).join(' ');
  assert.match(discoveryTxt, /2 unidades/i);
  assert.match(discoveryTxt, /Despensa Comunitaria/i);

  const victoryTxt = VICTORY_LEVEL5_DIALOGUES.map((d) => d.text).join(' ');
  assert.match(victoryTxt, /Sierra Mágica/i);
  assert.match(victoryTxt, /Misión Final/i);
});

test('computeBeamSegments slices beams strictly at player marks without auto-calculating', () => {
  assert.deepEqual(computeBeamSegments(12, []), [12]);
  assert.deepEqual(computeBeamSegments(12, [5]), [5, 7]);
  assert.deepEqual(computeBeamSegments(12, [8, 4]), [4, 4, 4]);
  assert.deepEqual(computeBeamSegments(14, [3, 6, 9, 12]), [3, 3, 3, 3, 2]);
  assert.deepEqual(computeBeamSegments(20, [0, 5, 10, 15, 20, 99]), [5, 5, 5, 5]);
});

test('Unequal cuts split physically at exact marks, fail refuge fit check cleanly, and allow unlimited free beam restoration', () => {
  let state = openOakRound(createOakState(), 1);
  assert.equal(state.rounds[1].phase, 'measure');

  // Trying to cut with 0 marks prompts marking first
  state = performMagicSawCut(state);
  assert.equal(state.rounds[1].hasCut, false);
  assert.equal(state.lastEvent, 'mismatch');

  // Player places unequal marks at 5 and 9 -> segments [5, 4, 3]
  state = toggleCutMark(state, 5);
  state = toggleCutMark(state, 9);
  state = performMagicSawCut(state);
  assert.equal(state.rounds[1].hasCut, true);
  assert.deepEqual(
    state.rounds[1].pieces.map((p) => p.length),
    [5, 4, 3],
  );
  assert.equal(state.sawIndicator, 'amber');
  assert.ok(state.rounds[1].unequalPieceIndices.length > 0);

  // Max picks up a test piece and tries installing on squirrel house -> rejected cleanly, piece returned
  state = pickupOakWorkbenchPieces(state, 1);
  assert.equal(state.carryingUnits, 5);
  state = installOakPieceOnRefuge(state, 1);
  assert.equal(state.lastEvent, 'mismatch');
  assert.equal(state.carryingUnits, null);
  assert.equal(state.rounds[1].installedSlots[0], null);

  // Restore beam freely and adjust marks via moveCutMark & clearCutMarks
  state = restoreOakBeam(state, 1);
  assert.equal(state.rounds[1].hasCut, false);
  assert.deepEqual(state.rounds[1].cutMarks, [5, 9]);
  state = moveCutMark(state, 5, 4);
  state = moveCutMark(state, 9, 8);
  assert.deepEqual(state.rounds[1].cutMarks, [4, 8]);

  const cleared = clearCutMarks(state);
  assert.deepEqual(cleared.rounds[1].cutMarks, []);
});

test('Challenges 1, 2, 3 complete via cut -> carry -> refuge installation and unlock sequential floors', () => {
  let state = openOakRound(createOakState(), 1);

  // Challenge 1: 12 ÷ 3 = 4
  state = setCutMarks(state, [4, 8]);
  state = performMagicSawCut(state);
  assert.equal(state.sawIndicator, 'green');
  assert.deepEqual(
    state.rounds[1].pieces.map((p) => p.length),
    [4, 4, 4],
  );

  state = pickupOakWorkbenchPieces(state, 1);
  assert.equal(state.carryingUnits, 4);
  assert.equal(state.carryingCount, 3);
  assert.equal(state.carryingKind, 'refuge');

  state = installOakPieceOnRefuge(state, 1);
  state = installOakPieceOnRefuge(state, 1);
  assert.equal(state.rounds[1].completed, false);
  state = installOakPieceOnRefuge(state, 1);
  assert.equal(state.rounds[1].completed, true);
  assert.equal(state.rounds[2].unlocked, true);
  assert.equal(state.carryingUnits, null);

  // Challenge 2: 20 ÷ 4 = 5
  state = openOakRound(state, 2);
  state = setCutMarks(state, [5, 10, 15]);
  state = performMagicSawCut(state);
  state = pickupOakWorkbenchPieces(state, 2);
  assert.equal(state.carryingUnits, 5);
  assert.equal(state.carryingCount, 4);
  for (let i = 0; i < 4; i++) {
    state = installOakPieceOnRefuge(state, 2);
  }
  assert.equal(state.rounds[2].completed, true);
  assert.equal(state.rounds[3].unlocked, true);

  // Challenge 3: 24 ÷ 6 = 4
  state = openOakRound(state, 3);
  state = setCutMarks(state, [4, 8, 12, 16, 20]);
  state = performMagicSawCut(state);
  state = pickupOakWorkbenchPieces(state, 3);
  assert.equal(state.carryingUnits, 4);
  assert.equal(state.carryingCount, 6);
  for (let i = 0; i < 6; i++) {
    state = installOakPieceOnRefuge(state, 3);
  }
  assert.equal(state.rounds[3].completed, true);
  assert.equal(state.rounds[4].unlocked, true);
});

test('Challenge 4 (14 ÷ 4 = 3 remainder 2): leaves 2u on workbench, triggers Simba discovery, and stores in Despensa Comunitaria', () => {
  let state = createOakState();
  // Unlock rounds 1..3 cleanly
  const roundsConfig: Array<[1 | 2 | 3, number[]]> = [
    [1, [4, 8]],
    [2, [5, 10, 15]],
    [3, [4, 8, 12, 16, 20]],
  ];
  for (const [rid, marks] of roundsConfig) {
    state = openOakRound(state, rid);
    state = setCutMarks(state, marks);
    state = performMagicSawCut(state);
    state = pickupOakWorkbenchPieces(state, rid);
    const count = OAK_STATIONS.find((s) => s.id === rid)!.requiredPieces;
    for (let i = 0; i < count; i++) {
      state = installOakPieceOnRefuge(state, rid);
    }
  }

  // Round 4 invalid attempt: [4, 8, 12] gives [4, 4, 4, 2] -> only 3 pieces of 4, NOT 4 equal pieces!
  state = openOakRound(state, 4);
  state = setCutMarks(state, [4, 8, 12]);
  state = performMagicSawCut(state);
  assert.equal(state.sawIndicator, 'amber');
  state = restoreOakBeam(state, 4);

  // Round 4 valid cut: [3, 6, 9, 12] -> [3, 3, 3, 3, 2]
  state = setCutMarks(state, [3, 6, 9, 12]);
  state = performMagicSawCut(state);
  assert.equal(state.sawIndicator, 'green');
  assert.deepEqual(
    state.rounds[4].pieces.map((p) => p.length),
    [3, 3, 3, 3, 2],
  );

  // Max picks up the 4 equal 3-unit pieces, leaving the 2-unit piece on the workbench!
  state = pickupOakWorkbenchPieces(state, 4);
  assert.equal(state.carryingUnits, 3);
  assert.equal(state.carryingCount, 4);
  assert.equal(state.carryingKind, 'refuge');
  const workbenchRemaining = state.rounds[4].pieces.filter((p) => p.status === 'workbench');
  assert.deepEqual(
    workbenchRemaining.map((p) => p.length),
    [2],
  );

  // Install the 4 cabin pieces
  for (let i = 0; i < 4; i++) {
    state = installOakPieceOnRefuge(state, 4);
  }
  assert.equal(state.rounds[4].completed, false);
  assert.equal(state.rounds[4].phase, 'remainder_pickup');
  assert.equal(state.rounds[4].discoveryTriggered, true);
  assert.equal(state.lastEvent, 'discovery_remainder');
  assert.equal(state.carryingUnits, null);

  // Attempting pantry before picking up leftover prompts returning to table
  const prematurePantry = interactWithPantryChest(state);
  assert.equal(prematurePantry.lastEvent, 'pantry_open');
  assert.equal(prematurePantry.rounds[4].completed, false);

  // Pick up 2-unit leftover plank in 3D and store inside Despensa Comunitaria
  state = pickupOakWorkbenchPieces(state, 4);
  assert.equal(state.carryingUnits, 2);
  assert.equal(state.carryingKind, 'remainder');
  assert.equal(state.rounds[4].phase, 'remainder_pantry');

  state = interactWithPantryChest(state);
  assert.equal(state.rounds[4].completed, true);
  assert.equal(state.rounds[4].pantryStoredUnits, 2);
  assert.equal(state.carryingUnits, null);
  assert.equal(state.allCompleted, true);
  assert.equal(state.lastEvent, 'all_done');

  // Level 5 progressStore records guardián_reparto + Misión Final unlocked
  let pProg = createInitialProgress();
  pProg = recordLevelCompletion(pProg, 1, 60, 4);
  pProg = recordLevelCompletion(pProg, 2, 70, 5);
  pProg = recordLevelCompletion(pProg, 3, 75, 5);
  pProg = recordLevelCompletion(pProg, 4, 80, 6);
  const p1 = recordLevelCompletion(pProg, 5, 110, 8);
  assert.ok(p1.completedLevels.includes(5));
  assert.ok(p1.badges.includes('guardian_reparto'));
  assert.equal(p1.misionFinalUnlocked, true);
  assert.equal(p1.unlockedFragments, 5);
});

test('3 progressive hints give scaffolding without ever modifying cutMarks or auto-cutting', () => {
  let state = openOakRound(createOakState(), 1);
  state = toggleCutMark(state, 5);

  state = triggerOakHint(state);
  assert.equal(state.rounds[1].hintStep, 1);
  assert.deepEqual(state.rounds[1].cutMarks, [5]);
  assert.equal(state.rounds[1].hasCut, false);

  state = triggerOakHint(state);
  assert.equal(state.rounds[1].hintStep, 2);
  assert.equal(state.rounds[1].highlightRulerComparison, true);
  assert.deepEqual(state.rounds[1].cutMarks, [5]);

  state = triggerOakHint(state);
  assert.equal(state.rounds[1].hintStep, 3);
  assert.equal(state.rounds[1].showEqualSpacingGuide, true);
  assert.deepEqual(state.rounds[1].cutMarks, [5]);
  assert.equal(state.rounds[1].hasCut, false);
});

test('Oak elevators, solid obstacles, atrium guardrails, and stations maintain valid 3D geometry', () => {
  const oakState = createOakState();
  let elevators = createInitialOakElevators();

  const lockedTry = activateOakElevator(elevators, 'elev12', 0);
  assert.equal(lockedTry.action, 'locked');

  elevators.elev12.unlocked = true;
  const ride = activateOakElevator(elevators, 'elev12', 0);
  assert.equal(ride.action, 'riding');
  elevators = ride.elevators;

  const spec = OAK_ELEVATORS[0];
  const riderX = (spec.minX + spec.maxX) * 0.5;
  const riderZ = (spec.minZ + spec.maxZ) * 0.5;
  let riderY = 0;
  for (let i = 0; i < 40; i++) {
    const step = stepOakElevators(elevators, 0.05, { x: riderX, y: riderY, z: riderZ });
    elevators = step.elevators;
    riderY += step.riderDeltaY;
  }
  assert.ok(Math.abs(riderY - 3.2) < 0.02);
  assert.equal(getOakFloorFromY(riderY), 2);

  // Atrium railing blocks stepping into open center shaft on Floor 2
  const clampedAtrium = resolveOakCollisions(1.0, 1.0, 3.2, elevators, oakState);
  assert.ok(Math.hypot(clampedAtrium.x, clampedAtrium.z) >= 5.2);

  // Workbench & pantry solid obstacles prevent ghosting
  const pantryRes = resolveOakCollisions(L5_PANTRY_POS.x, L5_PANTRY_POS.z, 9.6, elevators, oakState);
  assert.ok(Math.hypot(pantryRes.x - L5_PANTRY_POS.x, pantryRes.z - L5_PANTRY_POS.z) >= 1.15);

  // Balcony Floor 2 height & mechanism pos validity
  const floorY = getOakFloorY(8.0, -5.0, 3.2, elevators, oakState);
  assert.equal(floorY, 3.2);
  assert.ok(Math.hypot(L5_MECHANISM_POS.x, L5_MECHANISM_POS.z) > 2.4);
  assert.ok(OAK_SOLID_OBSTACLES.length >= 6);
});

test('formatUnits outputs singular/plural Spanish words and Level 5 feedback avoids abbreviated "u"', () => {
  assert.equal(formatUnits(1), '1 unidad');
  assert.equal(formatUnits(4), '4 unidades');

  let state = openOakRound(createOakState(), 1);
  assert.equal(/\d+\s+u\b/.test(state.feedbackText), false);
  state = toggleCutMark(state, 4);
  assert.equal(/\d+\s+u\b/.test(state.feedbackText), false);
  state = toggleCutMark(state, 8);
  state = performMagicSawCut(state);
  assert.equal(/\d+\s+u\b/.test(state.feedbackText), false);
  assert.match(state.feedbackText, /4 unidades/);
  state = pickupOakWorkbenchPieces(state, 1);
  assert.equal(/\d+\s+u\b/.test(state.feedbackText), false);
});

test('Max can climb all 44 helical victory steps smoothly and climb between-floor ramps completely', () => {
  const oakState = createOakState();
  oakState.staircaseGrown = true;
  oakState.rounds[1].completed = true;
  const elevators = createInitialOakElevators();

  // Walk step-by-step up all 44 helical staircase treads to the crown
  const steps = getHelicalStairSteps();
  assert.equal(steps.length, 44);
  let y = 0;
  for (const step of steps) {
    const resolved = resolveOakCollisions(step.x, step.z, y, elevators, oakState);
    assert.ok(Math.hypot(resolved.x - step.x, resolved.z - step.z) < 0.15);
    y = getOakFloorY(resolved.x, resolved.z, y, elevators, oakState);
    assert.ok(y >= step.topY - 0.05);
  }
  assert.ok(y >= 12.4);

  // Climb unlocked ramp from Floor 1 (z=5.2) to Floor 2 (z=-0.5)
  const ramp = OAK_RAMPS[0];
  let rampY = 0;
  const rampX = (ramp.minX + ramp.maxX) * 0.5;
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const z = ramp.axisStart + (ramp.axisEnd - ramp.axisStart) * t;
    rampY = getOakFloorY(rampX, z, rampY, elevators, oakState);
  }
  assert.ok(Math.abs(rampY - 3.2) < 0.05);
});

test('Solid boxes, refuges, and elevator posts block walking through, while jumpable benches support standing on top', () => {
  const oakState = createOakState();
  const elevators = createInitialOakElevators();

  // Rectangular workbench 1 blocks ground-level walking, but jumping onto top (y >= 0.84) stands on it
  const wbBox = OAK_SOLID_BOXES[0];
  const wbCx = (wbBox.minX + wbBox.maxX) * 0.5;
  const wbCz = (wbBox.minZ + wbBox.maxZ) * 0.5;
  const pushedOut = resolveOakCollisions(wbCx, wbCz, 0, elevators, oakState);
  assert.ok(
    pushedOut.x <= wbBox.minX - 0.4 ||
      pushedOut.x >= wbBox.maxX + 0.4 ||
      pushedOut.z <= wbBox.minZ - 0.4 ||
      pushedOut.z >= wbBox.maxZ + 0.4,
  );
  const topSupport = getOakFloorY(wbCx, wbCz, 0.9, elevators, oakState);
  assert.equal(topSupport, wbBox.topY);

  // Squirrel refuge base pushes Max horizontally at ground level
  const refugeOb = OAK_SOLID_OBSTACLES.find((o) => o.id === 'oak-refuge-1-0')!;
  const pushedRef = resolveOakCollisions(refugeOb.x, refugeOb.z, 0, elevators, oakState);
  assert.ok(Math.hypot(pushedRef.x - refugeOb.x, pushedRef.z - refugeOb.z) >= refugeOb.radius + 0.4);
});

test('Montacargas summons when cage is on opposite floor and boards+rides when Max stands beside it', () => {
  let elevators = createInitialOakElevators();
  elevators.elev12.unlocked = true;
  elevators.elev12.progress = 1; // Cage is up on Floor 2

  // Max is on Floor 1 -> summoning brings cage down
  const summoned = activateOakElevator(elevators, 'elev12', 0, -6.5, 2.5);
  assert.equal(summoned.action, 'summoned');
  assert.equal(summoned.elevators.elev12.target, 'bottom');

  // Cage now at Floor 1, Max stands just outside cage -> boards into center & starts riding up
  elevators.elev12.progress = 0;
  elevators.elev12.moving = false;
  const boarded = activateOakElevator(elevators, 'elev12', 0, -6.6, 2.5);
  assert.equal(boarded.action, 'riding');
  assert.ok(boarded.boardToPos);
  assert.equal(boarded.elevators.elev12.target, 'top');
});

test('Montacargas elev34 is unobstructed on Floor 3/4 and carries Max cleanly from Planta 3 to Planta 4 Castores', () => {
  const oakState = createOakState();
  let elevators = createInitialOakElevators();
  elevators.elev12.unlocked = true;
  elevators.elev23.unlocked = true;
  elevators.elev34.unlocked = true;

  const e34 = OAK_ELEVATORS.find((e) => e.id === 'elev34')!;
  const cx = (e34.minX + e34.maxX) * 0.5;
  const cz = (e34.minZ + e34.maxZ) * 0.5;

  // Entrance east of elev34 on Floor 3 is walkable and clear of oak-ramp-23 hole
  const approachRes = resolveOakCollisions(e34.maxX + 0.55, cz, 6.4, elevators, oakState);
  assert.ok(Math.hypot(approachRes.x - (e34.maxX + 0.55), approachRes.z - cz) < 0.05);

  // Max activates elev34 on Floor 3 -> boards & rides up to Floor 4 (y = 9.6)
  const ride = activateOakElevator(elevators, 'elev34', 6.4, e34.maxX + 0.55, cz);
  assert.equal(ride.action, 'riding');
  assert.ok(ride.boardToPos);
  elevators = ride.elevators;

  let ry = ride.boardToPos!.y;
  for (let i = 0; i < 40; i++) {
    const step = stepOakElevators(elevators, 0.05, { x: cx, y: ry, z: cz });
    elevators = step.elevators;
    ry += step.riderDeltaY;
  }
  assert.ok(Math.abs(ry - 9.6) < 0.02);
  assert.equal(getOakFloorFromY(ry), 4);

  // Max steps out onto Floor 4 toward Castores workbench cleanly
  const exitPos = resolveOakCollisions(e34.maxX + 0.65, cz, ry, elevators, oakState);
  assert.equal(getOakFloorY(exitPos.x, exitPos.z, ry, elevators, oakState), 9.6);
});

test('Simba Q&A doubt dialogue lets Max ask doubts and explains without spoiling answers, and completion dialogue specifies Árbol Milenario door', () => {
  const state = createOakState();
  const qnaFloor1 = buildSimbaChatDialogue(state, 1);
  assert.equal(qnaFloor1[0].speaker, 'max');
  assert.match(qnaFloor1[0].text, /duda/i);
  assert.equal(qnaFloor1[1].speaker, 'simba');
  assert.doesNotMatch(qnaFloor1[1].text, /12\s*÷\s*3\s*=\s*4/i);

  const qnaFloorSwitch = buildSimbaChatDialogue(state, 3);
  assert.equal(qnaFloorSwitch[0].speaker, 'max');
  assert.equal(qnaFloorSwitch[1].speaker, 'simba');
  assert.match(qnaFloorSwitch[1].text, /Montacargas/i);

  const doneState = { ...state, allCompleted: true };
  const qnaDone = buildSimbaChatDialogue(doneState, 4);
  assert.equal(qnaDone[0].speaker, 'max');
  assert.match(qnaDone[0].text, /lugar.*insignia/i);
  assert.equal(qnaDone[1].speaker, 'simba');
  assert.match(qnaDone[1].text, /Planta 1/i);
  assert.match(qnaDone[1].text, /Puerta del Árbol Milenario/i);

  const finalTxt = SIMBA_ALL_MISSIONS_COMPLETE_DIALOGUE.map((d) => d.text).join(' ');
  assert.match(finalTxt, /Has cumplido todas las misiones/i);
  assert.match(finalTxt, /insignia.*Árbol Milenario/i);
  assert.match(finalTxt, /Planta 1/i);
  assert.match(finalTxt, /Puerta del Árbol Milenario/i);
});

test('Level 5 final chapter video asset exists and is non-empty for post-level-5 finale', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const videoPath = path.resolve(process.cwd(), 'public/assets/aistudio/Capitulo_Final_45ea6d64.mp4');
  const stat = fs.statSync(videoPath);
  assert.ok(stat.isFile());
  assert.ok(stat.size > 100_000);
});


