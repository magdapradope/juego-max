import { Film, Volume2 } from 'lucide-react';
import { VICTORY_LEVEL2_DIALOGUES } from '../game/level2Rules';
import { VICTORY_LEVEL3_DIALOGUES } from '../game/level3Rules';
import { VICTORY_LEVEL4_DIALOGUES } from '../game/level4Rules';
import { VICTORY_LEVEL5_DIALOGUES } from '../game/level5Rules';
import { VICTORY_DIALOGUE_LINES } from '../game/mathRules';
import type { PortraitMap } from '../game/portraitCropping';
import type { LevelId } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';
import { GuardianCosechaBadgeSvg, GuardianRepartoBadgeSvg } from './GateBadgeModal';

interface VictorySummaryModalProps {
  level: LevelId;
  portraits: PortraitMap;
  elapsedSeconds: number;
  sniffCount: number;
  onReplayVictoryVoice: () => void;
  onReplayFarewellVideo?: () => void;
  onPlayAgain: () => void;
  onSelectLevel: (level: LevelId) => void;
  onOpenMagicBasket?: () => void;
  onContinueFinalMission?: () => void;
}

function RiverCrystalLanternSvg() {
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
      <defs>
        <radialGradient id="lanternGlow" cx="50%" cy="55%" r="48%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="80" height="80" rx="12" fill="#0f1b29" />
      <circle cx="40" cy="44" r="30" fill="url(#lanternGlow)" />
      {/* Brass Lantern Handle & Cap */}
      <path d="M29 22 C29 12, 51 12, 51 22" fill="none" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="24" y="21" width="32" height="7" rx="3" fill="#d97706" stroke="#fde047" strokeWidth="1.5" />
      {/* Luminescent River Crystal Core */}
      <polygon points="40,28 53,44 40,60 27,44" fill="#7dd3fc" stroke="#ffffff" strokeWidth="2" />
      <polygon points="40,32 48,44 40,56 32,44" fill="#e0f2fe" />
      {/* Base */}
      <rect x="26" y="60" width="28" height="7" rx="3" fill="#b45309" stroke="#fde047" strokeWidth="1.5" />
    </svg>
  );
}

function MagicSawSvg() {
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="sawBladeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="65%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" rx="12" fill="#0f231d" />
      <circle cx="48" cy="36" r="24" fill="#10b981" fillOpacity="0.16" />
      {/* Silver blade with soft green-gold glow */}
      <path
        d="M28 48 L64 16 L69 22 L65 27 L67 30 L61 33 L63 36 L57 39 L59 42 L53 45 L55 48 L48 51 L34 55 Z"
        fill="url(#sawBladeGlow)"
        stroke="#a7f3d0"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M31 46 L63 18" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
      {/* Wooden handle with gold ferrule & green gems */}
      <path
        d="M12 52 C10 47, 15 41, 22 42 L34 48 L29 61 L16 60 C12 59, 13 55, 12 52 Z"
        fill="#92400e"
        stroke="#fbbf24"
        strokeWidth="2"
      />
      <circle cx="19" cy="51" r="3" fill="#0f231d" stroke="#fbbf24" strokeWidth="1.2" />
      <polygon points="31,45 35,43 36,48 32,49" fill="#34d399" stroke="#fde047" strokeWidth="1" />
      <circle cx="26" cy="54" r="2.1" fill="#34d399" />
      <circle cx="58" cy="14" r="2.2" fill="#fde047" />
      <circle cx="44" cy="24" r="1.7" fill="#6ee7b7" />
    </svg>
  );
}

export function VictorySummaryModal({
  level,
  portraits,
  elapsedSeconds,
  sniffCount,
  onReplayVictoryVoice,
  onReplayFarewellVideo,
  onPlayAgain,
  onSelectLevel,
  onOpenMagicBasket,
  onContinueFinalMission,
}: VictorySummaryModalProps) {
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = Math.round(elapsedSeconds % 60);
  const timeFormatted = `${mins}:${String(secs).padStart(2, '0')}`;
  const isLevel2 = level === 2;
  const isLevel3 = level === 3;
  const isLevel4 = level === 4;
  const isLevel5 = level === 5;
  const lines = isLevel5
    ? VICTORY_LEVEL5_DIALOGUES
    : isLevel4
      ? VICTORY_LEVEL4_DIALOGUES
      : isLevel3
        ? VICTORY_LEVEL3_DIALOGUES
        : isLevel2
          ? VICTORY_LEVEL2_DIALOGUES
          : VICTORY_DIALOGUE_LINES;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2.5 sm:p-4 bg-[#0d100a]/62">
      <div
        role="dialog"
        aria-label={
          isLevel5
            ? 'Nivel 5 Completado'
            : isLevel4
              ? 'Nivel 4 Completado'
              : isLevel3
                ? 'Nivel 3 Completado'
                : isLevel2
                  ? 'Nivel 2 Completado'
                  : 'Nivel 1 Completado'
        }
        className="w-full max-w-2xl bg-[#1d1912]/96 border-2 border-[#d4a359]/75 rounded-2xl p-3.5 sm:p-5 md:p-6 shadow-2xl text-[#faf4e6] max-h-[92dvh] overflow-y-auto touch-scroll"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-[#d4a359]/25">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="flex -space-x-2 shrink-0">
              <CharacterAvatar speaker="max" expression="feliz" portraits={portraits} size="md" />
              <CharacterAvatar
                speaker={isLevel5 ? 'simba' : isLevel4 ? 'lula' : isLevel3 ? 'luna' : isLevel2 ? 'hunter' : 'nala'}
                expression={
                  isLevel5
                    ? 'emocionado'
                    : isLevel4
                      ? 'emocionada'
                      : isLevel3
                        ? 'feliz'
                        : isLevel2
                          ? 'riendo'
                          : 'emocionada'
                }
                portraits={portraits}
                size="md"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#34d399] block">
                {isLevel5
                  ? '¡NIVEL 5 COMPLETADO! · El Gran Refugio del Roble'
                  : isLevel4
                    ? 'Nivel 4 Completado · La Pradera de los Amigos Hambrientos'
                    : isLevel3
                      ? 'Nivel 3 Completado · La Cueva de los Enigmas'
                      : isLevel2
                        ? 'Nivel 2 Completado · El Río de las Sumas'
                        : 'Nivel 1 Completado · Recompensa del Vivero Real'}
              </span>
              <h2 className="font-display text-lg sm:text-2xl md:text-3xl font-bold text-[#fde047] leading-tight">
                {isLevel5
                  ? '¡NIVEL 5 COMPLETADO!'
                  : isLevel4
                    ? '¡Arco de Flores Abierto · Familias Alimentadas!'
                    : isLevel3
                      ? '¡Puerta de Bronce Abierta · Llave de 248 Cristales!'
                      : isLevel2
                        ? '¡Animales Rescatados · Puente de 433 Troncos!'
                        : '¡Muy bien, sí, lo logramos!'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isLevel2 && onReplayFarewellVideo && (
              <button
                type="button"
                data-testid="victory-replay-farewell-btn"
                onClick={onReplayFarewellVideo}
                aria-label="Ver video de despedida del Nivel 2"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#182838] hover:bg-[#22384d] border border-[#38bdf8]/45 text-xs font-medium text-[#bae6fd] cursor-pointer shrink-0"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Ver despedida</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReplayVictoryVoice}
              aria-label="Escuchar celebración"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2e261b] hover:bg-[#3d3224] text-xs font-medium text-[#f4e7cb] cursor-pointer shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Escuchar</span>
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-1 text-sm text-[#e8dec9]">
          <p className="italic">
            <strong
              className={`not-italic ${
                isLevel5
                  ? 'text-[#fbbf24]'
                  : isLevel4
                    ? 'text-[#f9a8d4]'
                    : isLevel3
                      ? 'text-[#c4b5fd]'
                      : isLevel2
                        ? 'text-[#38bdf8]'
                        : 'text-[#e899dc]'
              }`}
            >
              {lines[0].speakerName}:
            </strong>{' '}
            “{lines[0].text}”
          </p>
          <p className="italic">
            <strong className="not-italic text-[#fbbf24]">Max:</strong> “{lines[1].text}”
          </p>
        </div>

        {/* Mathematical Summary */}
        {isLevel5 ? (
          <div className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-2xl bg-[#21170c] border border-[#fbbf24]/55">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#fbbf24] mb-2.5 sm:mb-3">
              Resumen Matemático · Carpintería Mágica: División en Partes Iguales y Residuo
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums">
              <div className="p-2 rounded-xl bg-[#150f08] border border-[#f59e0b]/50">
                <div className="font-display text-lg font-bold text-[#fde047]">12 ÷ 3 = 4</div>
                <div className="text-[11px] text-[#e7decb]">3 Ardillas · Casitas</div>
              </div>
              <div className="p-2 rounded-xl bg-[#150f08] border border-[#f59e0b]/50">
                <div className="font-display text-lg font-bold text-[#fde047]">20 ÷ 4 = 5</div>
                <div className="text-[11px] text-[#e7decb]">4 Zorros · Refugios</div>
              </div>
              <div className="p-2 rounded-xl bg-[#150f08] border border-[#f59e0b]/50">
                <div className="font-display text-lg font-bold text-[#fde047]">24 ÷ 6 = 4</div>
                <div className="text-[11px] text-[#e7decb]">6 Búhos · Nidos</div>
              </div>
              <div className="p-2 rounded-xl bg-[#0e241b] border border-[#34d399]/60">
                <div className="font-display text-lg font-bold text-[#34d399]">14 ÷ 4 = 3</div>
                <div className="text-[11px] text-[#a7f3d0]">Sobran 2 unidades · Despensa</div>
              </div>
            </div>
            <p className="mt-2.5 sm:mt-3 text-center font-display text-base sm:text-lg font-bold text-[#fde047]">
              Quinto Fragmento de Energía recuperado · Gran Refugio del Roble reconstruido
            </p>
          </div>
        ) : isLevel4 ? (
          <div className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-2xl bg-[#10261b] border border-[#34d399]/50">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#6ee7b7] mb-2.5 sm:mb-3">
              Resumen Matemático · Grupos Iguales y Multiplicación
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums">
              <div className="p-2 rounded-xl bg-[#0b1b13] border border-[#f97316]/50">
                <div className="font-display text-lg font-bold text-[#fb923c]">5 × 3 = 15</div>
                <div className="text-[11px] text-[#cbd5e1]">5 Conejos · Zanahorias</div>
              </div>
              <div className="p-2 rounded-xl bg-[#0b1b13] border border-[#ef4444]/50">
                <div className="font-display text-lg font-bold text-[#f87171]">4 × 6 = 24</div>
                <div className="text-[11px] text-[#cbd5e1]">4 Venados · Manzanas</div>
              </div>
              <div className="p-2 rounded-xl bg-[#0b1b13] border border-[#a855f7]/50">
                <div className="font-display text-lg font-bold text-[#c084fc]">3 × 8 = 24</div>
                <div className="text-[11px] text-[#cbd5e1]">3 Osos · Bayas</div>
              </div>
              <div className="p-2 rounded-xl bg-[#0b1b13] border border-[#eab308]/50">
                <div className="font-display text-lg font-bold text-[#fde047]">6 × 4 = 24</div>
                <div className="text-[11px] text-[#cbd5e1]">6 Pajaritos · Semillas</div>
              </div>
            </div>
            <p className="mt-2.5 sm:mt-3 text-center font-display text-base sm:text-lg font-bold text-[#fde047] tabular-nums">
              Total repartido con amor: 15 + 24 + 24 + 24 = 87 Alimentos
            </p>
          </div>
        ) : isLevel3 ? (
          <div className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-2xl bg-[#131a2f] border border-[#a78bfa]/45">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#c4b5fd] mb-2.5 sm:mb-3">
              Resumen Matemático · Luces Rescatadas (523 − 275 = 248)
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center tabular-nums">
              <div className="p-2 sm:p-3 rounded-xl bg-[#0e1424] border border-[#f59e0b]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#f59e0b]">2 C</div>
                <div className="text-[11px] sm:text-xs text-[#cbd5e1] mt-0.5">2 Grandes Núcleos</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">+200 luces</div>
              </div>
              <div className="p-2 sm:p-3 rounded-xl bg-[#0e1424] border border-[#10b981]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#34d399]">4 D</div>
                <div className="text-[11px] sm:text-xs text-[#cbd5e1] mt-0.5">4 Grupos de 10</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">+40 luces</div>
              </div>
              <div className="p-2 sm:p-3 rounded-xl bg-[#0e1424] border border-[#38bdf8]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#7dd3fc]">8 U</div>
                <div className="text-[11px] sm:text-xs text-[#cbd5e1] mt-0.5">8 Luces Sueltas</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">+8 luces</div>
              </div>
            </div>
            <p className="mt-2.5 sm:mt-3 text-center font-display text-base sm:text-lg font-bold text-[#fde047] tabular-nums">
              523 − 275 = 248 Luces Rescatadas · Llave del Destello
            </p>
          </div>
        ) : isLevel2 ? (
          <div className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-2xl bg-[#18222d] border border-[#38bdf8]/40">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#38bdf8] mb-2.5 sm:mb-3">
              Resumen Matemático · Adición con Reagrupación (125 + 308 = 433)
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center tabular-nums">
              <div className="p-2 sm:p-3 rounded-xl bg-[#111922] border border-[#f59e0b]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#f59e0b]">4 C</div>
                <div className="text-[11px] sm:text-xs text-[#cbd5e1] mt-0.5">1 + 3 Centenas</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">= 400</div>
              </div>
              <div className="p-2 sm:p-3 rounded-xl bg-[#111922] border border-[#10b981]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#34d399]">3 D</div>
                <div className="text-[11px] sm:text-xs text-[#cbd5e1] mt-0.5">2 + 0 + 1</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">= 30</div>
              </div>
              <div className="p-2 sm:p-3 rounded-xl bg-[#111922] border border-[#fbbf24]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#fbbf24]">3 U</div>
                <div className="text-[11px] sm:text-xs text-[#cbd5e1] mt-0.5">5 + 8 = 13</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">= 3</div>
              </div>
            </div>
            <p className="mt-2.5 sm:mt-3 text-center font-display text-base sm:text-lg font-bold text-[#fde047] tabular-nums">
              125 + 308 = 433 Troncos Firmes
            </p>
          </div>
        ) : (
          <div className="mt-3 sm:mt-4 p-3 sm:p-4 rounded-2xl bg-[#272015] border border-[#d4a359]/40">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#d4a359] mb-2.5 sm:mb-3">
              Resumen Matemático del Valor Posicional
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center tabular-nums">
              <div className="p-2 sm:p-3 rounded-xl bg-[#1b160f] border border-[#f59e0b]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#f59e0b]">1 C</div>
                <div className="text-[11px] sm:text-xs text-[#cfc3aa] mt-0.5">1 Flor Centena</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">= 100</div>
              </div>
              <div className="p-2 sm:p-3 rounded-xl bg-[#1b160f] border border-[#10b981]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#34d399]">3 D</div>
                <div className="text-[11px] sm:text-xs text-[#cfc3aa] mt-0.5">3 Brotes Decena</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">= 30</div>
              </div>
              <div className="p-2 sm:p-3 rounded-xl bg-[#1b160f] border border-[#fbbf24]/45">
                <div className="font-display text-xl sm:text-2xl font-bold text-[#fbbf24]">4 U</div>
                <div className="text-[11px] sm:text-xs text-[#cfc3aa] mt-0.5">4 Semillas Sueltas</div>
                <div className="text-xs sm:text-sm font-bold text-[#faf4e6] mt-1">= 4</div>
              </div>
            </div>
            <p className="mt-2.5 sm:mt-3 text-center font-display text-base sm:text-lg font-bold text-[#fde047] tabular-nums">
              100 + 30 + 4 = 134 Semillas Mágicas
            </p>
          </div>
        )}

        {/* Earned Badge & Inherited Tool */}
        {isLevel5 ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#21170c] border border-[#fde047]/55 flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full border-2 border-[#fde047] overflow-hidden shrink-0 shadow-lg bg-[#140d06] flex items-center justify-center">
                <GuardianRepartoBadgeSvg />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#fde047] uppercase tracking-wider">
                  Insignia obtenida
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Guardián del Reparto
                </h3>
                <p className="text-xs text-[#e7decb]">
                  Insignia obtenida: Guardián del Reparto · División equitativa y residuo dominados.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0b291e] border border-[#34d399]/55 flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl border-2 border-[#34d399]/75 shrink-0 shadow-lg bg-[#071a13] flex items-center justify-center font-display text-2xl font-bold text-[#7dd3fc]">
                5/5
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#34d399] uppercase tracking-wider">
                  Cristal del Bosque
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Quinto Fragmento de Energía recuperado
                </h3>
                <p className="text-xs text-[#d1fae5]">
                  La escalera del Gran Roble abre el camino hacia la Misión Final.
                </p>
              </div>
            </div>
          </div>
        ) : isLevel4 ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#11241a] border border-[#fde047]/45 flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full border-2 border-[#fde047] overflow-hidden shrink-0 shadow-lg bg-[#0d1c14] flex items-center justify-center">
                <GuardianCosechaBadgeSvg />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#fde047] uppercase tracking-wider">
                  Insignia Obtenida
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Guardián de la Cosecha
                </h3>
                <p className="text-xs text-[#cbd5e1]">
                  Canasto dorado con frutas · Cuarto Fragmento liberado en la Pradera.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#10222b] border border-[#34d399]/55 flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl border-2 border-[#34d399]/75 overflow-hidden shrink-0 shadow-lg bg-[#0f231d]">
                <MagicSawSvg />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-semibold text-[#6ee7b7] uppercase tracking-wider">
                  Regalo de Lula a Max
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Sierra Mágica de los Cortes Iguales
                </h3>
                <p className="text-xs text-[#d1fae5]">
                  Corta vigas de madera en partes iguales para reconstruir el Gran Refugio.
                </p>
                {onOpenMagicBasket && (
                  <button
                    type="button"
                    data-testid="victory-open-basket-btn"
                    onClick={onOpenMagicBasket}
                    className="mt-1.5 px-2.5 py-1 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#081520] font-bold text-[11px] cursor-pointer"
                  >
                    Abrir Cesta Mágica
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : isLevel3 ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#1b1b2e] border border-[#fde047]/45 flex items-center gap-3.5">
              <div className="w-18 h-18 rounded-full border-2 border-[#fde047] overflow-hidden shrink-0 shadow-lg bg-[#14172b]">
                <img
                  src="./assets/aistudio/detective_enigmas_badge.webp"
                  alt="Insignia del Detective de los Enigmas"
                  className="w-full h-full object-cover scale-108 rounded-full"
                />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#fde047] uppercase tracking-wider">
                  Insignia Obtenida
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Detective de los Enigmas
                </h3>
                <p className="text-xs text-[#cbd5e1]">
                  Tercer Fragmento de Energía liberado de la Cueva.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#142524] border border-[#34d399]/50 flex items-center gap-3.5">
              <div className="w-18 h-18 rounded-xl border-2 border-[#34d399]/75 overflow-hidden shrink-0 shadow-lg bg-[#0e1918]">
                <img
                  src="./assets/aistudio/precision_gloves_item.webp"
                  alt="Guantes de Recolección"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#34d399] uppercase tracking-wider">
                  Regalo de Luna a Max
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Guantes de Recolección
                </h3>
                <p className="text-xs text-[#d1fae5]">
                  Guantes rúnicos listos para los desafíos de la pradera.
                </p>
              </div>
            </div>
          </div>
        ) : isLevel2 ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#1b222c] border border-[#fde047]/45 flex items-center gap-3.5">
              <div className="w-18 h-18 rounded-full border-2 border-[#fde047] overflow-hidden shrink-0 shadow-lg bg-[#1e293b]">
                <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
                  <circle cx="60" cy="60" r="54" fill="#1e293b" stroke="#fbbf24" strokeWidth="6" />
                  <rect x="26" y="70" width="68" height="10" rx="3" fill="#b45309" stroke="#fde047" strokeWidth="1.5" />
                  <polygon points="60,20 82,45 60,64 38,45" fill="#38bdf8" stroke="#bae6fd" strokeWidth="2.5" />
                </svg>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#fde047] uppercase tracking-wider">
                  Insignia Obtenida
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Constructor del Bosque
                </h3>
                <p className="text-xs text-[#cbd5e1]">
                  Segundo Fragmento de Energía liberado del Río.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#132533] border border-[#38bdf8]/50 flex items-center gap-3.5">
              <div className="w-18 h-18 rounded-xl border-2 border-[#38bdf8]/75 overflow-hidden shrink-0 shadow-lg bg-[#0f1b29]">
                <RiverCrystalLanternSvg />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#38bdf8] uppercase tracking-wider">
                  Regalo de Hunter a Max
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Linterna de Cristal de Río
                </h3>
                <p className="text-xs text-[#cbd5e1]">
                  Revela caminos ocultos, símbolos invisibles y disipa nieblas en la cueva.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#241c10] border border-[#fde047]/45 flex items-center gap-3.5">
              <div className="w-18 h-18 rounded-full border-2 border-[#fde047] overflow-hidden shrink-0 shadow-lg bg-[#2a200d]">
                <img
                  src="./assets/aistudio/insignia_1_semillas_cbd9d846.webp"
                  alt="Insignia del Guardián"
                  className="w-full h-full object-cover scale-108 rounded-full"
                />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#fde047] uppercase tracking-wider">
                  Insignia Obtenida
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Insignia del Guardián
                </h3>
                <p className="text-xs text-[#d6cab2]">
                  Primer Fragmento de Energía del Vivero Real.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#192418] border border-[#34d399]/45 flex items-center gap-3.5">
              <div className="w-18 h-18 rounded-xl border-2 border-[#d4a359]/75 overflow-hidden shrink-0 shadow-lg bg-[#2b2826]">
                <img
                  src="./assets/aistudio/lazo_de_max_dbb2f676.webp"
                  alt="Cuerda Mágica de Arrastre"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#34d399] uppercase tracking-wider">
                  Entrega de Nala a Max
                </span>
                <h3 className="font-display text-base font-bold text-[#faf4e6]">
                  Cuerda Mágica de Arrastre
                </h3>
                <p className="text-xs text-[#d2dec9]">
                  Lazo dorado mágico entregado por Nala para los próximos niveles.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Mastery Stats */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm text-[#cfc3aa] tabular-nums">
          <span>Tiempo de exploración: <strong className="text-[#faf4e6]">{timeFormatted}</strong></span>
          <span>
            {isLevel5
              ? 'Cortes con Sierra Mágica'
              : isLevel4
                ? 'Pulsos de Guantes'
                : isLevel3
                  ? 'Pulsos de Linterna'
                  : isLevel2
                    ? 'Lanzamientos de cuerda'
                    : 'Rastreos con olfato'}
            : <strong className="text-[#faf4e6]">{sniffCount}</strong>
          </span>
          <span>
            Fragmentos de Cristal:{' '}
            <strong className="text-[#38bdf8]">
              {isLevel5 ? '5 / 5' : isLevel4 ? '4 / 5' : isLevel3 ? '3 / 5' : isLevel2 ? '2 / 5' : '1 / 5'}
            </strong>
          </span>
        </div>

        {isLevel5 && (
          <div
            data-testid="level5-mision-final-banner"
            className="mt-3 rounded-xl bg-[#0b2922] border border-[#34d399]/60 px-3.5 py-2.5 text-xs sm:text-sm text-[#d1fae5] font-medium"
          >
            ¡<strong>Quinto Fragmento de Energía recuperado</strong>! La Misión Final ha quedado desbloqueada y tu insignia <strong>Guardián del Reparto</strong> está guardada.
          </div>
        )}

        {isLevel4 && (
          <div
            data-testid="level4-refugio-unlocked-banner"
            className="mt-3 rounded-xl bg-[#0b2922] border border-[#34d399]/60 px-3.5 py-2.5 text-xs sm:text-sm text-[#d1fae5] font-medium"
          >
            ¡Camino hacia <strong>El Gran Refugio (Nivel 5)</strong> desbloqueado! Tu Insignia del Guardián de la Cosecha y la <strong>Sierra Mágica de los Cortes Iguales</strong> quedaron guardadas en tu mochila.
          </div>
        )}

        {isLevel3 && (
          <div
            data-testid="level3-meadow-unlocked-banner"
            className="mt-3 rounded-xl bg-[#0b2922] border border-[#34d399]/60 px-3.5 py-2.5 text-xs sm:text-sm text-[#d1fae5] font-medium"
          >
            ¡Camino a <strong>La Pradera del Bosque</strong> desbloqueado! Tu Insignia del Detective y los Guantes de Recolección quedaron guardados en tu mochila.
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="px-5 py-2.5 rounded-xl bg-[#2e261b] hover:bg-[#3d3224] text-[#faf4e6] font-semibold text-sm cursor-pointer"
          >
            {isLevel5
              ? 'Jugar Nivel 5 de nuevo'
              : isLevel4
                ? 'Jugar Nivel 4 de nuevo'
                : isLevel3
                  ? 'Jugar Nivel 3 de nuevo'
                  : isLevel2
                    ? 'Jugar Nivel 2 de nuevo'
                    : 'Jugar Nivel 1 de nuevo'}
          </button>
          <button
            type="button"
            data-start="true"
            data-testid={isLevel5 ? 'level5-continue-final-btn' : undefined}
            onClick={() => {
              if (isLevel5 && onContinueFinalMission) {
                onContinueFinalMission();
                return;
              }
              onSelectLevel(isLevel5 ? 1 : isLevel4 ? 5 : isLevel3 ? 4 : isLevel2 ? 3 : 2);
            }}
            className="px-6 py-2.5 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-sm shadow-lg cursor-pointer"
          >
            {isLevel5
              ? 'CONTINUAR A LA MISIÓN FINAL'
              : isLevel4
                ? 'Ir al Nivel 5: El Gran Refugio'
                : isLevel3
                  ? 'Ir al Nivel 4: La Pradera de los Amigos'
                  : isLevel2
                    ? 'Ir al Nivel 3: La Cueva de los Enigmas'
                    : 'Ir al Nivel 2: El Río de las Sumas'}
          </button>
        </div>
      </div>
    </div>
  );
}
