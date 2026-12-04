import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNalaChatDialogue,
  computeMachineTotal,
  computeSeedsSummary,
  createInitialSeeds,
  createMachineState,
  fuseTenTensToFlor,
  fuseTenUnitsToBrote,
  getMovingBranchPosition,
  getSupportingFloorY,
  HINT_MESSAGES,
  INITIAL_DIALOGUES,
  isMachineBalanced,
  L1_AUDIO,
  MOVING_BRANCHES,
  placeSeedInTube,
  resolveHorizontalCollisions,
  TARGET_TOTAL,
  ungroupHundredToTenTens,
  verifyOrAdvanceHint,
  VICTORY_DIALOGUE_LINES,
} from './mathRules';

test('initial world seeds sum exactly to 134 across 3 sizes and start camouflaged until sniffed', () => {
  const seeds = createInitialSeeds();
  assert.equal(seeds.length, 17);
  assert.equal(seeds.every((s) => s.sniffed === false), true);
  assert.equal(INITIAL_DIALOGUES.every((d) => Boolean(d.audioUrl)), true);
  assert.equal(VICTORY_DIALOGUE_LINES.every((d) => Boolean(d.audioUrl)), true);
  assert.equal(
    [1, 2, 3].every((k) => Boolean(HINT_MESSAGES[k as 1 | 2 | 3].audioUrl)),
    true,
  );
  assert.equal(buildNalaChatDialogue(10, false, ['Pasto']).every((d) => Boolean(d.audioUrl)), true);
  assert.equal(buildNalaChatDialogue(134, false, []).every((d) => Boolean(d.audioUrl)), true);
  assert.equal(buildNalaChatDialogue(134, true, []).every((d) => Boolean(d.audioUrl)), true);

  for (const audioPath of Object.values(L1_AUDIO)) {
    const filePath = path.join(process.cwd(), 'public', audioPath.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing L1 audio file: ${filePath}`);
  }

  const units = seeds.filter((s) => s.kind === 'unit');
  const tens = seeds.filter((s) => s.kind === 'ten');
  const hundreds = seeds.filter((s) => s.kind === 'hundred');

  assert.equal(units.length, 14);
  assert.equal(tens.length, 2);
  assert.equal(hundreds.length, 1);

  const allCollected = seeds.map((s) => ({ ...s, collected: true }));
  const summary = computeSeedsSummary(allCollected);
  assert.equal(summary.total, TARGET_TOTAL);
  assert.equal(summary.units, 14);
  assert.equal(summary.tens, 2);
  assert.equal(summary.hundreds, 1);
});

test('sorting machine handles 14 units overflow hints and fuses 10U -> 1D to reach 1C 3D 4U', () => {
  let state = createMachineState(14, 2, 1);

  // Place 14 loose units into tube U without grouping
  for (let i = 0; i < 14; i++) {
    state = placeSeedInTube(state, 'tray', 'unit', 'U');
  }

  assert.equal(state.tubeU, 14);
  assert.equal(state.trayUnits, 0);
  assert.equal(state.isCreakingU, true);
  assert.equal(state.hintStep, 1);

  // Advance to Hint 2
  state = verifyOrAdvanceHint(state);
  assert.equal(state.hintStep, 2);
  assert.equal(state.highlightTenInU, true);

  // Advance to Hint 3 -> auto-fuses 10 units into 1 floating Ten
  state = verifyOrAdvanceHint(state);
  assert.equal(state.hintStep, 3);
  assert.equal(state.tubeU, 4);
  assert.equal(state.floatingTen, 1);

  // Place floating Ten + 2 tray Tens into D, and 1 tray Hundred into C
  state = placeSeedInTube(state, 'floatingTen', 'ten', 'D');
  state = placeSeedInTube(state, 'tray', 'ten', 'D');
  state = placeSeedInTube(state, 'tray', 'ten', 'D');
  state = placeSeedInTube(state, 'tray', 'hundred', 'C');

  assert.equal(state.tubeC, 1);
  assert.equal(state.tubeD, 3);
  assert.equal(state.tubeU, 4);
  assert.equal(computeMachineTotal(state), 134);
  assert.equal(isMachineBalanced(state), true);
  assert.equal(state.unlocked, true);
});

test('manual 10U -> 1D and 10D -> 1C fusion and ungrouping work accurately', () => {
  let state = createMachineState(14, 2, 1);
  for (let i = 0; i < 10; i++) {
    state = placeSeedInTube(state, 'tray', 'unit', 'U');
  }
  state = fuseTenUnitsToBrote(state);
  assert.equal(state.tubeU, 0);
  assert.equal(state.floatingTen, 1);

  // Ungroup hundred in tray -> 10 tens in tray, place all in D, fuse 10 -> 1 floating hundred
  state = ungroupHundredToTenTens(state);
  assert.equal(state.trayHundreds, 0);
  assert.equal(state.trayTens, 12);

  for (let i = 0; i < 10; i++) {
    state = placeSeedInTube(state, 'tray', 'ten', 'D');
  }
  assert.equal(state.tubeD, 10);
  state = fuseTenTensToFlor(state);
  assert.equal(state.tubeD, 0);
  assert.equal(state.floatingHundred, 1);
});

test('platform grounding and moving branch delta carry Max smoothly', () => {
  const branch = MOVING_BRANCHES[0];
  const p0 = getMovingBranchPosition(branch, 0);
  const p1 = getMovingBranchPosition(branch, 0.25);

  const support = getSupportingFloorY(p1.x, p1.z, p1.y + 0.05, 0.25, 0, false);
  assert.equal(support.onMovingBranch, true);
  assert.ok(Math.abs(support.floorY - p1.y) < 1e-6);
  assert.ok(Math.abs(support.deltaX - (p1.x - p0.x)) < 1e-6);

  // Spawn position stays clear of central sorting machine obstacle
  const resolved = resolveHorizontalCollisions(0, 8.5, 0.45, false, 0);
  assert.equal(resolved.x, 0);
  assert.equal(resolved.z, 8.5);
});

test('solid collisions prevent walking through shelves, machine console, and pots while allowing jumping onto shelves', () => {
  // Walking at floor level into sorting machine console (|x|<=1.82, |z|<=0.88) pushes Max outside
  const hitMachine = resolveHorizontalCollisions(0, 0.2, 0.42, false, 0);
  assert.ok(Math.abs(hitMachine.z) >= 0.88 + 0.41);

  // Walking at floor level into low west shelf (x: -10.8..-6.4, z: 1.5..4.9, topY: 1.35) pushes Max out
  const hitShelfGround = resolveHorizontalCollisions(-7.0, 3.0, 0.42, false, 0);
  assert.ok(hitShelfGround.x > -6.4 + 0.4 || hitShelfGround.z < 1.5 || hitShelfGround.z > 4.9);

  // Jumping above shelf top (y >= 1.35 - 0.32) allows landing on the shelf
  const onShelfAir = resolveHorizontalCollisions(-8.6, 3.2, 0.42, false, 1.35);
  assert.equal(onShelfAir.x, -8.6);
  assert.equal(onShelfAir.z, 3.2);

  // Walking into corner pot (-12.2, 10.2) pushes Max around it
  const hitPot = resolveHorizontalCollisions(-12.2, 10.4, 0.42, false, 0);
  assert.ok(Math.hypot(hitPot.x + 12.2, hitPot.z - 10.2) >= 1.29);
});

test('Max stays quiet on individual seed drops and celebrates completed place-value tubes enthusiastically', () => {
  let state = createMachineState(4, 3, 1);

  // First 3 unit drops stay on quiet 'place' event without noisy speech triggers
  state = placeSeedInTube(state, 'tray', 'unit', 'U');
  assert.equal(state.lastEvent, 'place');

  for (let i = 1; i < 4; i++) {
    state = placeSeedInTube(state, 'tray', 'unit', 'U');
  }
  assert.equal(state.feedbackSpeaker, 'max');
  assert.equal(state.lastEvent, 'unit_done');
  assert.match(state.feedbackText, /Wooow/i);

  const checkIncomplete = verifyOrAdvanceHint(state);
  assert.equal(checkIncomplete.feedbackSpeaker, 'nala');
  assert.equal(checkIncomplete.lastEvent, 'encouragement');
  assert.match(checkIncomplete.feedbackText, /No te preocupes/i);

  // Completing 3 tens triggers varied joyful Max line
  for (let i = 0; i < 3; i++) {
    state = placeSeedInTube(state, 'tray', 'ten', 'D');
  }
  assert.equal(state.feedbackSpeaker, 'max');
  assert.equal(state.lastEvent, 'ten_done');
  assert.match(state.feedbackText, /Súper, lo logré/i);

  // Placing 1 hundred alone triggers "soy el mejor" milestone
  let stateOnlyC = createMachineState(0, 0, 1);
  stateOnlyC = placeSeedInTube(stateOnlyC, 'tray', 'hundred', 'C');
  assert.equal(stateOnlyC.feedbackSpeaker, 'max');
  assert.equal(stateOnlyC.lastEvent, 'hundred_done');
  assert.match(stateOnlyC.feedbackText, /soy el mejor/i);
});

test('Pre-Level-1 game presentation preamble and Level 1 farewell video assets exist and are non-empty', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  for (const rel of [
    'public/assets/aistudio/presentacion_juego_157f1a04.mp4',
    'public/assets/aistudio/Despedida_nivel_1_8fb1fc05.mp4',
  ]) {
    const videoPath = path.resolve(process.cwd(), rel);
    const stat = fs.statSync(videoPath);
    assert.ok(stat.isFile(), `Missing video file: ${rel}`);
    assert.ok(stat.size > 100_000, `Video file too small: ${rel}`);
  }
});


