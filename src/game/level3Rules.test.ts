import assert from 'node:assert/strict';
import test from 'node:test';
import {
  answerUnderstandUnits,
  buildLunaChatDialogue,
  CAVE_LABYRINTH_WALLS,
  CAVE_MOVING_PLATFORMS,
  CAVE_PERIMETER_WALLS,
  CAVE_PLATFORMS,
  CAVE_RAMPS,
  CAVE_SOLID_BOXES,
  CAVE_STAGE_BARRIERS,
  CAVE_STALACTITES,
  CAVE_STATIONS,
  clearTankResultDigit,
  computeLeversSummary,
  computeLunaCompanionTarget,
  computeSmartCaveCamera,
  computeTankTotals,
  createCaveLevers,
  createCaveSecrets,
  createExtractionTankState,
  evaluateLunaContextEvent,
  extractFromTank,
  findCaveLanternTargets,
  getCaveFloorY,
  getCaveMovingPlatformPosition,
  getLevel3FarewellFallbackDelayMs,
  INITIAL_LEVEL3_DIALOGUES,
  L3_COLLECT_C,
  L3_COLLECT_D,
  L3_COLLECT_TOTAL_GOAL,
  L3_COLLECT_U,
  L3_CRYSTAL_TARGET,
  L3_EXPECTED_REMAINING,
  L3_LIGHTS_TOTAL_GOAL,
  L3_START_TOTAL,
  L3_SUBTRACT_TARGET,
  LEVEL3_FAREWELL_POST_VOICE_DELAY_MS,
  openCaveStation,
  resolveCaveCollisions,
  returnToTankFromFunnel,
  revealTankFrostWithLantern,
  selectTankResultCol,
  setTankResultDigit,
  shatterHundredBoxOnAnvil,
  shatterTenBarOnAnvil,
  shouldWaitForLevel3VictoryVoice,
  submitTankVerification,
  syncTankCollection,
  triggerManualTankHint,
  VICTORY_LEVEL3_DIALOGUES,
} from './level3Rules';
import {
  createInitialProgress,
  recordLevelCompletion,
  sanitizeProgress,
} from './progressStore';

test('Level 3 opening dialogues explain unified 523/275 U/D/C mission without spoiling 248', () => {
  assert.equal(L3_START_TOTAL - L3_SUBTRACT_TARGET, L3_EXPECTED_REMAINING);
  assert.equal(L3_LIGHTS_TOTAL_GOAL, L3_EXPECTED_REMAINING);
  assert.equal(L3_COLLECT_U + L3_COLLECT_D * 10 + L3_COLLECT_C * 100, L3_COLLECT_TOTAL_GOAL);
  assert.equal(L3_COLLECT_TOTAL_GOAL, L3_SUBTRACT_TARGET);

  const allText = INITIAL_LEVEL3_DIALOGUES.map((d) => d.text).join(' ');
  assert.match(allText, /523/);
  assert.match(allText, /275/);
  assert.match(allText, /Unidades/i);
  assert.match(allText, /Decenas/i);
  assert.match(allText, /Centenas/i);
  assert.doesNotMatch(allText, /248/);
  assert.match(VICTORY_LEVEL3_DIALOGUES[1].text, /248 luces/);
});

test('14 unified U/D/C pickups sum to 275 and are clear of walls, stalactites, and pedestals', () => {
  const pickups = createCaveLevers();
  assert.equal(pickups.length, L3_CRYSTAL_TARGET);
  assert.equal(pickups.length, 14);
  assert.equal(pickups.filter((p) => p.kind === 'unit').length, L3_COLLECT_U);
  assert.equal(pickups.filter((p) => p.kind === 'ten').length, L3_COLLECT_D);
  assert.equal(pickups.filter((p) => p.kind === 'hundred').length, L3_COLLECT_C);

  const summaryInit = computeLeversSummary(pickups);
  assert.equal(summaryInit.collectedTotal, 0);
  assert.equal(summaryInit.readyToSolve, false);

  const allCollected = pickups.map((p) => ({ ...p, activated: true, fogCleared: true, collected: true }));
  const summaryDone = computeLeversSummary(allCollected);
  assert.equal(summaryDone.units, 5);
  assert.equal(summaryDone.tens, 7);
  assert.equal(summaryDone.hundreds, 2);
  assert.equal(summaryDone.collectedTotal, 275);
  assert.equal(summaryDone.readyToSolve, true);

  const secrets = createCaveSecrets();
  assert.equal(secrets.length, 2);

  const allWallBoxes = [...CAVE_PERIMETER_WALLS, ...CAVE_LABYRINTH_WALLS, ...CAVE_SOLID_BOXES];
  for (const c of pickups) {
    for (const s of CAVE_STALACTITES) {
      const dist = Math.hypot(c.x - s.x, c.z - s.z);
      assert.ok(dist > s.radius + 0.65, `Pickup ${c.id} too close to ${s.id}: ${dist}`);
    }
    for (const b of allWallBoxes) {
      const inside =
        c.x >= b.minX - 0.25 && c.x <= b.maxX + 0.25 && c.z >= b.minZ - 0.25 && c.z <= b.maxZ + 0.25;
      assert.equal(inside, false, `Pickup ${c.id} overlaps solid box ${b.id}`);
    }
  }

  const hits = findCaveLanternTargets(pickups, -7.6, 9.8, 4.6);
  assert.ok(hits.length >= 1);
  assert.equal(hits[0].lever.id, 'crys-u-1');
});

test('Cavern perimeter & labyrinth walls prevent ghosting; all wings are open; Bronze Door gates exit', () => {
  const r = 0.42;
  assert.equal(CAVE_STAGE_BARRIERS.length, 0);

  for (const wall of [...CAVE_PERIMETER_WALLS, ...CAVE_LABYRINTH_WALLS]) {
    const cx = (wall.minX + wall.maxX) / 2;
    const cz = (wall.minZ + wall.maxZ) / 2;
    const resolved = resolveCaveCollisions(cx, cz, r, false, 0, true, true);
    const dx = Math.max(wall.minX - resolved.x, 0, resolved.x - wall.maxX);
    const dz = Math.max(wall.minZ - resolved.z, 0, resolved.z - wall.maxZ);
    const distFromWall = Math.hypot(dx, dz);
    assert.ok(
      distFromWall >= r - 0.002 ||
        Math.abs(resolved.x) >= 15.5 - r - 0.01 ||
        resolved.z >= 13.8 - r - 0.01 ||
        resolved.z <= -20.8 + r - 0.01,
      `Max penetrated solid wall ${wall.id} (dist=${distFromWall})`,
    );
  }

  // East & North archways are open immediately from mission start
  const openEast = resolveCaveCollisions(4.5, 7.5, r, false, 0, false, false);
  assert.equal(openEast.hitBarrierStage, null);
  assert.equal(openEast.x, 4.5);

  const openNorth = resolveCaveCollisions(0, -9.8, r, false, 0, false, false);
  assert.equal(openNorth.hitBarrierStage, null);
  assert.equal(openNorth.z, -9.8);

  // Closed door blocks exit; open door permits walking through the central arch only
  const blockedDoor = resolveCaveCollisions(0, -20.9, r, false, 0, true, true);
  assert.ok(blockedDoor.z >= -20.3 + r - 0.002);

  const openDoor = resolveCaveCollisions(0, -21.5, r, true, 0, true, true);
  assert.equal(openDoor.z, -21.5);
});

test('Walkable sloped ramps, stepping-stone jumps & moving platform carry behave smoothly', () => {
  // Smooth continuous climb up ramp-e1-a from x=-8.2 (y=0) to x=-11.4 (y=0.85)
  let prevY = 0;
  for (let i = 0; i <= 8; i++) {
    const x = -8.2 - i * 0.4;
    const f = getCaveFloorY(x, 8.7, prevY + 0.12);
    assert.ok(f.onRamp || (i === 8 && f.platformId === 'plat-e1-a'));
    assert.ok(f.floorY >= prevY - 0.001, `Ramp descended unexpectedly at x=${x}`);
    prevY = f.floorY;
  }
  assert.ok(Math.abs(prevY - 0.85) < 0.02);

  // Verify every ramp endpoint connects cleanly to ground or target platform
  for (const ramp of CAVE_RAMPS) {
    const startX = ramp.axis === 'x' ? ramp.axisStart : (ramp.minX + ramp.maxX) / 2;
    const startZ = ramp.axis === 'z' ? ramp.axisStart : (ramp.minZ + ramp.maxZ) / 2;
    const fStart = getCaveFloorY(startX, startZ, ramp.yStart + 0.2);
    assert.ok(Math.abs(fStart.floorY - ramp.yStart) < 0.15, `Ramp ${ramp.id} start mismatch`);
  }

  // Stepping stone gap across West chasm is <= 1.4u horizontally and well within jump range
  const platA = CAVE_PLATFORMS.find((p) => p.id === 'plat-e1-a')!;
  const rock1 = CAVE_PLATFORMS.find((p) => p.id === 'rock-e1-1')!;
  const platS1 = CAVE_PLATFORMS.find((p) => p.id === 'plat-station1')!;
  assert.ok(platA.minZ - rock1.maxZ <= 1.4);
  assert.ok(rock1.minZ - platS1.maxZ <= 1.4);

  // Moving platform oscillates and supplies carry deltas
  const mp = CAVE_MOVING_PLATFORMS[0];
  const p0 = getCaveMovingPlatformPosition(mp, 0);
  const p1 = getCaveMovingPlatformPosition(mp, 0.2);
  const onMp = getCaveFloorY(p1.x, p1.z, p1.y + 0.1, 0.2, 0);
  assert.equal(onMp.onMovingPlatform, true);
  assert.ok(Math.abs(onMp.deltaZ - (p1.z - p0.z)) < 0.001);
});

test('Smart cavern camera pulls in on wall occlusion and Luna perches calmly beside Central Machine', () => {
  const cam = computeSmartCaveCamera({
    playerX: -5.6,
    playerY: 0,
    playerZ: -1.5,
    playerVx: 0,
    playerVz: -1,
    playerYaw: 0,
    camYaw: Math.PI / 2,
    grounded: true,
    onRamp: false,
    doorOpen: false,
    stage1Done: false,
    stage2Done: false,
  });
  assert.equal(cam.occludedPulledIn, true);
  assert.ok(cam.posX >= -15.2 && cam.posX <= 15.2);

  // Luna stays calmly perched beside Central Machine regardless of where Max explores
  assert.equal(CAVE_STATIONS.length, 1);
  assert.equal(CAVE_STATIONS[0].id, 'central');

  const lunaPosA = computeLunaCompanionTarget({
    playerX: -12.5,
    playerY: 1.4,
    playerZ: -0.4,
    playerYaw: 0,
    objectiveX: 0,
    objectiveY: 0,
    objectiveZ: 2.5,
    doorOpen: false,
    stage1Done: false,
    stage2Done: false,
  });
  const lunaPosB = computeLunaCompanionTarget({
    playerX: 11.8,
    playerY: 2.15,
    playerZ: -7.4,
    playerYaw: 1.2,
    objectiveX: 0,
    objectiveY: 0,
    objectiveZ: 2.5,
    doorOpen: false,
    stage1Done: false,
    stage2Done: false,
  });
  assert.deepEqual(lunaPosA, lunaPosB);
  assert.equal(lunaPosA.x, CAVE_STATIONS[0].perchX);
  assert.equal(lunaPosA.z, CAVE_STATIONS[0].perchZ);

  const lunaDoor = computeLunaCompanionTarget({
    playerX: 0,
    playerY: 0,
    playerZ: 0,
    playerYaw: 0,
    objectiveX: 0,
    objectiveY: 0,
    objectiveZ: -20.85,
    doorOpen: false,
    stage1Done: true,
    stage2Done: true,
    stage3Done: true,
    unlocked: true,
  });
  assert.ok(lunaDoor.z < -15);

  const tank = createExtractionTankState();
  // Luna stays silent by default during exploration (near ramp, idle, or near station)
  assert.equal(
    evaluateLunaContextEvent({
      playerX: 0,
      playerY: 0,
      playerZ: 11.4,
      idleSeconds: 20,
      lanternOn: false,
      tank,
    }),
    null,
  );
  assert.equal(
    evaluateLunaContextEvent({
      playerX: -8.0,
      playerY: 0,
      playerZ: 8.7,
      idleSeconds: 0.5,
      lanternOn: true,
      tank,
    }),
    null,
  );

  // Only triggers when explicitly requested by player
  const rampCheck = evaluateLunaContextEvent({
    playerX: -8.0,
    playerY: 0,
    playerZ: 8.7,
    idleSeconds: 0.5,
    lanternOn: true,
    tank,
    requestedByPlayer: true,
  });
  assert.equal(rampCheck?.type, 'near_ramp');

  const readyTank = { ...tank, readyToSolve: true, collectedTotal: 275 };
  assert.equal(
    evaluateLunaContextEvent({
      playerX: 0,
      playerY: 0,
      playerZ: 4.1,
      idleSeconds: 0.5,
      lanternOn: true,
      tank: readyTank,
    }),
    null,
  );
  const stationCheck = evaluateLunaContextEvent({
    playerX: 0,
    playerY: 0,
    playerZ: 4.1,
    idleSeconds: 0.5,
    lanternOn: true,
    tank: readyTank,
    requestedByPlayer: true,
  });
  assert.equal(stationCheck?.type, 'near_station');

  // Explicit "Hablar con Luna" chat dialogue covers exploration, central tank, and bronze door
  const chatExplore = buildLunaChatDialogue(tank, 3, 14);
  assert.equal(chatExplore[0]?.speaker, 'luna');
  assert.ok(chatExplore[0]?.voiceText && chatExplore[0].voiceText.length > 10);

  const chatReady = buildLunaChatDialogue(readyTank, 14, 14);
  assert.equal(chatReady[0]?.id, 'l3-chat-central');
  assert.ok(chatReady[0]?.voiceText && chatReady[0].voiceText.length > 10);

  const chatUnlocked = buildLunaChatDialogue({ ...readyTank, unlocked: true }, 14, 14);
  assert.equal(chatUnlocked[0]?.id, 'l3-chat-door');
  assert.ok(chatUnlocked[0]?.voiceText && chatUnlocked[0].voiceText.length > 10);
});

test('Unified mission gates Central Machine until 275 lights, then solves complete 523 − 275 = 248 without spoilers', () => {
  let state = createExtractionTankState();
  assert.equal(state.step, 'illuminate');
  assert.equal(state.readyToSolve, false);
  assert.equal(computeTankTotals(state).conservedTotal, 523);

  // Attempting to open Central Machine before gathering 275 lights shakes and lists missing pieces without spoiling 248
  const lockedEarly = openCaveStation(state, 'central');
  assert.equal(lockedEarly.isShaking, true);
  assert.doesNotMatch(lockedEarly.feedbackText, /248/);

  // Collect all 14 U/D/C lights (5 U + 7 D + 2 C = 275)
  const collectedLevers = createCaveLevers().map((l) => ({
    ...l,
    activated: true,
    fogCleared: true,
    collected: true,
  }));
  state = syncTankCollection(state, collectedLevers);
  assert.equal(state.collectedU, 5);
  assert.equal(state.collectedD, 7);
  assert.equal(state.collectedC, 2);
  assert.equal(state.collectedTotal, 275);
  assert.equal(state.readyToSolve, true);

  state = openCaveStation(state, 'central');
  assert.equal(state.isShaking, false);

  state = revealTankFrostWithLantern(state);
  assert.equal(state.step, 'understand_u');
  assert.doesNotMatch(state.feedbackText, /248/);

  state = answerUnderstandUnits(state, true);
  assert.equal(state.isShaking, true);
  state = answerUnderstandUnits(state, false);
  assert.equal(state.step, 'unbundle_d');

  // Wrong early extraction triggers progressive hints & animation without spoilers
  state = extractFromTank(state, 'U', 1);
  state = extractFromTank(state, 'U', 1);
  state = extractFromTank(state, 'U', 1);
  assert.equal(state.demoAnimation, 'unbundle_d');

  state = shatterTenBarOnAnvil(state);
  assert.equal(state.step, 'extract_u');
  assert.equal(state.tankD, 1);
  assert.equal(state.tankU, 13);
  assert.equal(computeTankTotals(state).conservedTotal, 523);

  state = triggerManualTankHint(state);
  assert.doesNotMatch(state.feedbackText, /248/);

  // Extract 5 Unidades -> automatically advances to unbundle_c
  state = extractFromTank(state, 'U', 2);
  state = returnToTankFromFunnel(state, 'U', 1);
  state = extractFromTank(state, 'U', 4);
  assert.equal(state.extractedU, 5);
  assert.equal(state.tankU, 8);
  assert.equal(state.stage1Done, true);
  assert.equal(state.step, 'unbundle_c');

  // Shatter 1C -> Extract 7D -> automatically advances to extract_c
  state = shatterHundredBoxOnAnvil(state);
  assert.equal(state.step, 'extract_d');
  assert.equal(state.tankC, 4);
  assert.equal(state.tankD, 11);
  assert.equal(computeTankTotals(state).conservedTotal, 523);

  state = extractFromTank(state, 'D', 7);
  assert.equal(state.extractedD, 7);
  assert.equal(state.tankD, 4);
  assert.equal(state.stage2Done, true);
  assert.equal(state.step, 'extract_c');

  // Extract 2C -> automatically advances to build_result
  state = extractFromTank(state, 'C', 2);
  assert.equal(state.extractedC, 2);
  assert.equal(state.tankC, 2);
  assert.equal(computeTankTotals(state).extractedTotal, 275);
  assert.equal(computeTankTotals(state).tankTotal, 248);
  assert.equal(state.stage3Done, true);
  assert.equal(state.step, 'build_result');

  // Wrong answer -> shakes without spoiler -> enter 248 -> unlock Key & light 248 cavern lights!
  state = selectTankResultCol(state, 'U');
  state = setTankResultDigit(state, 9);
  state = clearTankResultDigit(state, 'U');
  assert.equal(state.resultU, null);
  state = setTankResultDigit(state, 8, 'U');
  state = setTankResultDigit(state, 5, 'D');
  state = setTankResultDigit(state, 2, 'C');
  state = submitTankVerification(state);
  assert.equal(state.isShaking, true);
  assert.equal(state.unlocked, false);
  assert.doesNotMatch(state.feedbackText, /248/);

  state = setTankResultDigit(state, 4, 'D');
  state = submitTankVerification(state);
  assert.equal(state.step, 'complete');
  assert.equal(state.unlocked, true);
  assert.equal(state.recoveredLightsTotal, 248);
  assert.equal(state.lightsU, 8);
  assert.equal(state.lightsD, 40);
  assert.equal(state.lightsC, 200);
  assert.match(state.feedbackText, /248/);
});

test('Progress store persists badges, tools, fragments, and unlocks meadow on Level 3 victory', () => {
  let p = createInitialProgress();
  assert.equal(p.unlockedFragments, 0);
  assert.equal(p.meadowUnlocked, false);

  p = recordLevelCompletion(p, 1, 95, 4);
  p = recordLevelCompletion(p, 2, 120, 6);
  p = recordLevelCompletion(p, 3, 140, 8);

  const restored = sanitizeProgress(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(restored.completedLevels, [1, 2, 3]);
  assert.equal(restored.unlockedFragments, 3);
  assert.ok(restored.badges.includes('guardian'));
  assert.ok(restored.badges.includes('constructor'));
  assert.ok(restored.badges.includes('detective'));
  assert.ok(restored.tools.includes('cuerda_magica'));
  assert.ok(restored.tools.includes('linterna_cristal'));
  assert.ok(restored.tools.includes('guantes_precision'));
  assert.equal(restored.meadowUnlocked, true);
});

test('Mixed-order U, D, and C collection works in one single pass before opening Central Machine', () => {
  const pickups = createCaveLevers();
  let state = createExtractionTankState();

  // Collect Decenas and Centenas first, then only some Unidades (no forced station visit between them)
  const partialPickups = pickups.map((p) => {
    if (p.kind === 'ten' || p.kind === 'hundred' || p.id === 'crys-u-1' || p.id === 'crys-u-2') {
      return { ...p, activated: true, fogCleared: true, collected: true };
    }
    return p;
  });
  state = syncTankCollection(state, partialPickups);
  assert.equal(state.collectedU, 2);
  assert.equal(state.collectedD, 7);
  assert.equal(state.collectedC, 2);
  assert.equal(state.collectedTotal, 272);
  assert.equal(state.readyToSolve, false);

  const lockedPartial = openCaveStation(state, 'central');
  assert.equal(lockedPartial.isShaking, true);
  assert.match(lockedPartial.feedbackText, /3 U/);

  // Collect remaining Unidades -> ready to solve complete 523 − 275 at Central Machine
  const allPickups = partialPickups.map((p) => ({
    ...p,
    activated: true,
    fogCleared: true,
    collected: true,
  }));
  state = syncTankCollection(state, allPickups);
  assert.equal(state.collectedTotal, 275);
  assert.equal(state.readyToSolve, true);

  const opened = openCaveStation(state, 'central');
  assert.equal(opened.isShaking, false);
  assert.equal(opened.activeStation, 'central');
});

test('Level 3 farewell video waits until Luna finishes speaking her outcome explanation', () => {
  assert.equal(LEVEL3_FAREWELL_POST_VOICE_DELAY_MS, 900);
  assert.ok(getLevel3FarewellFallbackDelayMs(false) > 15000);
  assert.ok(getLevel3FarewellFallbackDelayMs(true) < getLevel3FarewellFallbackDelayMs(false));

  // While Luna is still explaining (unmuted, not ended, speaking), farewell MUST wait
  assert.equal(
    shouldWaitForLevel3VictoryVoice({
      muted: false,
      voiceEnded: false,
      isVoiceSpeaking: true,
    }),
    true,
  );

  // Once Luna's explanation finishes, farewell may launch
  assert.equal(
    shouldWaitForLevel3VictoryVoice({
      muted: false,
      voiceEnded: true,
      isVoiceSpeaking: true,
    }),
    false,
  );
  assert.equal(
    shouldWaitForLevel3VictoryVoice({
      muted: false,
      voiceEnded: false,
      isVoiceSpeaking: false,
    }),
    false,
  );
  assert.equal(
    shouldWaitForLevel3VictoryVoice({
      muted: true,
      voiceEnded: false,
      isVoiceSpeaking: true,
    }),
    false,
  );
});
