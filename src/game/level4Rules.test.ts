import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  addFoodToStationBin,
  adjustMagicBasketBin,
  buildLulaChatDialogue,
  computeLulaCompanionTarget,
  computeMagicBasketState,
  computeMeadowFoodSummary,
  createMeadowFoods,
  createMeadowState,
  evaluateLulaContextEvent,
  findMeadowPrecisionGloveTargets,
  getActiveMeadowObjective,
  getLevel4FarewellFallbackDelayMs,
  getMeadowFloorY,
  getMeadowReadyAudioUrl,
  getMeadowStationDoneAudioUrl,
  INITIAL_LEVEL4_DIALOGUES,
  L4_AUDIO,
  L4_FLOWER_ARCH_POS,
  L4_SPAWN_POS,
  LEVEL4_FAREWELL_POST_VOICE_DELAY_MS,
  MEADOW_FOODS_INITIAL,
  MEADOW_PLATFORMS,
  MEADOW_RAMPS,
  MEADOW_SOLID_BOXES,
  MEADOW_SOLID_OBSTACLES,
  MEADOW_STATIONS,
  moveFoodBetweenStationBins,
  openMeadowStation,
  removeFoodFromStationBin,
  resolveMeadowCollisions,
  shouldWaitForLevel4VictoryVoice,
  syncMeadowCollection,
  triggerManualMeadowHint,
  updateMagicBasketCompartments,
  verifyMeadowStationGroups,
  VICTORY_LEVEL4_DIALOGUES,
} from './level4Rules';
import {
  createInitialProgress,
  recordLevelCompletion,
  sanitizeProgress,
} from './progressStore';

test('Level 4 dialogues preserve Max and Lula continuity, Guantes de Recolección, and Guardián de la Cosecha badge', () => {
  const introText = INITIAL_LEVEL4_DIALOGUES.map((d) => d.text).join(' ');
  assert.match(introText, /Lula/i);
  assert.match(introText, /Guantes de Recolección/i);
  assert.doesNotMatch(introText, /Guantes de Precisión/i);
  assert.match(introText, /grupos iguales/i);
  assert.equal(INITIAL_LEVEL4_DIALOGUES[1].speaker, 'max');

  const victoryText = VICTORY_LEVEL4_DIALOGUES.map((d) => d.text).join(' ');
  assert.match(victoryText, /Gran Refugio/i);
  assert.match(victoryText, /Sierra Mágica de los Cortes Iguales/i);
  assert.match(victoryText, /Guardián de la Cosecha/i);
});

test('Meadow food pickups match exact station totals (15 carrots, 24 apples, 24 berries, 24 seeds) and never overlap obstacles', () => {
  const foods = createMeadowFoods();
  assert.equal(foods.length, MEADOW_FOODS_INITIAL.length);

  const allCollected = foods.map((f) => ({ ...f, collected: true }));
  const summary = computeMeadowFoodSummary(allCollected);
  assert.equal(summary.carrots, 15);
  assert.equal(summary.apples, 24);
  assert.equal(summary.berries, 24);
  assert.equal(summary.seeds, 24);
  assert.equal(summary.totalCollected, 87);

  for (const f of foods) {
    for (const ob of MEADOW_SOLID_OBSTACLES) {
      const dist = Math.hypot(f.x - ob.x, f.z - ob.z);
      assert.ok(dist > ob.radius + 0.55, `Food ${f.id} overlaps obstacle ${ob.id} (dist=${dist})`);
    }
    for (const box of MEADOW_SOLID_BOXES) {
      const inside =
        f.x >= box.minX - 0.2 && f.x <= box.maxX + 0.2 && f.z >= box.minZ - 0.2 && f.z <= box.maxZ + 0.2;
      assert.equal(inside, false, `Food ${f.id} overlaps solid box ${box.id}`);
    }
  }

  for (const st of MEADOW_STATIONS) {
    for (const ob of MEADOW_SOLID_OBSTACLES) {
      const dist = Math.hypot(st.x - ob.x, st.z - ob.z);
      assert.ok(dist > ob.radius + 0.9, `Station ${st.id} too close to ${ob.id}`);
    }
  }

  // Precision Gloves detection range (including vertical platform separation)
  const nearby = findMeadowPrecisionGloveTargets(foods, -9.5, 12.2, 4.0);
  assert.ok(nearby.length >= 2);
  const summitHitsFromGround = findMeadowPrecisionGloveTargets(foods, 13.8, -13.2, 4.4, 0);
  assert.equal(
    summitHitsFromGround.some((h) => h.food.id === 'sed-7'),
    false,
    'Ground player cannot grab Zone 4 summit seeds without climbing',
  );
  const summitHitsAtTop = findMeadowPrecisionGloveTargets(foods, 13.8, -13.2, 4.4, 2.85);
  assert.ok(summitHitsAtTop.some((h) => h.food.id === 'sed-7'));
});

test('Anti-ghosting collisions, stream water detection, bridges, and multi-tier ramps work properly', () => {
  // Garden fence blocks Max from ghosting through
  const fence = MEADOW_SOLID_BOXES[0];
  const fcx = (fence.minX + fence.maxX) / 2;
  const fcz = (fence.minZ + fence.maxZ) / 2;
  const pushedFence = resolveMeadowCollisions(fcx, fcz, 0.42, false, 0);
  assert.ok(
    pushedFence.x <= fence.minX - 0.41 || pushedFence.x >= fence.maxX + 0.41,
    'Max must be pushed outside garden fence',
  );

  // Tree trunk cylinder blocks Max
  const tree = MEADOW_SOLID_OBSTACLES[3];
  const pushedTree = resolveMeadowCollisions(tree.x, tree.z, 0.42, false, 0);
  assert.ok(Math.hypot(pushedTree.x - tree.x, pushedTree.z - tree.z) >= tree.radius + 0.41);

  // Closed Flower Archway prevents walking north past z = -17.5; open archway allows exit
  const blockedArch = resolveMeadowCollisions(0, -17.3, 0.42, false, 0);
  assert.ok(blockedArch.z >= L4_FLOWER_ARCH_POS.z + 0.84);
  const openArch = resolveMeadowCollisions(0, -17.3, 0.42, true, 0);
  assert.ok(openArch.z < L4_FLOWER_ARCH_POS.z + 0.5);

  // Station tables, bridge railings, bushes, and animals are solid at their floor level and jumpable above topY
  const table1 = MEADOW_SOLID_BOXES.find((b) => b.id === 'mbx-station-table-1')!;
  const pushedTable = resolveMeadowCollisions(-11.0, 6.2, 0.42, false, 0.65);
  assert.ok(
    pushedTable.z <= table1.minZ - 0.41 || pushedTable.z >= table1.maxZ + 0.41,
    'Max must not ghost through station table 1',
  );
  const clearedTable = resolveMeadowCollisions(-11.0, 6.2, 0.42, false, table1.topY);
  assert.equal(clearedTable.x, -11.0);
  assert.equal(clearedTable.z, 6.2);

  const railCL = MEADOW_SOLID_BOXES.find((b) => b.id === 'mbx-bridge-rail-cl')!;
  const pushedRail = resolveMeadowCollisions(-1.88, -1.2, 0.42, false, 0.26);
  assert.ok(
    pushedRail.x <= railCL.minX - 0.41 || pushedRail.x >= railCL.maxX + 0.41,
    'Max must not ghost through bridge railings',
  );

  const bush1 = MEADOW_SOLID_OBSTACLES.find((o) => o.id === 'mob-bush-1')!;
  const pushedBush = resolveMeadowCollisions(bush1.x, bush1.z, 0.42, false, 0.85);
  assert.ok(Math.hypot(pushedBush.x - bush1.x, pushedBush.z - bush1.z) >= bush1.radius + 0.41);

  const rabbit1 = MEADOW_SOLID_OBSTACLES.find((o) => o.id === 'mob-rabbit-1')!;
  const pushedRabbit = resolveMeadowCollisions(rabbit1.x, rabbit1.z, 0.42, false, 0.65);
  assert.ok(Math.hypot(pushedRabbit.x - rabbit1.x, pushedRabbit.z - rabbit1.z) >= rabbit1.radius + 0.41);

  // Bridge over central stream supports Max safely above water
  const onCenterBridge = getMeadowFloorY(0, -1.2, 0.5);
  assert.equal(onCenterBridge.inStreamWater, false);
  assert.ok(Math.abs(onCenterBridge.floorY - 0.26) < 0.01);

  // Walking in open stream away from bridges/stones detects water
  const inWater = getMeadowFloorY(4.2, -0.5, 0);
  assert.equal(inWater.inStreamWater, true);

  // Ramp slope interpolation (Zone 4 Summit Ramp: yStart=2.05 at z=-10.8 -> yEnd=2.85 at z=-12.4)
  const summitRamp = MEADOW_RAMPS.find((r) => r.id === 'mr-z4-summit')!;
  const midZ = (summitRamp.axisStart + summitRamp.axisEnd) / 2;
  const midX = (summitRamp.minX + summitRamp.maxX) / 2;
  const onRamp = getMeadowFloorY(midX, midZ, 2.5);
  assert.equal(onRamp.onRamp, true);
  assert.ok(Math.abs(onRamp.floorY - 2.45) < 0.05);

  // Summit platform supports Station 4 / top seeds
  const summitPlat = MEADOW_PLATFORMS.find((p) => p.id === 'm-z4-summit')!;
  const onSummit = getMeadowFloorY(13.2, -13.2, 2.9);
  assert.ok(Math.abs(onSummit.floorY - summitPlat.topY) < 0.01);
});

test('All 4 stations enforce non-spoiler equal groups, Lula voice prompts, empty-supply notice, and unlock Magic Basket', () => {
  // Before collecting food, opening a station instructs collecting first
  let uncollected = openMeadowStation(createMeadowState(), 1);
  assert.equal(uncollected.feedbackSpeaker, 'lula');
  assert.match(uncollected.feedbackText, /cuando recolectes/i);

  // Trying to place when supply is empty emits empty_supply from Lula
  uncollected = addFoodToStationBin(uncollected, 1, 0, 1);
  assert.equal(uncollected.lastEvent, 'empty_supply');
  assert.equal(uncollected.feedbackSpeaker, 'lula');

  const allFoods = createMeadowFoods().map((f) => ({ ...f, collected: true }));
  let state = syncMeadowCollection(createMeadowState(), allFoods);

  // Station 1: 5 rabbits x 3 carrots = 15; test unequal attempt first WITHOUT leaking "3" or "platos marcados"
  state = openMeadowStation(state, 1);
  assert.equal(state.feedbackSpeaker, 'lula');
  assert.match(state.feedbackText, /Acomódalas en cada plato/i);

  state = addFoodToStationBin(state, 1, 0, 5);
  state = addFoodToStationBin(state, 1, 1, 2);
  state = addFoodToStationBin(state, 1, 2, 3);
  state = addFoodToStationBin(state, 1, 3, 2);
  state = addFoodToStationBin(state, 1, 4, 3);

  // Attempt 1 -> Hint 1 (non-spoiler)
  state = verifyMeadowStationGroups(state, 1);
  assert.equal(state.stations[1].completed, false);
  assert.equal(state.stations[1].hintStep, 1);
  assert.equal(state.feedbackSpeaker, 'lula');
  assert.doesNotMatch(state.feedbackText, /platos marcados|siluetas|en cada plato pon 3/i);

  // Attempt 2 -> Hint 2 highlights unequal extreme containers without spoiling targetPerGroup
  state = verifyMeadowStationGroups(state, 1);
  assert.equal(state.stations[1].hintStep, 2);
  assert.deepEqual(state.stations[1].unequalIndices, [0, 1, 3]);
  assert.doesNotMatch(state.feedbackText, /platos marcados|siluetas/i);

  // Attempt 3 -> Hint 3 stays non-spoiler
  state = verifyMeadowStationGroups(state, 1);
  assert.equal(state.stations[1].hintStep, 3);
  assert.doesNotMatch(state.feedbackText, /platos marcados|siluetas|3 zanahorias en cada/i);

  // Rebalance via moveFoodBetweenStationBins & remove/add -> 3,3,3,3,3
  state = moveFoodBetweenStationBins(state, 1, 0, 1);
  state = moveFoodBetweenStationBins(state, 1, 0, 3);
  assert.deepEqual(state.stations[1].bins, [3, 3, 3, 3, 3]);

  // Also test removeFoodFromStationBin + re-add
  state = removeFoodFromStationBin(state, 1, 4, 1);
  state = addFoodToStationBin(state, 1, 4, 1);
  state = verifyMeadowStationGroups(state, 1);
  assert.equal(state.stations[1].completed, true);
  assert.equal(state.stations[1].showMultiplication, true);
  assert.match(state.feedbackText, /Vamos a seguir explorando/i);
  assert.equal(state.allCompleted, false);

  // Complete Stations 2 (4x6=24), 3 (3x8=24), 4 (6x4=24)
  for (const spot of MEADOW_STATIONS.slice(1)) {
    state = openMeadowStation(state, spot.id);
    for (let i = 0; i < spot.groupCount; i++) {
      state = addFoodToStationBin(state, spot.id, i, spot.targetPerGroup);
    }
    state = verifyMeadowStationGroups(state, spot.id);
    assert.equal(state.stations[spot.id].completed, true);
  }

  assert.equal(state.allCompleted, true);
  assert.equal(state.basketUnlocked, true);
  assert.equal(state.lastEvent, 'all_done');

  // Manual hint on an incomplete station stays non-spoiler and speaks as Lula
  let fresh = syncMeadowCollection(createMeadowState(), allFoods);
  fresh = triggerManualMeadowHint(fresh, 2);
  assert.equal(fresh.stations[2].hintStep, 1);
  assert.equal(fresh.feedbackSpeaker, 'lula');
  assert.doesNotMatch(fresh.feedbackText, /6 manzanas|siluetas|marcados/i);
});

test('Magic Basket initializes empty and checks equal equilibrium across 2..6 compartments', () => {
  const initialState = createMeadowState();
  assert.deepEqual(initialState.basket.counts, [0, 0, 0, 0]);
  assert.equal(initialState.basket.totalItems, 0);
  assert.equal(initialState.basket.isBalanced, false);

  const equal4 = computeMagicBasketState(4, [3, 3, 3, 3]);
  assert.equal(equal4.isBalanced, true);
  assert.equal(equal4.totalItems, 12);
  assert.equal(equal4.perCompartment, 3);

  let state = updateMagicBasketCompartments(initialState, 3);
  assert.equal(state.basket.compartments, 3);
  assert.deepEqual(state.basket.counts, [0, 0, 0]);

  state = adjustMagicBasketBin(state, 0, 4);
  state = adjustMagicBasketBin(state, 1, 2);
  state = adjustMagicBasketBin(state, 2, 2); // [4, 2, 2] -> unbalanced
  assert.equal(state.basket.isBalanced, false);
  assert.equal(state.basket.perCompartment, null);

  state = adjustMagicBasketBin(state, 1, 2);
  state = adjustMagicBasketBin(state, 2, 2); // [4, 4, 4] -> balanced
  assert.equal(state.basket.isBalanced, true);
  assert.equal(state.basket.perCompartment, 4);
});

test('Lula companion target follows Max across platforms and builds accurate stream & family objectives', () => {
  const target = computeLulaCompanionTarget({
    playerX: 12.8,
    playerY: 2.05,
    playerZ: -11.0,
    playerYaw: L4_SPAWN_POS.yaw,
    allCompleted: false,
    archOpen: false,
  });
  assert.ok(Math.hypot(target.x - 12.8, target.z - (-11.0)) <= 2.2);

  const foods = createMeadowFoods();
  const state = createMeadowState();
  const obj = getActiveMeadowObjective(state, foods);
  assert.ok(obj.label.length > 0);

  const evt = evaluateLulaContextEvent({
    playerX: -11.0,
    playerY: 0.65,
    playerZ: 6.2,
    idleSeconds: 0,
    state,
    foods,
  });
  assert.equal(evt?.type, 'near_station');
  assert.match(evt?.text ?? '', /cuando Max recolecte/i);

  const bridgeEvt = evaluateLulaContextEvent({
    playerX: 4.5,
    playerY: 0,
    playerZ: -1.0,
    idleSeconds: 0,
    state,
    foods,
  });
  assert.equal(bridgeEvt?.type, 'near_bridge');
  assert.match(bridgeEvt?.text ?? '', /arroyo de agua/i);
  assert.match(bridgeEvt?.text ?? '', /puentes de madera/i);

  // Idle exploration must NOT emit constant "te acompaño hacia..." prompts
  const idleEvt = evaluateLulaContextEvent({
    playerX: 0,
    playerY: 0,
    playerZ: 12.2,
    idleSeconds: 25,
    state,
    foods,
  });
  assert.equal(idleEvt, null);

  const chat = buildLulaChatDialogue(state, foods);
  assert.equal(chat[0].speaker, 'lula');
});

test('progressStore records Level 4 completion with 4th fragment, Maestro badge, Sierra Mágica tool, and Gran Refugio unlock', () => {
  let prog = createInitialProgress();
  assert.equal(prog.refugioUnlocked, false);

  prog = recordLevelCompletion(prog, 1, 60, 4);
  prog = recordLevelCompletion(prog, 2, 75, 5);
  prog = recordLevelCompletion(prog, 3, 85, 6);
  const afterL4 = recordLevelCompletion(prog, 4, 92, 7);
  assert.ok(afterL4.completedLevels.includes(4));
  assert.ok(afterL4.badges.includes('maestro_grupos'));
  assert.ok(afterL4.tools.includes('sierra_magica'));
  assert.equal(afterL4.unlockedFragments, 4);
  assert.equal(afterL4.refugioUnlocked, true);
  assert.equal(afterL4.stats[4]?.elapsedSeconds, 92);

  const sanitized = sanitizeProgress({
    completedLevels: [1, 2, 3, 4],
    badges: ['guardian', 'constructor', 'detective', 'maestro_grupos'],
    tools: ['cuerda_magica', 'linterna_cristal', 'guantes_precision', 'cesta_reparto'],
    unlockedFragments: 4,
    meadowUnlocked: true,
    refugioUnlocked: true,
  });
  assert.equal(sanitized.unlockedFragments, 4);
  assert.equal(sanitized.refugioUnlocked, true);
  assert.ok(sanitized.tools.includes('sierra_magica'));
});

test('Level 4 farewell video waits until Lula finishes speaking and all static WAV + MP4 assets exist on disk', () => {
  assert.equal(VICTORY_LEVEL4_DIALOGUES[0].speaker, 'lula');
  assert.equal(VICTORY_LEVEL4_DIALOGUES[0].audioUrl, L4_AUDIO.victoryLula);
  assert.equal(INITIAL_LEVEL4_DIALOGUES[0].audioUrl, L4_AUDIO.introLula1);
  assert.equal(INITIAL_LEVEL4_DIALOGUES[2].audioUrl, L4_AUDIO.introLula3);

  assert.ok(LEVEL4_FAREWELL_POST_VOICE_DELAY_MS >= 500);
  assert.ok(getLevel4FarewellFallbackDelayMs(false) > 22_500);
  assert.ok(getLevel4FarewellFallbackDelayMs(true) < getLevel4FarewellFallbackDelayMs(false));

  // Wait while Lula is still speaking when unmuted and not yet ended
  assert.equal(
    shouldWaitForLevel4VictoryVoice({ muted: false, voiceEnded: false, isVoiceSpeaking: true }),
    true,
  );
  // Launch once Lula ends or when muted
  assert.equal(
    shouldWaitForLevel4VictoryVoice({ muted: false, voiceEnded: true, isVoiceSpeaking: true }),
    false,
  );
  assert.equal(
    shouldWaitForLevel4VictoryVoice({ muted: true, voiceEnded: false, isVoiceSpeaking: true }),
    false,
  );
  assert.equal(
    shouldWaitForLevel4VictoryVoice({ muted: false, voiceEnded: false, isVoiceSpeaking: false }),
    false,
  );

  assert.equal(getMeadowReadyAudioUrl(1), L4_AUDIO.ready1);
  assert.equal(getMeadowReadyAudioUrl(4), L4_AUDIO.ready4);
  assert.equal(getMeadowStationDoneAudioUrl(1), L4_AUDIO.station1Done);
  assert.equal(getMeadowStationDoneAudioUrl(4), L4_AUDIO.station4Done);

  for (const audioPath of Object.values(L4_AUDIO)) {
    const diskPath = path.resolve(process.cwd(), 'public', audioPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing audio asset ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 10_000, `Audio asset too small: ${diskPath}`);
  }

  const farewellVideoDiskPath = path.resolve(
    process.cwd(),
    'public/assets/aistudio/WhatsApp_Video_2026-12-03_at_1.01.12_PM__1__c4eed4ab.mp4',
  );
  assert.ok(fs.existsSync(farewellVideoDiskPath), 'Missing Level 4 farewell MP4 asset');
  assert.ok(fs.statSync(farewellVideoDiskPath).size > 100_000, 'Level 4 farewell MP4 is empty');
});

