import { LEVEL2_COLLECT_TARGET, RIVER_PLATFORMS } from '../game/level2Rules';
import {
  CAVE_LABYRINTH_WALLS,
  CAVE_PLATFORMS,
  CAVE_RAMPS,
  CAVE_STALACTITES,
  CAVE_STATIONS,
  L3_BRONZE_DOOR_POS,
  L3_COLLECT_TOTAL_GOAL,
} from '../game/level3Rules';
import {
  L4_FLOWER_ARCH_POS,
  MEADOW_PLATFORMS,
  MEADOW_STATIONS,
} from '../game/level4Rules';
import {
  L5_MECHANISM_POS,
  L5_OAK_RADIUS,
  L5_PANTRY_POS,
  OAK_ELEVATORS,
  OAK_STATIONS,
} from '../game/level5Rules';
import { STATIC_PLATFORMS, TARGET_TOTAL } from '../game/mathRules';
import type { HudSnapshot } from '../game/types';

interface MinimapHudProps {
  hud: HudSnapshot;
  machineUnlocked: boolean;
  onOpenFullMap?: () => void;
}

const WORLD_MIN_X = -14.5;
const WORLD_MAX_X = 14.5;
const WORLD_MIN_Z = -17.5;
const WORLD_MAX_Z = 14.8;

const L3_MIN_X = -16.2;
const L3_MAX_X = 16.2;
const L3_MIN_Z = -22.5;
const L3_MAX_Z = 14.5;

const L4_MIN_X = -18.0;
const L4_MAX_X = 18.0;
const L4_MIN_Z = -19.0;
const L4_MAX_Z = 16.5;

function toMapX(x: number): number {
  return ((x - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X)) * 100;
}

function toMapY(z: number): number {
  return ((z - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z)) * 116;
}

function toCaveX(x: number): number {
  return ((x - L3_MIN_X) / (L3_MAX_X - L3_MIN_X)) * 100;
}

function toCaveY(z: number): number {
  return ((z - L3_MIN_Z) / (L3_MAX_Z - L3_MIN_Z)) * 116;
}

function toMeadowX(x: number): number {
  return ((x - L4_MIN_X) / (L4_MAX_X - L4_MIN_X)) * 100;
}

function toMeadowY(z: number): number {
  return ((z - L4_MIN_Z) / (L4_MAX_Z - L4_MIN_Z)) * 116;
}

function directionLabel(dx: number, dz: number): string {
  const angle = (Math.atan2(dx, -dz) * 180) / Math.PI;
  if (angle >= -35 && angle <= 35) return 'hacia el norte';
  if (angle > 35 && angle < 145) return 'hacia el este';
  if (angle < -35 && angle > -145) return 'hacia el oeste';
  return 'hacia el sur';
}

function toOakX(x: number): number {
  return 50 + (x / (L5_OAK_RADIUS + 1.5)) * 42;
}

function toOakY(z: number): number {
  return 58 + (z / (L5_OAK_RADIUS + 1.5)) * 42;
}

export function MinimapHud({ hud, machineUnlocked, onOpenFullMap }: MinimapHudProps) {
  const isLevel2 = hud.level === 2;
  const isLevel3 = hud.level === 3;
  const isLevel4 = hud.level === 4;
  const isLevel5 = hud.level === 5;
  let guidanceText = isLevel5
    ? `Planta ${hud.oakFloor ?? 1}/4`
    : isLevel4
      ? 'Explora las 4 familias'
      : isLevel3
        ? 'Ve al norte: Puerta'
        : isLevel2
          ? 'Ve al norte: Tótem'
          : 'Ve al norte: Portón';
  let targetPin: { x: number; z: number } | null = null;

  if (isLevel5) {
    const done = hud.oakRoundsDone ?? [false, false, false, false];
    const r4Phase = hud.oakRoundPhases?.[3];
    if (machineUnlocked || hud.oakAllCompleted) {
      targetPin = { x: L5_MECHANISM_POS.x, z: L5_MECHANISM_POS.z };
      const dist = Math.round(Math.hypot(hud.playerX - L5_MECHANISM_POS.x, hud.playerZ - L5_MECHANISM_POS.z));
      guidanceText =
        (hud.oakFloor ?? 1) === 1
          ? `Puerta Árbol Milenario (${dist}m)`
          : 'Baja a Planta 1 · Puerta Roble';
    } else if (hud.oakCarryingKind === 'remainder' || r4Phase === 'remainder_pantry') {
      targetPin = { x: L5_PANTRY_POS.x, z: L5_PANTRY_POS.z };
      const dist = Math.round(Math.hypot(hud.playerX - L5_PANTRY_POS.x, hud.playerZ - L5_PANTRY_POS.z));
      guidanceText = `Despensa Comunitaria (${dist}m)`;
    } else if (hud.oakCarryingKind === 'refuge' && (hud.oakCarryingCount ?? 0) > 0) {
      const st = OAK_STATIONS.find((s) => s.id === (hud.oakActiveRound ?? 1)) ?? OAK_STATIONS[0];
      targetPin = { x: st.refugeCenterX, z: st.refugeCenterZ };
      const dist = Math.round(Math.hypot(st.refugeCenterX - hud.playerX, st.refugeCenterZ - hud.playerZ));
      guidanceText = `Refugios ${st.animalPlural} (${dist}m)`;
    } else {
      const nextSt = OAK_STATIONS.find((_, idx) => !done[idx]) ?? OAK_STATIONS[0];
      targetPin = { x: nextSt.workbenchX, z: nextSt.workbenchZ };
      const dist = Math.round(Math.hypot(nextSt.workbenchX - hud.playerX, nextSt.workbenchZ - hud.playerZ));
      guidanceText =
        (hud.oakFloor ?? 1) === nextSt.floor
          ? `Mesa ${nextSt.animalPlural} (${dist}m)`
          : `Sube a Planta ${nextSt.floor} (Montacargas)`;
    }
  } else if (isLevel4) {
    if (machineUnlocked || hud.meadowAllCompleted) {
      targetPin = { x: L4_FLOWER_ARCH_POS.x, z: L4_FLOWER_ARCH_POS.z };
      const dist = Math.round(Math.hypot(hud.playerX - L4_FLOWER_ARCH_POS.x, hud.playerZ - L4_FLOWER_ARCH_POS.z));
      guidanceText = `Arco de Flores (${dist}m)`;
    } else if (hud.remainingSeeds.length > 0) {
      let best = hud.remainingSeeds[0];
      let bestDist = Infinity;
      for (const item of hud.remainingSeeds) {
        const d = Math.hypot(item.x - hud.playerX, item.z - hud.playerZ);
        if (d < bestDist) {
          bestDist = d;
          best = item;
        }
      }
      if (best) {
        targetPin = { x: best.x, z: best.z };
        const dir = directionLabel(best.x - hud.playerX, best.z - hud.playerZ);
        guidanceText = `${best.zoneLabel} (${Math.round(bestDist)}m ${dir})`;
      }
    } else {
      const done = hud.meadowStationsDone ?? [false, false, false, false];
      const nextSt = MEADOW_STATIONS.find((_, idx) => !done[idx]) ?? MEADOW_STATIONS[0];
      targetPin = { x: nextSt.x, z: nextSt.z };
      const dist = Math.round(Math.hypot(nextSt.x - hud.playerX, nextSt.z - hud.playerZ));
      guidanceText = `${nextSt.familyName} (${dist}m)`;
    }
  } else if (isLevel3) {
    if (machineUnlocked) {
      targetPin = { x: L3_BRONZE_DOOR_POS.x, z: L3_BRONZE_DOOR_POS.z };
      const dist = Math.round(Math.hypot(hud.playerX - L3_BRONZE_DOOR_POS.x, hud.playerZ - L3_BRONZE_DOOR_POS.z));
      guidanceText = `Puerta de Bronce (${dist}m)`;
    } else if (hud.caveReadyToSolve || hud.remainingSeeds.length === 0) {
      const sc = CAVE_STATIONS[0];
      targetPin = { x: sc.x, z: sc.z };
      const dist = Math.round(Math.hypot(sc.x - hud.playerX, sc.z - hud.playerZ));
      const dir = directionLabel(sc.x - hud.playerX, sc.z - hud.playerZ);
      guidanceText = `Máquina Central (${dist}m ${dir})`;
    } else {
      let best = hud.remainingSeeds[0];
      let bestDist = Infinity;
      for (const item of hud.remainingSeeds) {
        const d = Math.hypot(item.x - hud.playerX, item.z - hud.playerZ);
        if (d < bestDist) {
          bestDist = d;
          best = item;
        }
      }
      if (best) {
        targetPin = { x: best.x, z: best.z };
        const dir = directionLabel(best.x - hud.playerX, best.z - hud.playerZ);
        guidanceText = `${best.zoneLabel} (${Math.round(bestDist)}m ${dir})`;
      }
    }
  } else if (isLevel2) {
    if (machineUnlocked) {
      targetPin = { x: 0, z: -15.3 };
      const dist = Math.round(Math.hypot(hud.playerX, hud.playerZ + 15.3));
      guidanceText = `Tótem al norte (${dist}m)`;
    } else if (hud.collectedTotal >= LEVEL2_COLLECT_TARGET || hud.remainingSeeds.length === 0) {
      targetPin = { x: 0, z: 4.7 };
      const dist = Math.round(Math.hypot(hud.playerX, hud.playerZ - 4.7));
      guidanceText = `Ve a la Báscula (${dist}m)`;
    } else {
      let best = hud.remainingSeeds[0];
      let bestDist = Infinity;
      for (const item of hud.remainingSeeds) {
        const d = Math.hypot(item.x - hud.playerX, item.z - hud.playerZ);
        if (d < bestDist) {
          bestDist = d;
          best = item;
        }
      }
      if (best) {
        targetPin = { x: best.x, z: best.z };
        const dir = directionLabel(best.x - hud.playerX, best.z - hud.playerZ);
        guidanceText = `${best.zoneLabel} (${Math.round(bestDist)}m ${dir})`;
      }
    }
  } else {
    const sniffedSeeds = hud.remainingSeeds.filter((s) => s.sniffed);
    const hiddenSeeds = hud.remainingSeeds.filter((s) => !s.sniffed);

    if (machineUnlocked) {
      targetPin = { x: 0, z: -16.8 };
      const dist = Math.round(Math.hypot(hud.playerX, hud.playerZ + 16.8));
      guidanceText = `Portón al norte (${dist}m)`;
    } else if (hud.collectedTotal >= TARGET_TOTAL || hud.remainingSeeds.length === 0) {
      targetPin = { x: 0, z: 0 };
      const dist = Math.round(Math.hypot(hud.playerX, hud.playerZ));
      guidanceText = `Ve a la Máquina (${dist}m)`;
    } else if (sniffedSeeds.length > 0) {
      let best = sniffedSeeds[0];
      let bestDist = Infinity;
      for (const seed of sniffedSeeds) {
        const d = Math.hypot(seed.x - hud.playerX, seed.z - hud.playerZ);
        if (d < bestDist) {
          bestDist = d;
          best = seed;
        }
      }
      if (best) {
        targetPin = { x: best.x, z: best.z };
        const dir = directionLabel(best.x - hud.playerX, best.z - hud.playerZ);
        guidanceText = `${best.zoneLabel} (${Math.round(bestDist)}m ${dir})`;
      }
    } else if (hiddenSeeds.length > 0) {
      let best = hiddenSeeds[0];
      let bestDist = Infinity;
      for (const seed of hiddenSeeds) {
        const d = Math.hypot(seed.x - hud.playerX, seed.z - hud.playerZ);
        if (d < bestDist) {
          bestDist = d;
          best = seed;
        }
      }
      if (best) {
        const dir = directionLabel(best.x - hud.playerX, best.z - hud.playerZ);
        guidanceText = `Olfatea [F] (${dir})`;
      }
    }
  }

  const px = isLevel5
    ? toOakX(hud.playerX)
    : isLevel4
      ? toMeadowX(hud.playerX)
      : isLevel3
        ? toCaveX(hud.playerX)
        : toMapX(hud.playerX);
  const py = isLevel5
    ? toOakY(hud.playerZ)
    : isLevel4
      ? toMeadowY(hud.playerZ)
      : isLevel3
        ? toCaveY(hud.playerZ)
        : toMapY(hud.playerZ);
  // yaw = Math.PI faces -Z (up on minimap)
  const arrowDeg = ((-hud.playerYaw + Math.PI) * 180) / Math.PI;
  const caveTrail = hud.caveExploredPath ?? [];
  const caveTrailPts = caveTrail
    .map((pt) => `${toCaveX(pt.x).toFixed(1)},${toCaveY(pt.z).toFixed(1)}`)
    .join(' ');
  const meadowDone = hud.meadowStationsDone ?? [false, false, false, false];
  const oakDone = hud.oakRoundsDone ?? [false, false, false, false];
  const oakElevs = hud.oakElevatorsUnlocked ?? [false, false, false];

  return (
    <aside
      aria-label={
        isLevel5
          ? 'Mapa del Gran Refugio'
          : isLevel4
            ? 'Mapa de la pradera'
            : isLevel3
              ? 'Mapa de la cueva'
              : isLevel2
                ? 'Mapa del río'
                : 'Mapa del vivero'
      }
      data-testid="minimap-hud"
      className="bg-[#18150f]/88 border border-[#d4a359]/45 rounded-2xl p-1.5 sm:p-2.5 shadow-xl pointer-events-auto w-[118px] sm:w-[148px] md:w-[158px]"
    >
      <div className="flex items-center justify-between text-[10px] sm:text-xs font-semibold text-[#fde047] mb-1 px-0.5">
        <span>
          {isLevel5 ? `Planta ${hud.oakFloor ?? 1}/4` : isLevel4 ? 'Pradera' : isLevel3 ? 'Mapa Cueva' : 'Mapa'}
        </span>
        <span className="text-[#cfc3aa] tabular-nums">
          {isLevel5
            ? `${oakDone.filter(Boolean).length}/4`
            : isLevel4
              ? `${hud.collectedTotal}/87`
              : isLevel3
                ? machineUnlocked
                  ? `${hud.recoveredLights ?? 248}/248`
                  : `${hud.collectedTotal}/${L3_COLLECT_TOTAL_GOAL}`
                : `${hud.remainingSeeds.length} rest.`}
        </span>
      </div>

      {isLevel5 ? (
        <button
          type="button"
          onClick={onOpenFullMap}
          aria-label="Abrir plano vertical del Gran Refugio"
          className="block w-full cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-[#fde047]"
        >
          <svg
            viewBox="0 0 100 116"
            className="w-full h-auto rounded-xl bg-[#21160d] border border-[#fbbf24]/50"
          >
            <circle cx="50" cy="58" r="44" fill="#322112" stroke="#92400e" strokeWidth="2.5" />
            <circle cx="50" cy="58" r="18" fill="none" stroke="#d4a359" strokeOpacity="0.4" strokeWidth="1" />
            <circle cx="50" cy={toOakY(-0.4)} r="7.5" fill="#5c371d" stroke="#38bdf8" strokeWidth="1.2" />

            {/* Central Oak Mechanism */}
            <circle
              cx={toOakX(L5_MECHANISM_POS.x)}
              cy={toOakY(L5_MECHANISM_POS.z)}
              r="3.2"
              fill={hud.oakAllCompleted ? '#34d399' : '#f59e0b'}
              stroke="#ffffff"
              strokeWidth="0.8"
            />

            {/* 3 Montacargas shafts */}
            {OAK_ELEVATORS.map((ev, idx) => (
              <rect
                key={ev.id}
                x={toOakX((ev.minX + ev.maxX) * 0.5) - 3.2}
                y={toOakY((ev.minZ + ev.maxZ) * 0.5) - 3.2}
                width="6.4"
                height="6.4"
                rx="1.2"
                fill={oakElevs[idx] ? '#10b981' : '#78350f'}
                stroke="#fde047"
                strokeWidth="0.8"
              />
            ))}

            {/* 4 Family Refuge Stations */}
            {OAK_STATIONS.map((st, idx) => {
              const isFloorMatch = (hud.oakFloor ?? 1) === st.floor;
              return (
                <circle
                  key={st.id}
                  cx={toOakX(st.x)}
                  cy={toOakY(st.z)}
                  r={isFloorMatch ? '4.2' : '2.8'}
                  fill={oakDone[idx] ? '#34d399' : '#fbbf24'}
                  fillOpacity={isFloorMatch ? 1 : 0.45}
                  stroke="#ffffff"
                  strokeWidth={isFloorMatch ? '1' : '0.5'}
                />
              );
            })}

            {/* Floor 4 Despensa Comunitaria */}
            {(hud.oakFloor ?? 1) === 4 && (
              <g>
                <circle
                  cx={toOakX(L5_PANTRY_POS.x)}
                  cy={toOakY(L5_PANTRY_POS.z)}
                  r="6.2"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="1.2"
                  strokeOpacity="0.85"
                />
                <rect
                  x={toOakX(L5_PANTRY_POS.x) - 3.6}
                  y={toOakY(L5_PANTRY_POS.z) - 3.6}
                  width="7.2"
                  height="7.2"
                  rx="1.4"
                  fill={(hud.oakPantryStoredUnits ?? 0) > 0 ? '#10b981' : '#34d399'}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
                <text
                  x={toOakX(L5_PANTRY_POS.x) + 5.2}
                  y={toOakY(L5_PANTRY_POS.z) + 3.6}
                  fill="#6ee7b7"
                  stroke="#16100a"
                  strokeWidth="2.2"
                  paintOrder="stroke"
                  fontSize="5.2"
                  fontWeight="bold"
                >
                  DESPENSA
                </text>
              </g>
            )}

            {targetPin && (
              <line
                x1={px}
                y1={py}
                x2={toOakX(targetPin.x)}
                y2={toOakY(targetPin.z)}
                stroke="#fde047"
                strokeOpacity="0.6"
                strokeWidth="1.1"
                strokeDasharray="2.5 2.5"
              />
            )}

            {/* Simba */}
            {hud.simbaX !== undefined && hud.simbaZ !== undefined && (
              <circle
                cx={toOakX(hud.simbaX)}
                cy={toOakY(hud.simbaZ)}
                r="2.6"
                fill="#f59e0b"
                stroke="#ffffff"
                strokeWidth="0.7"
              />
            )}

            {/* Max */}
            <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
              <polygon points="0,-5.5 3.6,3.5 0,1.6 -3.6,3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" />
            </g>
          </svg>
        </button>
      ) : isLevel4 ? (
        <button
          type="button"
          onClick={onOpenFullMap}
          aria-label="Abrir mapa completo de la pradera"
          className="block w-full cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-[#fde047]"
        >
          <svg
            viewBox="0 0 100 116"
            className="w-full h-auto rounded-xl bg-[#19331f] border border-[#34d399]/45"
          >
            <rect x="3" y="4" width="94" height="108" rx="6" fill="#23472a" stroke="#4ade80" strokeOpacity="0.35" strokeWidth="1" />
            {/* Central Stream */}
            <path
              d={`M 3 ${toMeadowY(-1.2)} Q 25 ${toMeadowY(-2.3)} 50 ${toMeadowY(-1.2)} T 97 ${toMeadowY(-1.2)}`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="8"
              strokeOpacity="0.78"
            />
            {/* Platforms & Bridges */}
            {MEADOW_PLATFORMS.map((p) => (
              <rect
                key={p.id}
                x={toMeadowX(p.minX)}
                y={toMeadowY(p.minZ)}
                width={Math.max(3, toMeadowX(p.maxX) - toMeadowX(p.minX))}
                height={Math.max(3, toMeadowY(p.maxZ) - toMeadowY(p.minZ))}
                rx={p.kind === 'rock' ? '2.5' : '1'}
                fill={p.kind === 'dock' ? '#b45309' : p.kind === 'rock' ? '#64748b' : '#4d7c0f'}
              />
            ))}
            {/* Flower Arch at North */}
            <rect
              x={toMeadowX(-2.5)}
              y={toMeadowY(L4_FLOWER_ARCH_POS.z - 0.5)}
              width={toMeadowX(2.5) - toMeadowX(-2.5)}
              height="4.5"
              rx="1.5"
              fill={machineUnlocked ? '#10b981' : '#ec4899'}
            />
            {/* 4 Animal Stations */}
            {MEADOW_STATIONS.map((st, idx) => (
              <circle
                key={st.id}
                cx={toMeadowX(st.x)}
                cy={toMeadowY(st.z)}
                r="3.2"
                fill={meadowDone[idx] ? '#10b981' : '#f59e0b'}
                stroke="#ffffff"
                strokeWidth="0.7"
              />
            ))}
            {/* Target guide */}
            {targetPin && (
              <line
                x1={px}
                y1={py}
                x2={toMeadowX(targetPin.x)}
                y2={toMeadowY(targetPin.z)}
                stroke="#fde047"
                strokeOpacity="0.65"
                strokeWidth="1.2"
                strokeDasharray="2.5 2.5"
              />
            )}
            {/* Food Pins */}
            {hud.remainingSeeds.map((item) => {
              const color =
                item.kind === 'carrot'
                  ? '#f97316'
                  : item.kind === 'apple'
                    ? '#ef4444'
                    : item.kind === 'berry'
                      ? '#a855f7'
                      : '#eab308';
              return (
                <circle
                  key={item.id}
                  cx={toMeadowX(item.x)}
                  cy={toMeadowY(item.z)}
                  r="1.9"
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="0.4"
                />
              );
            })}
            {/* Lula */}
            {hud.lulaX !== undefined && hud.lulaZ !== undefined && (
              <circle
                cx={toMeadowX(hud.lulaX)}
                cy={toMeadowY(hud.lulaZ)}
                r="2.2"
                fill="#fbcfe8"
                stroke="#831843"
                strokeWidth="0.6"
              />
            )}
            {/* Max */}
            <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
              <polygon points="0,-5.2 3.4,3.2 0,1.4 -3.4,3.2" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" />
            </g>
          </svg>
        </button>
      ) : isLevel3 ? (
        <button
          type="button"
          onClick={onOpenFullMap}
          aria-label="Abrir mapa completo de la cueva"
          className="block w-full cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-[#fde047]"
        >
          <svg
            viewBox="0 0 100 116"
            className="w-full h-auto rounded-xl bg-[#0e1526] border border-[#a78bfa]/40"
          >
            <rect x="3" y="4" width="94" height="108" rx="6" fill="#131e33" stroke="#3b4e6b" strokeWidth="1" />
            {/* Bronze Door at North */}
            <rect
              x={toCaveX(-2.2)}
              y={toCaveY(L3_BRONZE_DOOR_POS.z - 0.5)}
              width={toCaveX(2.2) - toCaveX(-2.2)}
              height="4.5"
              rx="1.2"
              fill={machineUnlocked ? '#fbbf24' : '#7c5329'}
            />
            {/* Interior Labyrinth Walls */}
            {CAVE_LABYRINTH_WALLS.map((w) => (
              <rect
                key={w.id}
                x={toCaveX(w.minX)}
                y={toCaveY(w.minZ)}
                width={Math.max(2, toCaveX(w.maxX) - toCaveX(w.minX))}
                height={Math.max(2, toCaveY(w.maxZ) - toCaveY(w.minZ))}
                fill="#475569"
              />
            ))}
            {/* Crystal Platforms & Ramps */}
            {CAVE_PLATFORMS.map((p) => (
              <rect
                key={p.id}
                x={toCaveX(p.minX)}
                y={toCaveY(p.minZ)}
                width={Math.max(3, toCaveX(p.maxX) - toCaveX(p.minX))}
                height={Math.max(3, toCaveY(p.maxZ) - toCaveY(p.minZ))}
                rx="1.2"
                fill="#293d5d"
              />
            ))}
            {CAVE_RAMPS.map((r) => (
              <rect
                key={r.id}
                x={toCaveX(r.minX)}
                y={toCaveY(r.minZ)}
                width={Math.max(3, toCaveX(r.maxX) - toCaveX(r.minX))}
                height={Math.max(3, toCaveY(r.maxZ) - toCaveY(r.minZ))}
                rx="1"
                fill="#155e75"
                stroke="#fbbf24"
                strokeWidth="0.4"
              />
            ))}
            {/* Stalactites */}
            {CAVE_STALACTITES.map((s) => (
              <circle
                key={s.id}
                cx={toCaveX(s.x)}
                cy={toCaveY(s.z)}
                r="1.4"
                fill={s.isHazard ? '#38bdf8' : '#475569'}
              />
            ))}
            {/* Explored Trail */}
            {caveTrail.length > 1 && (
              <polyline
                points={caveTrailPts}
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.48"
                strokeWidth="1.2"
              />
            )}
            {/* Guide line */}
            {targetPin && (
              <line
                x1={px}
                y1={py}
                x2={toCaveX(targetPin.x)}
                y2={toCaveY(targetPin.z)}
                stroke="#fde047"
                strokeOpacity="0.65"
                strokeWidth="1.2"
                strokeDasharray="2.5 2.5"
              />
            )}
            {/* Central Machine */}
            {CAVE_STATIONS.map((st) => (
              <circle
                key={st.id}
                cx={toCaveX(st.x)}
                cy={toCaveY(st.z)}
                r={3.5}
                fill={machineUnlocked ? '#10b981' : '#fbbf24'}
                stroke="#ffffff"
                strokeWidth="0.7"
              />
            ))}
            {/* Luna */}
            {hud.lunaX !== undefined && hud.lunaZ !== undefined && (
              <circle
                cx={toCaveX(hud.lunaX)}
                cy={toCaveY(hud.lunaZ)}
                r="2.2"
                fill="#a78bfa"
                stroke="#ffffff"
                strokeWidth="0.6"
              />
            )}
            {/* Collectible U / D / C Pickups */}
            {hud.remainingSeeds.map((item) => {
              const cx = toCaveX(item.x);
              const cy = toCaveY(item.z);
              if (item.kind === 'hundred') {
                return (
                  <g key={item.id}>
                    <circle cx={cx} cy={cy} r="4.2" fill="#f59e0b" fillOpacity="0.35" />
                    <circle cx={cx} cy={cy} r="2.7" fill="#f59e0b" stroke="#fffbeb" strokeWidth="0.7" />
                  </g>
                );
              }
              if (item.kind === 'ten') {
                return (
                  <rect
                    key={item.id}
                    x={cx - 1.9}
                    y={cy - 1.9}
                    width="3.8"
                    height="3.8"
                    transform={`rotate(45 ${cx} ${cy})`}
                    fill="#10b981"
                    stroke="#ecfdf5"
                    strokeWidth="0.6"
                  />
                );
              }
              return (
                <circle
                  key={item.id}
                  cx={cx}
                  cy={cy}
                  r="1.9"
                  fill="#38bdf8"
                  stroke="#e0f2fe"
                  strokeWidth="0.5"
                />
              );
            })}
            {/* Max */}
            <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
              <polygon points="0,-5.2 3.4,3.2 0,1.4 -3.4,3.2" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" />
            </g>
          </svg>
        </button>
      ) : isLevel2 ? (
        <svg
          viewBox="0 0 100 116"
          className="w-full h-auto rounded-xl bg-[#162736] border border-[#38bdf8]/35"
        >
          {/* North & South Riverbanks */}
          <rect x="4" y="5" width="92" height="25" rx="4" fill="#2c4427" stroke="#537846" strokeWidth="0.8" />
          <rect x="4" y="74" width="92" height="38" rx="4" fill="#2c4427" stroke="#537846" strokeWidth="0.8" />

          {/* Rushing River Channel */}
          <rect x="4" y="30" width="92" height="44" fill="#0d5b80" fillOpacity="0.85" />

          {/* Repaired / Broken Bridge Span */}
          <rect
            x={toMapX(-2.1)}
            y={toMapY(-9.8)}
            width={toMapX(2.1) - toMapX(-2.1)}
            height={toMapY(3.4) - toMapY(-9.8)}
            rx="1.5"
            fill={machineUnlocked ? '#d97706' : '#52525b'}
            fillOpacity={machineUnlocked ? 0.9 : 0.45}
            stroke={machineUnlocked ? '#fde047' : '#9ca3af'}
            strokeDasharray={machineUnlocked ? undefined : '2 2'}
            strokeWidth="0.8"
          />

          {/* Docks, Stepping Rocks & Mossy River Islets */}
          {RIVER_PLATFORMS.map((p) => (
            <rect
              key={p.id}
              x={toMapX(p.minX)}
              y={toMapY(p.minZ)}
              width={Math.max(4, toMapX(p.maxX) - toMapX(p.minX))}
              height={Math.max(4, toMapY(p.maxZ) - toMapY(p.minZ))}
              rx={p.kind === 'rock' ? '3' : '1.5'}
              fill={p.kind === 'dock' ? '#855832' : p.kind === 'island' ? '#3d6e35' : '#64748b'}
              stroke="#cbd5e1"
              strokeWidth="0.5"
            />
          ))}

          {/* Stone Totem at North Shore */}
          <rect
            x={toMapX(-2.0)}
            y={toMapY(-16.2)}
            width={toMapX(2.0) - toMapX(-2.0)}
            height="5.5"
            rx="1.5"
            fill={machineUnlocked ? '#38bdf8' : '#94a3b8'}
          />
          <text x="50" y="12.5" textAnchor="middle" fontSize="5" fontWeight="700" fill="#faf4e6">
            TÓTEM
          </text>

          {/* Guide line to nearest target */}
          {targetPin && (
            <line
              x1={px}
              y1={py}
              x2={toMapX(targetPin.x)}
              y2={toMapY(targetPin.z)}
              stroke="#fde047"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />
          )}

          {/* Wooden Balance Scale */}
          <rect
            x={toMapX(-2.2)}
            y={toMapY(3.9)}
            width={toMapX(2.2) - toMapX(-2.2)}
            height={toMapY(5.5) - toMapY(3.9)}
            rx="1.5"
            fill={machineUnlocked ? '#fbbf24' : '#38bdf8'}
            stroke="#ffffff"
            strokeWidth="0.7"
          />

          {/* Hunter */}
          <circle cx={toMapX(3.25)} cy={toMapY(5.25)} r="2.6" fill="#d97706" stroke="#ffffff" strokeWidth="0.7" />

          {/* Remaining 308 River Logs */}
          {hud.remainingSeeds.map((item) => {
            const lx = toMapX(item.x);
            const ly = toMapY(item.z);
            if (item.kind === 'hundred') {
              return (
                <g key={item.id}>
                  <circle cx={lx} cy={ly} r="4.8" fill="#f59e0b" fillOpacity="0.35" />
                  <circle cx={lx} cy={ly} r="3.1" fill="#f59e0b" stroke="#fffbeb" strokeWidth="0.9" />
                </g>
              );
            }
            return (
              <circle
                key={item.id}
                cx={lx}
                cy={ly}
                r="2.2"
                fill="#7dd3fc"
                stroke="#0c4a6e"
                strokeWidth="0.6"
              />
            );
          })}

          {/* Max */}
          <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
            <polygon points="0,-5.5 3.6,3.5 0,1.6 -3.6,3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" />
          </g>
        </svg>
      ) : (
        <svg
          viewBox="0 0 100 116"
          className="w-full h-auto rounded-xl bg-[#1f291a] border border-[#d4a359]/25"
        >
          {/* Greenhouse Floor Grid */}
          <rect x="4" y="6" width="92" height="106" rx="6" fill="#273422" stroke="#4c6440" strokeWidth="1" />

          {/* Stone Gate at North (-Z) */}
          <rect
            x={toMapX(-3.8)}
            y={toMapY(-17.4)}
            width={toMapX(3.8) - toMapX(-3.8)}
            height="5"
            rx="1.5"
            fill={machineUnlocked ? '#34d399' : '#9ca3af'}
          />
          <text
            x="50"
            y="13.5"
            textAnchor="middle"
            fontSize="5.2"
            fontWeight="700"
            fill="#faf4e6"
          >
            PORTÓN
          </text>

          {/* Wooden Shelves & Canopy Platforms */}
          {STATIC_PLATFORMS.map((p) => (
            <rect
              key={p.id}
              x={toMapX(p.minX)}
              y={toMapY(p.minZ)}
              width={Math.max(3, toMapX(p.maxX) - toMapX(p.minX))}
              height={Math.max(3, toMapY(p.maxZ) - toMapY(p.minZ))}
              rx="1.5"
              fill={p.kind === 'canopy' ? '#3d6e35' : '#855832'}
              fillOpacity="0.85"
              stroke="#c49456"
              strokeWidth="0.6"
            />
          ))}

          {/* Direction guide dashed line from Max to nearest sniffed objective */}
          {targetPin && (
            <line
              x1={px}
              y1={py}
              x2={toMapX(targetPin.x)}
              y2={toMapY(targetPin.z)}
              stroke="#fde047"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />
          )}

          {/* Central Sorting Machine */}
          <rect
            x={toMapX(-1.8)}
            y={toMapY(-0.9)}
            width={toMapX(1.8) - toMapX(-1.8)}
            height={toMapY(0.9) - toMapY(-0.9)}
            rx="2"
            fill={machineUnlocked ? '#fbbf24' : '#38bdf8'}
            stroke="#ffffff"
            strokeWidth="0.8"
          />

          {/* Nala */}
          <circle cx={toMapX(2.4)} cy={toMapY(1.35)} r="2.6" fill="#e899dc" stroke="#ffffff" strokeWidth="0.7" />

          {/* Collectible Seeds: bright U/D/C icons once sniffed, subtle faint scent rings before sniffing */}
          {hud.remainingSeeds.map((s) => {
            const sx = toMapX(s.x);
            const sy = toMapY(s.z);
            if (!s.sniffed) {
              return (
                <circle
                  key={s.id}
                  cx={sx}
                  cy={sy}
                  r="1.9"
                  fill="none"
                  stroke="#cbd5e1"
                  strokeOpacity="0.35"
                  strokeWidth="0.6"
                  strokeDasharray="1.2 1.2"
                />
              );
            }
            if (s.kind === 'hundred') {
              return (
                <g key={s.id}>
                  <circle cx={sx} cy={sy} r="4.8" fill="#f59e0b" fillOpacity="0.35" />
                  <circle cx={sx} cy={sy} r="3.2" fill="#f59e0b" stroke="#fffbeb" strokeWidth="0.9" />
                </g>
              );
            }
            if (s.kind === 'ten') {
              return (
                <rect
                  key={s.id}
                  x={sx - 2.3}
                  y={sy - 2.3}
                  width="4.6"
                  height="4.6"
                  transform={`rotate(45 ${sx} ${sy})`}
                  fill="#10b981"
                  stroke="#ecfdf5"
                  strokeWidth="0.8"
                />
              );
            }
            return (
              <circle
                key={s.id}
                cx={sx}
                cy={sy}
                r="2.1"
                fill="#fde047"
                stroke="#78350f"
                strokeWidth="0.6"
              />
            );
          })}

          {/* Max Player Indicator + Facing Arrow */}
          <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
            <polygon points="0,-5.5 3.6,3.5 0,1.6 -3.6,3.5" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" />
          </g>
        </svg>
      )}

      {isLevel5 ? (
        <div className="mt-1.5 flex items-center justify-center gap-2 text-[9px] text-[#cfc3aa]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#fbbf24] inline-block" />Estación
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-[#10b981] inline-block" />Elevador
          </span>
        </div>
      ) : isLevel4 ? (
        <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[9px] text-[#cfc3aa]">
          <span className="w-2 h-2 rounded-full bg-[#f97316] inline-block" title="Zanahorias" />
          <span className="w-2 h-2 rounded-full bg-[#ef4444] inline-block" title="Manzanas" />
          <span className="w-2 h-2 rounded-full bg-[#a855f7] inline-block" title="Bayas" />
          <span className="w-2 h-2 rounded-full bg-[#eab308] inline-block" title="Semillas" />
          <span className="w-2 h-2 rounded-full bg-[#fbcfe8] inline-block" title="Lula" />
        </div>
      ) : isLevel3 ? (
        <div className="mt-1.5 flex items-center justify-center gap-2 text-[9px] text-[#cfc3aa]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] inline-block" />U
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rotate-45 bg-[#10b981] inline-block" />D
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] inline-block" />C
          </span>
        </div>
      ) : isLevel2 ? (
        <div className="mt-1.5 flex items-center justify-center gap-2 text-[9px] text-[#cfc3aa]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#7dd3fc] inline-block" />1
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] inline-block" />100
          </span>
        </div>
      ) : (
        <div className="mt-1.5 flex items-center justify-center gap-2 text-[9px] text-[#cfc3aa]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#fde047] inline-block" />U
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rotate-45 bg-[#10b981] inline-block" />D
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] inline-block" />C
          </span>
        </div>
      )}

      <p className="mt-1 text-[10px] leading-tight text-center text-[#faf4e6] font-medium line-clamp-2">
        {guidanceText}
      </p>
    </aside>
  );
}
