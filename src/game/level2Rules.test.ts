import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addUnitToLassoSelection,
  appendMachineDigit,
  buildHunterChatDialogue,
  computeRiverLogsSummary,
  computeRiverScaleTotal,
  createRiverLogs,
  createRiverScaleState,
  findLassoTargetsInRange,
  getLevel2FarewellFallbackDelayMs,
  getRiverFloorY,
  INITIAL_LEVEL2_DIALOGUES,
  isRiverScaleBalanced,
  L2_AUDIO,
  LEVEL2_BRIDGE_TARGET,
  LEVEL2_COLLECT_TARGET,
  LEVEL2_FAREWELL_POST_VOICE_DELAY_MS,
  LEVEL2_SOLVED_AUDIO_DURATION_MS,
  loadHopperLogs,
  moveHundredsToBox,
  moveTensToBox,
  moveUnitsToBox,
  resolveRiverCollisions,
  selectTenUnitsAuto,
  submitMachineAnswer,
  tieSelectedUnitsToTen,
  toggleSelectUnitLog,
  verifyOrAdvanceRiverHint,
  VICTORY_LEVEL2_DIALOGUES,
} from './level2Rules';

test('Level 2 initial dialogues do NOT spoil 433, river logs sum to 308, and all L2 audio assets exist with right context', () => {
  const logs = createRiverLogs();
  assert.equal(logs.length, 11);
  assert.equal(INITIAL_LEVEL2_DIALOGUES.length, 3);
  assert.equal(INITIAL_LEVEL2_DIALOGUES[0].speaker, 'hunter');
  assert.equal(INITIAL_LEVEL2_DIALOGUES[1].speaker, 'max');

  for (const line of INITIAL_LEVEL2_DIALOGUES) {
    assert.equal(line.text.includes('433'), false);
    assert.equal((line.voiceText || '').includes('cuatrocientos'), false);
    assert.equal(Boolean(line.audioUrl), true);
  }
  for (const line of VICTORY_LEVEL2_DIALOGUES) {
    assert.equal(Boolean(line.audioUrl), true);
  }

  // Regression: after fishing all 308 logs, Max & Hunter must NOT reuse intro2 ("pescar los troncos")
  const readyDialogue = buildHunterChatDialogue(LEVEL2_COLLECT_TARGET, false, []);
  assert.equal(readyDialogue[0].speaker, 'max');
  assert.notEqual(readyDialogue[0].audioUrl, L2_AUDIO.intro2);

  for (const audioPath of Object.values(L2_AUDIO)) {
    const filePath = path.join(process.cwd(), 'public', audioPath.replace(/^\//, ''));
    assert.equal(fs.existsSync(filePath), true, `Missing L2 audio file: ${filePath}`);
  }

  const summary = computeRiverLogsSummary(logs.map((l) => ({ ...l, collected: true })));
  assert.equal(summary.hundreds, 3);
  assert.equal(summary.units, 8);
  assert.equal(summary.total, LEVEL2_COLLECT_TARGET);
});

test('Tactile Máquina Sumadora flow moves 5+8 logs into box, ties 10 -> carries 1, confirms 3, moves 1+2 tens, and stacks 1+3 hundreds to solve 433', () => {
  let incomplete = createRiverScaleState(2, 8);
  incomplete = loadHopperLogs(incomplete, 'river');
  assert.equal(incomplete.riverLoaded, false);
  assert.equal(incomplete.step, 'load');

  // Step 1: Load both hoppers
  let state = createRiverScaleState(3, 8);
  state = loadHopperLogs(state, 'warehouse');
  assert.equal(state.warehouseLoaded, true);
  assert.equal(state.step, 'load');
  state = loadHopperLogs(state, 'river');
  assert.equal(state.riverLoaded, true);
  assert.equal(state.step, 'add_u');
  // Regression: loading Max's hopper solo never replays intro2 fishing line
  const riverFirst = loadHopperLogs(createRiverScaleState(3, 8), 'river');
  assert.equal(riverFirst.feedbackSpeaker, 'max');
  assert.equal(riverFirst.feedbackAudioUrl, L2_AUDIO.hopperRiverMax);

  // Step 2a: Physically lower Hunter's 5 and Max's 8 logs into the 10-frame box -> auto-advances to tie_u
  state = moveUnitsToBox(state, 'hunter');
  assert.equal(state.uHunterInBox, true);
  assert.equal(state.step, 'add_u');
  state = moveUnitsToBox(state, 'maxOne');
  assert.equal(state.uMaxLogsInBox, 1);
  assert.equal(state.step, 'add_u');
  state = moveUnitsToBox(state, 'maxAll');
  assert.equal(state.uMaxLogsInBox, 8);
  assert.equal(state.sumU, 13);
  assert.equal(state.step, 'tie_u');

  // Selecting fewer than 10 logs refuses to carry
  state = toggleSelectUnitLog(state, 0);
  state = tieSelectedUnitsToTen(state);
  assert.equal(state.step, 'tie_u');

  // Drag-lasso across 0..9 selects without deselecting index 0 and caps at 10
  for (let i = 0; i < 12; i += 1) {
    state = addUnitToLassoSelection(state, i);
  }
  assert.equal(state.selectedUnitIndices.length, 10);

  // Step 2b: Tie 10 logs -> carry 1 to Tens and advance to confirm_u (Max celebrates with Max's own audio)
  state = selectTenUnitsAuto(state);
  state = tieSelectedUnitsToTen(state);
  assert.equal(state.step, 'confirm_u');
  assert.equal(state.carriedTen, 1);
  assert.equal(state.feedbackSpeaker, 'max');
  assert.equal(state.feedbackAudioUrl, L2_AUDIO.machineTiedMax);

  // Wrong loose-log count stays in confirm_u
  state = appendMachineDigit(state, '5');
  state = submitMachineAnswer(state);
  assert.equal(state.step, 'confirm_u');
  assert.equal(state.wrongAttempts, 2);

  // Step 2c: Confirm 3 remaining loose logs -> moves to add_d
  state = appendMachineDigit(state, '3');
  state = submitMachineAnswer(state);
  assert.equal(state.step, 'add_d');
  assert.equal(state.resultU, 3);

  // Cannot answer Tens before moving bundles into the Decenas box
  state = appendMachineDigit(state, '3');
  state = submitMachineAnswer(state);
  assert.equal(state.step, 'add_d');
  assert.equal(state.feedbackAudioUrl, L2_AUDIO.machineErrNeedMove);

  // Step 3: Move carried +1 and Hunter's 2 bundles into Decenas box
  state = moveTensToBox(state, 'carry');
  assert.equal(state.dCarryInBox, true);
  state = moveTensToBox(state, 'hunter');
  assert.equal(state.dHunterInBox, true);

  // Forgetting carried 1 in Tens (answering 2 instead of 3) triggers carry reminder
  state = appendMachineDigit(state, '2');
  state = submitMachineAnswer(state);
  assert.equal(state.step, 'add_d');
  assert.match(state.feedbackText, /sumar el 1 atado/i);

  // Correct Tens sum: 1 + 2 = 3 -> moves to add_c with Max's own audio
  state = appendMachineDigit(state, '3');
  state = submitMachineAnswer(state);
  assert.equal(state.step, 'add_c');
  assert.equal(state.resultD, 3);
  assert.equal(state.feedbackSpeaker, 'max');
  assert.equal(state.feedbackAudioUrl, L2_AUDIO.machineHundredsIntro);

  // Cannot answer Hundreds before placing all 4 blocks on bridge base
  state = appendMachineDigit(state, '4');
  state = submitMachineAnswer(state);
  assert.equal(state.step, 'add_c');
  assert.equal(state.feedbackAudioUrl, L2_AUDIO.machineErrNeedMove);

  // Step 4: Place 1 Hunter + 3 Max Centena blocks, confirm 4 -> unlocks 433 bridge!
  state = moveHundredsToBox(state, 'hunter');
  state = moveHundredsToBox(state, 'maxAll');
  state = appendMachineDigit(state, '4');
  state = submitMachineAnswer(state);
  assert.equal(state.step, 'complete');
  assert.equal(state.resultC, 4);
  assert.equal(computeRiverScaleTotal(state), LEVEL2_BRIDGE_TARGET);
  assert.equal(isRiverScaleBalanced(state), true);
  assert.equal(state.unlocked, true);
});

test('progressive hints help at active tactile step without bypassing arithmetic', () => {
  let state = createRiverScaleState(3, 8);
  state = loadHopperLogs(state, 'warehouse');
  state = loadHopperLogs(state, 'river');

  state = verifyOrAdvanceRiverHint(state);
  assert.equal(state.hintStep, 1);
  assert.match(state.feedbackText, /5 troncos/i);

  state = moveUnitsToBox(state, 'hunter');
  state = moveUnitsToBox(state, 'maxAll');
  assert.equal(state.step, 'tie_u');

  state = verifyOrAdvanceRiverHint(state);
  state = verifyOrAdvanceRiverHint(state);
  state = verifyOrAdvanceRiverHint(state);
  assert.equal(state.selectedUnitIndices.length, 10);
});

test('river collisions, stepping rocks, bridge decking, north-bridgehead Totem, and lasso target finder behave accurately', () => {
  const logs = createRiverLogs();
  const nearWater = findLassoTargetsInRange(logs, -7.5, 2.5, 9.0);
  assert.ok(nearWater.length >= 2);

  const onRock = getRiverFloorY(-8.5, -0.9, 0.5, false);
  assert.equal(onRock.inRiverWater, false);
  assert.equal(onRock.floorY, 0.45);

  const inWater = getRiverFloorY(0, -2.5, 0, false);
  assert.equal(inWater.inRiverWater, true);

  const onBridge = getRiverFloorY(0, -2.5, 0.3, true);
  assert.equal(onBridge.inRiverWater, false);
  assert.equal(onBridge.floorY, 0.25);

  const hitScale = resolveRiverCollisions(0, 4.7, 0.42, false, 0);
  assert.ok(hitScale.z >= 5.55 || hitScale.z <= 3.85 || Math.abs(hitScale.x) >= 2.2);

  // Before bridge is built, Max cannot walk or jump onto the north bank where the animals are stranded
  const blockedBeforeBridge = resolveRiverCollisions(0, -10.5, 0.42, false, 1.2);
  assert.ok(blockedBeforeBridge.z >= -7.6);
  const sideBypassBeforeBridge = resolveRiverCollisions(-11.0, -10.5, 0.42, false, 1.2);
  assert.ok(sideBypassBeforeBridge.z >= -7.6);
  const northFloorBeforeBridge = getRiverFloorY(2.3, -11.4, 0, false);
  assert.equal(northFloorBeforeBridge.inRiverWater, true);

  // After bridge is built, Max can stand on north bridgehead plaza to reach the Totem,
  // but cannot walk behind the cave or inside/behind the animals' fenced sanctuary
  const onPlaza = resolveRiverCollisions(-2.35, -10.4, 0.42, true, 0);
  assert.equal(onPlaza.z, -10.4);
  const behindAnimalsBlocked = resolveRiverCollisions(2.5, -14.0, 0.42, true, 0);
  assert.ok(behindAnimalsBlocked.z >= -12.2);
  assert.ok(behindAnimalsBlocked.x <= 0.85 || behindAnimalsBlocked.z >= -9.55);

  const hitTotem = resolveRiverCollisions(-2.85, -10.8, 0.42, true, 0);
  assert.ok(
    hitTotem.z >= -10.0 || hitTotem.z <= -11.6 || hitTotem.x >= -1.95 || hitTotem.x <= -3.75,
  );
});

test('Level 2 farewell video fallback delay is safely longer than Hunter solved explanation audio', async () => {
  const { execFileSync } = await import('node:child_process');
  const solvedAudioPath = path.join(
    process.cwd(),
    'public',
    L2_AUDIO.machineSolved.replace(/^\//, ''),
  );
  const audioBytes = fs.readFileSync(solvedAudioPath);
  assert.ok(audioBytes.length > 0);
  let audioDurationMs = Math.round((audioBytes.length / 8000) * 1000);
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', solvedAudioPath],
      { encoding: 'utf8' },
    ).trim();
    const secs = Number.parseFloat(out);
    if (Number.isFinite(secs) && secs > 0) {
      audioDurationMs = Math.round(secs * 1000);
    }
  } catch {
    // Keep CBR fallback if ffprobe is unavailable
  }
  assert.ok(
    audioDurationMs >= 10_000,
    `Expected Hunter final explanation audio to be >=10s, got ${audioDurationMs}ms`,
  );
  assert.ok(
    getLevel2FarewellFallbackDelayMs(false) > Math.max(audioDurationMs, LEVEL2_SOLVED_AUDIO_DURATION_MS),
    'Unmuted fallback delay must exceed Hunter full explanation duration',
  );
  assert.ok(getLevel2FarewellFallbackDelayMs(true) >= 2500);
  assert.ok(LEVEL2_FAREWELL_POST_VOICE_DELAY_MS >= 450);
});

