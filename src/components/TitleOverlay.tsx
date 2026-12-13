import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock, RotateCcw, Sparkles, Wrench } from 'lucide-react';
import { isLevelUnlocked, type PlayerProgress } from '../game/progressStore';
import type { LevelId } from '../game/types';

interface TitleOverlayProps {
  progress: PlayerProgress;
  onStartLevel: (level: LevelId) => void;
  onResetProgress: () => void;
}

const BADGE_LABELS = [
  { id: 'guardian', label: 'Guardián' },
  { id: 'constructor', label: 'Constructor' },
  { id: 'detective', label: 'Detective' },
  { id: 'maestro_grupos', label: 'Guardián de la Cosecha' },
  { id: 'guardian_reparto', label: 'Guardián del Reparto' },
] as const;

const TOOL_LABELS = [
  { id: 'cuerda_magica', label: 'Cuerda Mágica' },
  { id: 'linterna_cristal', label: 'Linterna de Cristal' },
  { id: 'guantes_precision', label: 'Guantes de Recolección' },
  { id: 'sierra_magica', label: 'Sierra Mágica' },
] as const;

export function TitleOverlay({ progress, onStartLevel, onResetProgress }: TitleOverlayProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const l2Unlocked = isLevelUnlocked(progress, 2);
  const l3Unlocked = isLevelUnlocked(progress, 3);
  const l4Unlocked = isLevelUnlocked(progress, 4);
  const l5Unlocked = isLevelUnlocked(progress, 5);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (confirmResetOpen) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setConfirmResetOpen(false);
        }
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space') {
        const active = document.activeElement;
        if (active && active.tagName === 'BUTTON') return;
        e.preventDefault();
        onStartLevel(1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [confirmResetOpen, onStartLevel]);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4 md:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-auto overflow-y-auto touch-scroll">
      {/* Top Banner + Five Playable 3D Levels */}
      <div className="max-w-6xl w-full mx-auto bg-[#18150f]/88 border border-[#d4a359]/45 rounded-2xl p-3 sm:p-4 md:p-5 shadow-2xl pointer-events-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <svg viewBox="0 0 40 40" className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" aria-hidden="true">
              <circle cx="20" cy="20" r="18" fill="#2a351f" stroke="#d4a359" strokeWidth="2" />
              <path d="M20 9 C14 14, 13 22, 20 29 C27 22, 26 14, 20 9 Z" fill="#fbbf24" />
              <path d="M20 13 L20 27" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="20" cy="8" r="2.2" fill="#fde047" />
            </svg>
            <div className="min-w-0">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-[#e6c47e] block">
                Aventura Matemática en el Bosque Mágico
              </span>
              <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold leading-tight text-[#faf4e6]">
                Max y el Bosque Mágico
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              data-testid="progress-fragments-pill"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0f1728]/90 border border-[#38bdf8]/45 text-xs font-bold text-[#7dd3fc] tabular-nums"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#fde047]" />
              <span>Fragmentos: {progress.unlockedFragments} / 5</span>
            </div>

            <button
              type="button"
              data-testid="reset-progress-btn"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2a1d17]/95 hover:bg-[#3c271d] border border-[#f87171]/45 text-xs font-bold text-[#fecaca] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar progreso</span>
            </button>
          </div>
        </div>

        {/* Persistent Backpack / Inventory Bar */}
        <div
          data-testid="persistent-inventory-bar"
          className="mb-3.5 rounded-xl bg-[#12100c]/90 border border-[#d4a359]/30 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-bold text-[#fde047] mr-1">
              <Award className="w-3.5 h-3.5" />
              <span>Insignias:</span>
            </span>
            {BADGE_LABELS.map((b) => {
              const owned = progress.badges.includes(b.id);
              return (
                <span
                  key={b.id}
                  className={`px-2 py-0.5 rounded-md border ${
                    owned
                      ? 'bg-[#2a2211] border-[#fbbf24]/65 text-[#fde047] font-semibold'
                      : 'bg-[#1c1a15] border-[#3f3a2f] text-[#78716c]'
                  }`}
                >
                  {owned ? `✓ ${b.label}` : b.label}
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-bold text-[#38bdf8] mr-1">
              <Wrench className="w-3.5 h-3.5" />
              <span>Mochila:</span>
            </span>
            {TOOL_LABELS.map((t) => {
              const owned = progress.tools.includes(t.id);
              return (
                <span
                  key={t.id}
                  className={`px-2 py-0.5 rounded-md border ${
                    owned
                      ? 'bg-[#0f2536] border-[#38bdf8]/65 text-[#bae6fd] font-semibold'
                      : 'bg-[#171923] border-[#334155] text-[#64748b]'
                  }`}
                >
                  {owned ? `✓ ${t.label}` : t.label}
                </span>
              );
            })}
            {progress.meadowUnlocked && (
              <span
                data-testid="meadow-unlocked-pill"
                className="px-2 py-0.5 rounded-md bg-[#064e3b] border border-[#34d399]/75 text-[#a7f3d0] font-bold"
              >
                ✓ Pradera Desbloqueada
              </span>
            )}
            {progress.refugioUnlocked && (
              <span
                data-testid="refugio-unlocked-pill"
                className="px-2 py-0.5 rounded-md bg-[#14532d] border border-[#fde047]/75 text-[#fef08a] font-bold"
              >
                ✓ Gran Refugio Desbloqueado
              </span>
            )}
            {progress.misionFinalUnlocked && (
              <span
                data-testid="mision-final-unlocked-pill"
                className="px-2 py-0.5 rounded-md bg-[#3b1d0a] border border-[#fbbf24]/80 text-[#fde047] font-bold"
              >
                ✓ Misión Final Desbloqueada
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {/* Level 1 Card */}
          <div className="rounded-2xl bg-[#221d14]/90 border border-[#d4a359]/40 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="./assets/aistudio/insignia_1_semillas_cbd9d846.webp"
                  alt="El Vivero de las Semillas Perdidas"
                  className="w-16 h-12 object-cover rounded-lg border border-[#d4a359]/50 shrink-0 bg-[#f8f2e6]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
                      Nivel 1 · Con Nala
                    </span>
                    <span className="text-[11px] font-medium text-[#b5d69f] inline-flex items-center gap-1">
                      {progress.completedLevels.includes(1) && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
                      )}
                      <span>Valor Posicional · 134</span>
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#faf4e6] leading-tight">
                    El Vivero de las Semillas Perdidas
                  </h2>
                </div>
              </div>
              <p className="mt-1 text-xs text-[#ddd2bc] leading-relaxed">
                Olfatea las 134 semillas en el invernadero de cristal junto a Nala y ordénalas en Centenas, Decenas y Unidades.
              </p>
            </div>

            <div className="mt-4">
              <button
                type="button"
                data-start="true"
                onClick={() => onStartLevel(1)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] active:scale-[0.98] text-[#181209] font-bold text-xs sm:text-sm shadow-lg transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fde047]"
              >
                Jugar Nivel 1: El Vivero
              </button>
            </div>
          </div>

          {/* Level 2 Card */}
          <div
            data-testid="level-2-card"
            className={`rounded-2xl p-4 flex flex-col justify-between border ${
              l2Unlocked
                ? 'bg-[#16212b]/92 border-[#38bdf8]/45'
                : 'bg-[#14171d]/90 border-[#475569]/45 opacity-85'
            }`}
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="./assets/aistudio/Max_y_el_puente_roto_de_la_tormenta_18b5061c.webp"
                  alt="Max frente al puente roto del río"
                  className={`w-16 h-12 object-cover rounded-lg border shrink-0 ${
                    l2Unlocked ? 'border-[#38bdf8]/50' : 'border-[#475569]/50 grayscale'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
                      Nivel 2 · Hunter
                    </span>
                    <span className="text-[11px] font-medium text-[#fde047] inline-flex items-center gap-1">
                      {!l2Unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-[#94a3b8]" aria-label="Bloqueado" />
                      ) : progress.completedLevels.includes(2) ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
                      ) : null}
                      <span>125 + 308 = ?</span>
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#faf4e6] leading-tight">
                    El Río de las Sumas
                  </h2>
                </div>
              </div>
              <p className="mt-1 text-xs text-[#cbd5e1] leading-relaxed">
                Pesca 308 troncos con tu Cuerda Mágica, súmalos con los 125 de Hunter y reconstruye el puente para rescatar a los animales.
              </p>
            </div>

            <div className="mt-4">
              {l2Unlocked ? (
                <button
                  type="button"
                  data-testid="start-level-2-btn"
                  onClick={() => onStartLevel(2)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] active:scale-[0.98] text-[#081520] font-bold text-xs sm:text-sm shadow-lg transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7dd3fc]"
                >
                  Jugar Nivel 2: El Río
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  data-testid="start-level-2-btn"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#1e242d] border border-[#475569]/50 text-[#94a3b8] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Bloqueado · Completa el Nivel 1</span>
                </button>
              )}
            </div>
          </div>

          {/* Level 3 Card */}
          <div
            data-testid="level-3-card"
            className={`rounded-2xl p-4 flex flex-col justify-between border ${
              l3Unlocked
                ? 'bg-[#14172b]/94 border-[#a78bfa]/55'
                : 'bg-[#14171d]/90 border-[#475569]/45 opacity-85'
            }`}
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="./assets/aistudio/level3_cave_card.webp"
                  alt="Max iluminando la cueva helada con su Linterna de Cristal"
                  className={`w-16 h-12 object-cover rounded-lg border shrink-0 ${
                    l3Unlocked ? 'border-[#a78bfa]/50' : 'border-[#475569]/50 grayscale'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#c4b5fd]">
                      Nivel 3 · Luna
                    </span>
                    <span className="text-[11px] font-medium text-[#7dd3fc] inline-flex items-center gap-1">
                      {!l3Unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-[#94a3b8]" aria-label="Bloqueado" />
                      ) : progress.completedLevels.includes(3) ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
                      ) : null}
                      <span>523 − 275 = ?</span>
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#faf4e6] leading-tight">
                    La Cueva de los Enigmas
                  </h2>
                </div>
              </div>
              <p className="mt-1 text-xs text-[#cbd5e1] leading-relaxed">
                De 523 luces de la cueva solo 275 siguen encendidas. Sube rampas, salta plataformas, recoge Unidades, Decenas y Centenas con tu linterna [F] y resuelve 523 − 275 al final junto a Luna.
              </p>
            </div>

            <div className="mt-4">
              {l3Unlocked ? (
                <button
                  type="button"
                  data-testid="start-level-3-btn"
                  onClick={() => onStartLevel(3)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#8b5cf6] hover:bg-[#a78bfa] active:scale-[0.98] text-[#0b0816] font-bold text-xs sm:text-sm shadow-lg transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ddd6fe]"
                >
                  Jugar Nivel 3: La Cueva
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  data-testid="start-level-3-btn"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#1e242d] border border-[#475569]/50 text-[#94a3b8] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Bloqueado · Completa el Nivel 2</span>
                </button>
              )}
            </div>
          </div>

          {/* Level 4 Card */}
          <div
            data-testid="level-4-card"
            className={`rounded-2xl p-4 flex flex-col justify-between border ${
              l4Unlocked
                ? 'bg-[#132419]/94 border-[#34d399]/55'
                : 'bg-[#14171d]/90 border-[#475569]/45 opacity-85'
            }`}
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="./assets/aistudio/c3d74609-ef1f-4edf-ae8b-b4f8a87dcfed_10d272ef.webp"
                  alt="Max en la pradera soleada con sus Guantes de Recolección"
                  className={`w-16 h-12 object-cover rounded-lg border shrink-0 ${
                    l4Unlocked ? 'border-[#34d399]/55' : 'border-[#475569]/50 grayscale'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6ee7b7]">
                      Nivel 4 · Con Lula
                    </span>
                    <span className="text-[11px] font-medium text-[#fde047] inline-flex items-center gap-1">
                      {!l4Unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-[#94a3b8]" aria-label="Bloqueado" />
                      ) : progress.completedLevels.includes(4) ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
                      ) : null}
                      <span>Grupos Iguales</span>
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#faf4e6] leading-tight">
                    La Pradera de los Amigos Hambrientos
                  </h2>
                </div>
              </div>
              <p className="mt-1 text-xs text-[#d1fae5] leading-relaxed">
                Explora la pradera con tus Guantes de Recolección [F], reúne alimentos y repártelos en grupos iguales para cada familia junto a Lula.
              </p>
            </div>

            <div className="mt-4">
              {l4Unlocked ? (
                <button
                  type="button"
                  data-testid="start-level-4-btn"
                  onClick={() => onStartLevel(4)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#34d399] active:scale-[0.98] text-[#052e16] font-bold text-xs sm:text-sm shadow-lg transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a7f3d0]"
                >
                  Jugar Nivel 4: La Pradera
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  data-testid="start-level-4-btn"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#1e242d] border border-[#475569]/50 text-[#94a3b8] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Bloqueado · Completa el Nivel 3</span>
                </button>
              )}
            </div>
          </div>

          {/* Level 5 Card */}
          <div
            data-testid="level-5-card"
            className={`rounded-2xl p-4 flex flex-col justify-between md:col-span-2 lg:col-span-2 border ${
              l5Unlocked
                ? 'bg-[#271b11]/95 border-[#fbbf24]/60'
                : 'bg-[#14171d]/90 border-[#475569]/45 opacity-85'
            }`}
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="./assets/aistudio/escena_simba_y_lula_a5d788ac.webp"
                  alt="Max y Simba reconstruyendo el Gran Refugio del Roble"
                  className={`w-20 h-14 object-cover rounded-lg border shrink-0 ${
                    l5Unlocked ? 'border-[#fbbf24]/60' : 'border-[#475569]/50 grayscale'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                      Nivel 5 · Con Simba
                    </span>
                    <span className="text-[11px] font-medium text-[#34d399] inline-flex items-center gap-1">
                      {!l5Unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-[#94a3b8]" aria-label="Bloqueado" />
                      ) : progress.completedLevels.includes(5) ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
                      ) : null}
                      <span>División y Residuo</span>
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#faf4e6] leading-tight">
                    El Gran Refugio del Roble: El Taller de los Cortes Mágicos
                  </h2>
                </div>
              </div>
              <p className="mt-1 text-xs text-[#e7decb] leading-relaxed">
                Sube por las cuatro plantas del gran roble con Simba, mide cada viga de madera y usa tu Sierra Mágica de los Cortes Iguales para dividirla en piezas iguales. ¡Guarda el sobrante en la Despensa Comunitaria!
              </p>
            </div>

            <div className="mt-4">
              {l5Unlocked ? (
                <button
                  type="button"
                  data-testid="start-level-5-btn"
                  onClick={() => onStartLevel(5)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.98] text-[#181209] font-bold text-xs sm:text-sm shadow-lg transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fde047]"
                >
                  Jugar Nivel 5: El Gran Refugio
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  data-testid="start-level-5-btn"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#1e242d] border border-[#475569]/50 text-[#94a3b8] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Bloqueado · Completa el Nivel 4</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom safe margin responsive control hint */}
      <div className="self-center mx-auto max-w-full mt-3 sm:mt-4 px-3 sm:px-4 py-2 rounded-xl bg-[#18150f]/82 border border-[#d4a359]/25 text-[11px] sm:text-xs md:text-sm text-[#e7decb] text-center">
        <span className="hidden md:inline">
          WASD / Flechas Mover · Espacio Saltar · F Olfatear / Cuerda / Linterna / Guantes / Sierra · E Interactuar · P Pausa
        </span>
        <span className="md:hidden">
          Toca un nivel para jugar · Controles táctiles en pantalla o teclado
        </span>
      </div>

      {confirmResetOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0a0806]/78">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-progress-title"
            data-testid="reset-progress-confirm-dialog"
            className="w-full max-w-md rounded-2xl bg-[#1c1610] border-2 border-[#f87171]/60 p-5 sm:p-6 shadow-2xl text-[#faf4e6]"
          >
            <h2 id="reset-progress-title" className="font-display text-xl font-bold text-[#fecaca]">
              ¿Reiniciar progreso?
            </h2>
            <p className="mt-2 text-sm text-[#e7decb] leading-relaxed">
              Se borrarán los niveles completados, fragmentos, insignias y herramientas guardadas. Solo quedará disponible el Nivel 1.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                data-testid="cancel-reset-progress-btn"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#2c2519] hover:bg-[#3a3122] text-[#faf4e6] font-semibold text-sm cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="confirm-reset-progress-btn"
                onClick={() => {
                  setConfirmResetOpen(false);
                  onResetProgress();
                }}
                className="px-4 py-2 rounded-xl bg-[#dc2626] hover:bg-[#ef4444] text-white font-bold text-sm cursor-pointer shadow-lg"
              >
                Sí, reiniciar progreso
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
