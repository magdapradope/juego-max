import { Compass, MapPin, Sparkles, X } from 'lucide-react';
import {
  getActiveMeadowObjective,
  L4_FLOWER_ARCH_POS,
  MEADOW_FOODS_INITIAL,
  MEADOW_PLATFORMS,
  MEADOW_RAMPS,
  MEADOW_STATIONS,
} from '../game/level4Rules';
import type { HudSnapshot, MeadowFoodPickup, MeadowState } from '../game/types';

interface MeadowMapModalProps {
  hud: HudSnapshot;
  meadow: MeadowState;
  foods: readonly MeadowFoodPickup[];
  onClose: () => void;
}

const MAP_MIN_X = -18.0;
const MAP_MAX_X = 18.0;
const MAP_MIN_Z = -19.0;
const MAP_MAX_Z = 16.5;

const VIEW_W = 460;
const VIEW_H = 420;

function toX(x: number): number {
  return ((x - MAP_MIN_X) / (MAP_MAX_X - MAP_MIN_X)) * VIEW_W;
}

function toY(z: number): number {
  return ((z - MAP_MIN_Z) / (MAP_MAX_Z - MAP_MIN_Z)) * VIEW_H;
}

export function MeadowMapModal({ hud, meadow, foods, onClose }: MeadowMapModalProps) {
  const activeObjective = getActiveMeadowObjective(meadow, foods);
  const px = toX(hud.playerX);
  const py = toY(hud.playerZ);
  const arrowDeg = ((-hud.playerYaw + Math.PI) * 180) / Math.PI;
  const trail = hud.meadowExploredPath ?? [];
  const trailPoints = trail.map((pt) => `${toX(pt.x).toFixed(1)},${toY(pt.z).toFixed(1)}`).join(' ');

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#07120c]/86">
      <div
        role="dialog"
        aria-label="Mapa de la Pradera de los Amigos Hambrientos"
        data-testid="meadow-map-modal"
        className="w-full max-w-4xl max-h-[92dvh] overflow-y-auto touch-scroll rounded-2xl border-2 border-[#34d399]/65 bg-[#121e16] text-[#faf4e6] shadow-2xl p-3.5 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#34d399]/25">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#143326] border border-[#34d399]/55 flex items-center justify-center text-[#fde047]">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#fde047]">
                Mapa de la Pradera Soleada
              </h2>
              <p className="text-xs text-[#cbd5e1]">
                Meta actual: <strong className="text-[#86efac]">{activeObjective.label}</strong> ·{' '}
                {hud.collectedTotal} / 87 alimentos recogidos
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-meadow-map-btn"
            onClick={onClose}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Volver a jugar [Tab]</span>
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Interactive SVG Meadow Map */}
          <div className="lg:col-span-8 rounded-2xl bg-[#0e1a12] border border-[#34543d] p-2 sm:p-3">
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="w-full h-auto rounded-xl bg-[#1f3b24]"
              role="img"
              aria-label="Plano de la pradera con arroyo, puentes, rampas, 4 familias y alimentos"
            >
              {/* Zone Sectors */}
              <rect
                x={toX(-17)}
                y={toY(3.5)}
                width={toX(-4) - toX(-17)}
                height={toY(15) - toY(3.5)}
                rx="12"
                fill="#2d3b1e"
                stroke="#f97316"
                strokeOpacity="0.4"
              />
              <rect
                x={toX(-17)}
                y={toY(-16)}
                width={toX(-4) - toX(-17)}
                height={toY(-3.5) - toY(-16)}
                rx="12"
                fill="#293d22"
                stroke="#ef4444"
                strokeOpacity="0.4"
              />
              <rect
                x={toX(4)}
                y={toY(3.5)}
                width={toX(17) - toX(4)}
                height={toY(15) - toY(3.5)}
                rx="12"
                fill="#263335"
                stroke="#a855f7"
                strokeOpacity="0.4"
              />
              <rect
                x={toX(4)}
                y={toY(-16)}
                width={toX(17) - toX(4)}
                height={toY(-3.5) - toY(-16)}
                rx="12"
                fill="#2b3c22"
                stroke="#eab308"
                strokeOpacity="0.4"
              />

              {/* Central Winding Stream */}
              <path
                d={`M ${toX(-18)} ${toY(-1.2)} Q ${toX(-9)} ${toY(-2.4)} ${toX(0)} ${toY(-1.2)} T ${toX(18)} ${toY(-1.2)}`}
                fill="none"
                stroke="#0284c7"
                strokeWidth="34"
                strokeOpacity="0.72"
              />

              {/* Platforms & Bridges */}
              {MEADOW_PLATFORMS.map((p) => (
                <rect
                  key={p.id}
                  x={toX(p.minX)}
                  y={toY(p.minZ)}
                  width={Math.max(8, toX(p.maxX) - toX(p.minX))}
                  height={Math.max(8, toY(p.maxZ) - toY(p.minZ))}
                  rx={p.kind === 'rock' ? '8' : '4'}
                  fill={p.kind === 'dock' ? '#b45309' : p.kind === 'rock' ? '#64748b' : '#3f6212'}
                  stroke="#fde047"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
              ))}

              {/* Walkable Ramps */}
              {MEADOW_RAMPS.map((r) => {
                const rx = toX(r.minX);
                const ry = toY(r.minZ);
                const rw = Math.max(10, toX(r.maxX) - rx);
                const rh = Math.max(10, toY(r.maxZ) - ry);
                return (
                  <g key={r.id}>
                    <rect
                      x={rx}
                      y={ry}
                      width={rw}
                      height={rh}
                      rx="3"
                      fill="#155e75"
                      stroke="#fbbf24"
                      strokeWidth="1.2"
                    />
                    <text
                      x={rx + rw / 2}
                      y={ry + rh / 2 + 3.5}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#fde047"
                    >
                      ↗
                    </text>
                  </g>
                );
              })}

              {/* Explored Trail */}
              {trail.length > 1 && (
                <polyline
                  points={trailPoints}
                  fill="none"
                  stroke="#fef08a"
                  strokeOpacity="0.5"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {/* Active Objective Dashed Line */}
              <line
                x1={px}
                y1={py}
                x2={toX(activeObjective.x)}
                y2={toY(activeObjective.z)}
                stroke="#fde047"
                strokeOpacity="0.7"
                strokeWidth="2"
                strokeDasharray="6 5"
              />

              {/* Flower Archway at North */}
              <g>
                <rect
                  x={toX(-2.8)}
                  y={toY(L4_FLOWER_ARCH_POS.z - 0.6)}
                  width={toX(2.8) - toX(-2.8)}
                  height="16"
                  rx="6"
                  fill={meadow.gateUnlocked ? '#10b981' : '#be185d'}
                  stroke="#fde047"
                  strokeWidth="1.5"
                />
                <text
                  x={toX(0)}
                  y={toY(L4_FLOWER_ARCH_POS.z - 0.6) + 11.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="800"
                  fill="#fff1f2"
                >
                  ARCO DE FLORES
                </text>
              </g>

              {/* 4 Animal Family Stations */}
              {MEADOW_STATIONS.map((st) => {
                const done = meadow.stations[st.id].completed;
                const sx = toX(st.x);
                const sy = toY(st.z);
                return (
                  <g key={st.id}>
                    <circle
                      cx={sx}
                      cy={sy}
                      r="13"
                      fill={done ? '#10b981' : '#f59e0b'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={sx}
                      y={sy + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fill="#0f172a"
                    >
                      {done ? '✓' : st.id}
                    </text>
                  </g>
                );
              })}

              {/* Remaining Food Pickups */}
              {foods
                .filter((f) => !f.collected)
                .map((f) => {
                  const color =
                    f.kind === 'carrot'
                      ? '#f97316'
                      : f.kind === 'apple'
                        ? '#ef4444'
                        : f.kind === 'berry'
                          ? '#a855f7'
                          : '#eab308';
                  return (
                    <circle
                      key={f.id}
                      cx={toX(f.x)}
                      cy={toY(f.z)}
                      r="5"
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth="1.2"
                    />
                  );
                })}

              {/* Lula */}
              {hud.lulaX !== undefined && hud.lulaZ !== undefined && (
                <circle
                  cx={toX(hud.lulaX)}
                  cy={toY(hud.lulaZ)}
                  r="6.8"
                  fill="#fbcfe8"
                  stroke="#831843"
                  strokeWidth="1.6"
                />
              )}

              {/* Max */}
              <g transform={`translate(${px}, ${py}) rotate(${arrowDeg})`}>
                <polygon points="0,-12 8,8 0,3.5 -8,8" fill="#ef4444" stroke="#ffffff" strokeWidth="1.8" />
              </g>
            </svg>
          </div>

          {/* Right Legend + 4 Station Checklist */}
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-2xl bg-[#16271c] border border-[#34d399]/40 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#86efac]">
                <Sparkles className="w-4 h-4" />
                <span>Familias Hambrientas (Grupos Iguales)</span>
              </div>

              {MEADOW_STATIONS.map((st) => {
                const stState = meadow.stations[st.id];
                const collected = meadow.collectedByKind[st.foodKind];
                return (
                  <div
                    key={st.id}
                    className={`rounded-xl px-3 py-2 border text-xs ${
                      stState.completed
                        ? 'bg-[#0b2a22] border-[#34d399]/60 text-[#d1fae5]'
                        : 'bg-[#1a2b20] border-[#4b6350] text-[#faf4e6]'
                    }`}
                  >
                    <div className="font-bold">
                      {st.id}. {st.familyName}
                    </div>
                    <div className="text-[11px] opacity-90 tabular-nums">
                      {stState.completed
                        ? `✓ ${st.groupCount} × ${st.targetPerGroup} = ${st.totalRequired} ${st.foodPlural}`
                        : `Recogidas: ${collected}/${st.totalRequired} · ${st.groupCount} ${st.containerPlural}`}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#16271c] border border-[#d4a359]/40 p-3.5 text-xs space-y-2">
              <div className="font-bold text-[#fde047] flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>Leyenda de la Pradera ({MEADOW_FOODS_INITIAL.length} lotes)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#cbd5e1]">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-[#ef4444] inline-block" /> Max
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#fbcfe8] inline-block" /> Lula
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#f97316] inline-block" /> Zanahorias
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#ef4444] inline-block" /> Manzanas
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#a855f7] inline-block" /> Bayas
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#eab308] inline-block" /> Semillas
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
