import { Compass, Layers, MapPin, Sparkles, X } from 'lucide-react';
import {
  CAVE_CHASMS,
  CAVE_LABYRINTH_WALLS,
  CAVE_MOVING_PLATFORMS,
  CAVE_PLATFORMS,
  CAVE_RAMPS,
  CAVE_STATIONS,
  getActiveCaveObjective,
  L3_BRONZE_DOOR_POS,
  L3_COLLECT_C,
  L3_COLLECT_D,
  L3_COLLECT_TOTAL_GOAL,
  L3_COLLECT_U,
} from '../game/level3Rules';
import type { CaveSecretAlcove, ExtractionTankState, HudSnapshot } from '../game/types';
import { CaveLightsVisualLegend } from './CaveLightsVisualGuide';

interface CaveMapModalProps {
  hud: HudSnapshot;
  tank: ExtractionTankState;
  secrets: readonly CaveSecretAlcove[];
  onClose: () => void;
}

const MAP_MIN_X = -16.2;
const MAP_MAX_X = 16.2;
const MAP_MIN_Z = -22.5;
const MAP_MAX_Z = 14.5;

const VIEW_W = 460;
const VIEW_H = 420;

function toX(x: number): number {
  return ((x - MAP_MIN_X) / (MAP_MAX_X - MAP_MIN_X)) * VIEW_W;
}

function toY(z: number): number {
  return ((z - MAP_MIN_Z) / (MAP_MAX_Z - MAP_MIN_Z)) * VIEW_H;
}

export function CaveMapModal({ hud, tank, secrets, onClose }: CaveMapModalProps) {
  const activeObjective = getActiveCaveObjective(tank);
  const px = toX(hud.playerX);
  const py = toY(hud.playerZ);
  const arrowDeg = ((-hud.playerYaw + Math.PI) * 180) / Math.PI;
  const trail = hud.caveExploredPath ?? [];
  const trailPoints = trail.map((pt) => `${toX(pt.x).toFixed(1)},${toY(pt.z).toFixed(1)}`).join(' ');

  const discoveredSecrets = secrets.filter((s) => s.discovered).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#060913]/88">
      <div
        role="dialog"
        aria-label="Mapa completo de la Cueva de los Enigmas"
        data-testid="cave-map-modal"
        className="w-full max-w-4xl max-h-[92dvh] overflow-y-auto touch-scroll rounded-2xl border-2 border-[#a78bfa]/65 bg-[#0e1526] text-[#faf4e6] shadow-2xl p-3.5 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#a78bfa]/30">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1e1b4b] border border-[#a78bfa]/55 flex items-center justify-center text-[#fde047]">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#fde047]">
                Mapa de la Cueva de los Enigmas
              </h2>
              <p className="text-xs text-[#cbd5e1]">
                Meta actual: <strong className="text-[#7dd3fc]">{activeObjective.label}</strong> ·{' '}
                {tank.unlocked
                  ? `${tank.recoveredLightsTotal} / 248 luces restauradas`
                  : `${hud.collectedTotal} / ${L3_COLLECT_TOTAL_GOAL} luces reunidas`}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-cave-map-btn"
            onClick={onClose}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Volver a jugar [Tab]</span>
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Interactive SVG Cavern Map */}
          <div className="lg:col-span-8 rounded-2xl bg-[#090e1a] border border-[#3b4e6b] p-2 sm:p-3">
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="w-full h-auto rounded-xl bg-[#11192c]"
              role="img"
              aria-label="Plano de zonas, rampas, estaciones y ruta de Max en la cueva"
            >
              {/* Wing Background Sectors */}
              <rect
                x={toX(-15.5)}
                y={toY(-9.2)}
                width={toX(-4.5) - toX(-15.5)}
                height={toY(13.6) - toY(-9.2)}
                rx="10"
                fill="#132238"
                stroke="#38bdf8"
                strokeOpacity="0.28"
              />
              <rect
                x={toX(4.5)}
                y={toY(-9.2)}
                width={toX(15.5) - toX(4.5)}
                height={toY(13.6) - toY(-9.2)}
                rx="10"
                fill="#112926"
                stroke="#34d399"
                strokeOpacity="0.28"
              />
              <rect
                x={toX(-15.5)}
                y={toY(-20.8)}
                width={toX(15.5) - toX(-15.5)}
                height={toY(-9.8) - toY(-20.8)}
                rx="10"
                fill="#1d1834"
                stroke="#a78bfa"
                strokeOpacity="0.28"
              />
              <rect
                x={toX(-4.4)}
                y={toY(-9.4)}
                width={toX(4.4) - toX(-4.4)}
                height={toY(13.6) - toY(-9.4)}
                rx="8"
                fill="#182236"
                stroke="#64748b"
                strokeOpacity="0.3"
              />

              {/* Sector Titles */}
              <text x={toX(-10.2)} y={toY(-7.2)} textAnchor="middle" fontSize="11" fontWeight="700" fill="#7dd3fc">
                ALA OESTE · U (×1)
              </text>
              <text x={toX(10.0)} y={toY(13.0)} textAnchor="middle" fontSize="11" fontWeight="700" fill="#6ee7b7">
                ALA ESTE · D (×10)
              </text>
              <text x={toX(0)} y={toY(-12.6)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ddd6fe">
                NORTE · C (×100)
              </text>

              {/* Mist Chasms */}
              {CAVE_CHASMS.map((ch) => (
                <rect
                  key={ch.id}
                  x={toX(ch.minX)}
                  y={toY(ch.minZ)}
                  width={toX(ch.maxX) - toX(ch.minX)}
                  height={toY(ch.maxZ) - toY(ch.minZ)}
                  rx="4"
                  fill="#050811"
                  stroke="#38bdf8"
                  strokeOpacity="0.35"
                  strokeDasharray="4 3"
                />
              ))}

              {/* Static Platforms */}
              {CAVE_PLATFORMS.map((p) => (
                <rect
                  key={p.id}
                  x={toX(p.minX)}
                  y={toY(p.minZ)}
                  width={Math.max(8, toX(p.maxX) - toX(p.minX))}
                  height={Math.max(8, toY(p.maxZ) - toY(p.minZ))}
                  rx="4"
                  fill="#293d5d"
                  stroke="#7dd3fc"
                  strokeOpacity="0.6"
                  strokeWidth="1"
                />
              ))}

              {/* Moving Platform Zone Indicator */}
              {CAVE_MOVING_PLATFORMS.map((mp) => (
                <rect
                  key={mp.id}
                  x={toX(mp.baseX - mp.halfWidth)}
                  y={toY(mp.baseZ - mp.halfDepth)}
                  width={toX(mp.baseX + mp.halfWidth) - toX(mp.baseX - mp.halfWidth)}
                  height={toY(mp.baseZ + mp.halfDepth) - toY(mp.baseZ - mp.halfDepth)}
                  rx="5"
                  fill="#10b981"
                  fillOpacity="0.35"
                  stroke="#6ee7b7"
                  strokeDasharray="3 2"
                  strokeWidth="1.5"
                />
              ))}

              {/* Walkable Ramps with Upward Arrows */}
              {CAVE_RAMPS.map((r) => {
                const rx = toX(r.minX);
                const ry = toY(r.minZ);
                const rw = toX(r.maxX) - rx;
                const rh = toY(r.maxZ) - ry;
                return (
                  <g key={r.id}>
                    <rect
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      rx="4"
                      fill="#164e63"
                      stroke="#fbbf24"
                      strokeWidth="1.2"
                    />
                    <text
                      x={rx + rw / 2}
                      y={ry + rh / 2 + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#fde047"
                    >
                      ↗
                    </text>
                  </g>
                );
              })}

              {/* Interior Labyrinth Walls */}
              {CAVE_LABYRINTH_WALLS.map((w) => (
                <rect
                  key={w.id}
                  x={toX(w.minX)}
                  y={toY(w.minZ)}
                  width={Math.max(6, toX(w.maxX) - toX(w.minX))}
                  height={Math.max(6, toY(w.maxZ) - toY(w.minZ))}
                  rx="2"
                  fill="#475569"
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
              ))}

              {/* Explored Trail */}
              {trail.length > 1 && (
                <polyline
                  points={trailPoints}
                  fill="none"
                  stroke="#38bdf8"
                  strokeOpacity="0.55"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Guide Line to Active Objective */}
              <line
                x1={px}
                y1={py}
                x2={toX(activeObjective.x)}
                y2={toY(activeObjective.z)}
                stroke="#fde047"
                strokeOpacity="0.65"
                strokeWidth="2"
                strokeDasharray="6 5"
              />

              {/* Bronze Door */}
              <g>
                <rect
                  x={toX(-2.2)}
                  y={toY(L3_BRONZE_DOOR_POS.z - 0.6)}
                  width={toX(2.2) - toX(-2.2)}
                  height="16"
                  rx="4"
                  fill={tank.unlocked ? '#fbbf24' : '#7c5329'}
                  stroke="#fde047"
                  strokeWidth="1.5"
                />
                <text
                  x={toX(0)}
                  y={toY(L3_BRONZE_DOOR_POS.z - 0.6) + 12}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#faf4e6"
                >
                  PUERTA
                </text>
              </g>

              {/* Central Machine */}
              {CAVE_STATIONS.map((st) => {
                const done = tank.unlocked;
                const isTarget = activeObjective.stationId === st.id;
                const sx = toX(st.x);
                const sy = toY(st.z);
                return (
                  <g key={st.id}>
                    {isTarget && (
                      <circle
                        cx={sx}
                        cy={sy}
                        r="16"
                        fill="#fde047"
                        fillOpacity="0.22"
                        stroke="#fde047"
                        strokeWidth="1.8"
                      />
                    )}
                    <circle
                      cx={sx}
                      cy={sy}
                      r="11"
                      fill={done ? '#10b981' : '#d97706'}
                      stroke="#ffffff"
                      strokeWidth="1.8"
                    />
                    <text x={sx} y={sy + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill="#09111f">
                      ★
                    </text>
                  </g>
                );
              })}

              {/* Collectible U / D / C Pickups */}
              {hud.remainingSeeds.map((item) => {
                const ix = toX(item.x);
                const iy = toY(item.z);
                if (item.kind === 'hundred') {
                  return (
                    <g key={item.id}>
                      <circle cx={ix} cy={iy} r="10.5" fill="#f59e0b" fillOpacity="0.32" />
                      <circle cx={ix} cy={iy} r="6.8" fill="#f59e0b" stroke="#fffbeb" strokeWidth="1.4" />
                    </g>
                  );
                }
                if (item.kind === 'ten') {
                  return (
                    <rect
                      key={item.id}
                      x={ix - 4.8}
                      y={iy - 4.8}
                      width="9.6"
                      height="9.6"
                      transform={`rotate(45 ${ix} ${iy})`}
                      fill="#10b981"
                      stroke="#ecfdf5"
                      strokeWidth="1.2"
                    />
                  );
                }
                return (
                  <circle
                    key={item.id}
                    cx={ix}
                    cy={iy}
                    r="4.8"
                    fill="#38bdf8"
                    stroke="#e0f2fe"
                    strokeWidth="1.2"
                  />
                );
              })}

              {/* Secret Alcoves */}
              {secrets.map((sec) => (
                <g key={sec.id}>
                  <circle
                    cx={toX(sec.x)}
                    cy={toY(sec.z)}
                    r="8"
                    fill={sec.discovered ? '#f59e0b' : '#475569'}
                    stroke="#fef08a"
                    strokeWidth="1.2"
                  />
                  <text
                    x={toX(sec.x)}
                    y={toY(sec.z) + 3.5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill="#fffbeb"
                  >
                    {sec.discovered ? '★' : '?'}
                  </text>
                </g>
              ))}

              {/* Luna Indicator */}
              {hud.lunaX !== undefined && hud.lunaZ !== undefined && (
                <circle
                  cx={toX(hud.lunaX)}
                  cy={toY(hud.lunaZ)}
                  r="7"
                  fill="#a78bfa"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                />
              )}

              {/* Max Player Directional Arrow */}
              <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
                <polygon
                  points="0,-12 8,8 0,3.5 -8,8"
                  fill="#ef4444"
                  stroke="#ffffff"
                  strokeWidth="1.8"
                />
              </g>
            </svg>
          </div>

          {/* Right Legend + Stage Checklist */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl bg-[#131d33] border border-[#38bdf8]/40 p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7dd3fc]">
                <Layers className="w-4 h-4" />
                <span>Misión Unificada (523 − 275)</span>
              </div>

              <div className="space-y-2 text-xs">
                <div
                  className={`rounded-xl px-3 py-2 border ${
                    hud.collectedUnits >= L3_COLLECT_U
                      ? 'bg-[#0b2a22] border-[#34d399]/60 text-[#d1fae5]'
                      : 'bg-[#10243d] border-[#38bdf8]/55 text-[#faf4e6]'
                  }`}
                >
                  <div className="font-bold">Unidades · Ala Oeste (×1)</div>
                  <div className="text-[11px] opacity-85">
                    {hud.collectedUnits >= L3_COLLECT_U
                      ? '✓ 5/5 Unidades (5 luces)'
                      : `${hud.collectedUnits}/${L3_COLLECT_U} U recogidas`}
                  </div>
                </div>

                <div
                  className={`rounded-xl px-3 py-2 border ${
                    hud.collectedTens >= L3_COLLECT_D
                      ? 'bg-[#0b2a22] border-[#34d399]/60 text-[#d1fae5]'
                      : 'bg-[#0f2922] border-[#34d399]/50 text-[#faf4e6]'
                  }`}
                >
                  <div className="font-bold">Decenas · Ala Este (×10)</div>
                  <div className="text-[11px] opacity-85">
                    {hud.collectedTens >= L3_COLLECT_D
                      ? '✓ 7/7 Decenas (70 luces)'
                      : `${hud.collectedTens}/${L3_COLLECT_D} D recogidas (${hud.collectedTens * 10})`}
                  </div>
                </div>

                <div
                  className={`rounded-xl px-3 py-2 border ${
                    hud.collectedHundreds >= L3_COLLECT_C
                      ? 'bg-[#2a210c] border-[#fbbf24]/70 text-[#fef3c7]'
                      : 'bg-[#231d0c] border-[#fbbf24]/50 text-[#faf4e6]'
                  }`}
                >
                  <div className="font-bold">Centenas · Cámara Norte (×100)</div>
                  <div className="text-[11px] opacity-85">
                    {hud.collectedHundreds >= L3_COLLECT_C
                      ? '✓ 2/2 Centenas (200 luces)'
                      : `${hud.collectedHundreds}/${L3_COLLECT_C} C recogidas (${hud.collectedHundreds * 100})`}
                  </div>
                </div>

                <div
                  className={`rounded-xl px-3 py-2 border ${
                    tank.unlocked
                      ? 'bg-[#2a220b] border-[#fbbf24]/70 text-[#fef08a]'
                      : tank.readyToSolve
                        ? 'bg-[#162a45] border-[#fde047]/70 text-[#faf4e6]'
                        : 'bg-[#0f172a] border-[#334155] text-[#94a3b8]'
                  }`}
                >
                  <div className="font-bold">★ Máquina Central · Enigma Final</div>
                  <div className="text-[11px] opacity-85">
                    {tank.unlocked
                      ? '✓ Llave del Destello forjada'
                      : tank.readyToSolve
                        ? '¡Lista! Resuelve 523 − 275 aquí [E]'
                        : 'Reúne 275 luces y resuelve todo al final'}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#131d33] border border-[#d4a359]/40 p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-[#fde047]">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Secretos de la Cueva</span>
                </span>
                <span className="tabular-nums">
                  {discoveredSecrets} / {secrets.length}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#cbd5e1] pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#ef4444] inline-block" />
                  <span>Max</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#a78bfa] inline-block" />
                  <span>Luna</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#164e63] border border-[#fbbf24] inline-block" />
                  <span>Rampas (↗)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#d97706] inline-block" />
                  <span>Máquina Central</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#475569] border border-[#fef08a] inline-block" />
                  <span>Secreto (?)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#fde047]" />
                  <span>Meta activa</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Legend of Unit, Ten, and Hundred Lights */}
        <div className="mt-4 pt-3 border-t border-[#38bdf8]/20 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#7dd3fc]">
            Guía visual · Así lucen las luces de Unidades, Decenas y Centenas en la cueva
          </div>
          <CaveLightsVisualLegend
            collectedU={tank.collectedU}
            collectedD={tank.collectedD}
            collectedC={tank.collectedC}
            unlocked={tank.unlocked}
            compact={true}
          />
        </div>
      </div>
    </div>
  );
}
