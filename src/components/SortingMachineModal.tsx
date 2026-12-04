import { useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import {
  computeMachineTotal,
  HINT_MESSAGES,
  TARGET_TOTAL,
} from '../game/mathRules';
import type { PortraitMap } from '../game/portraitCropping';
import type { MachineState, SeedKind } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';
import { SeedSvgIcon } from './SeedSvgIcon';

interface SortingMachineModalProps {
  machine: MachineState;
  portraits: PortraitMap;
  onPlaceSeed: (
    source: 'tray' | 'floatingTen' | 'floatingHundred',
    kind: SeedKind,
    targetTube: 'U' | 'D' | 'C',
  ) => void;
  onFuseUnits: () => void;
  onFuseTens: () => void;
  onUngroupHundred: () => void;
  onVerify: () => void;
  onReplayFeedbackVoice: () => void;
  onClose: () => void;
  onProceedToGate: () => void;
}

interface DragState {
  source: 'tray' | 'floatingTen' | 'floatingHundred';
  kind: SeedKind;
  x: number;
  y: number;
}

export function SortingMachineModal({
  machine,
  portraits,
  onPlaceSeed,
  onFuseUnits,
  onFuseTens,
  onUngroupHundred,
  onVerify,
  onReplayFeedbackVoice,
  onClose,
  onProceedToGate,
}: SortingMachineModalProps) {
  const [selectedItem, setSelectedItem] = useState<{
    source: 'tray' | 'floatingTen' | 'floatingHundred';
    kind: SeedKind;
  } | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverTube, setHoverTube] = useState<'U' | 'D' | 'C' | null>(null);

  const tubeCRef = useRef<HTMLDivElement>(null);
  const tubeDRef = useRef<HTMLDivElement>(null);
  const tubeURef = useRef<HTMLDivElement>(null);

  const hitTestTube = (x: number, y: number): 'C' | 'D' | 'U' | null => {
    const checks: Array<{ id: 'C' | 'D' | 'U'; ref: React.RefObject<HTMLDivElement | null> }> = [
      { id: 'C', ref: tubeCRef },
      { id: 'D', ref: tubeDRef },
      { id: 'U', ref: tubeURef },
    ];
    for (const c of checks) {
      const rect = c.ref.current?.getBoundingClientRect();
      if (rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        return c.id;
      }
    }
    return null;
  };

  const startDrag = (
    e: React.PointerEvent,
    source: 'tray' | 'floatingTen' | 'floatingHundred',
    kind: SeedKind,
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedItem({ source, kind });
    setDrag({ source, kind, x: e.clientX, y: e.clientY });
  };

  const moveDrag = (e: React.PointerEvent) => {
    if (!drag) return;
    setDrag({ ...drag, x: e.clientX, y: e.clientY });
    setHoverTube(hitTestTube(e.clientX, e.clientY));
  };

  const endDrag = (e: React.PointerEvent) => {
    if (!drag) return;
    const hit = hitTestTube(e.clientX, e.clientY);
    if (hit) {
      onPlaceSeed(drag.source, drag.kind, hit);
      setSelectedItem(null);
    }
    setDrag(null);
    setHoverTube(null);
  };

  const machineTotal = computeMachineTotal(machine);
  const trayRemaining =
    machine.trayHundreds * 100 + machine.trayTens * 10 + machine.trayUnits;

  const activeHint =
    machine.hintStep > 0 ? HINT_MESSAGES[machine.hintStep as 1 | 2 | 3] : null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-[#0d100a]/72"
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={() => {
        setDrag(null);
        setHoverTube(null);
      }}
    >
      <div
        role="dialog"
        aria-label="Máquina Clasificadora de Semillas"
        className="w-full max-w-4xl bg-[#1d1912] border-2 border-[#d4a359]/60 rounded-2xl p-3 sm:p-4 md:p-6 shadow-2xl text-[#faf4e6] max-h-[92dvh] overflow-y-auto touch-scroll"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#d4a359]/25">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-[#fde047]">
              Máquina Clasificadora de Semillas
            </h2>
            <p className="text-xs md:text-sm text-[#cfc3aa]">
              Arrastra o selecciona las semillas hacia los tubos sagrados hasta formar exactamente {TARGET_TOTAL}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              data-testid="machine-total-readout"
              className="px-3 py-1.5 rounded-xl bg-[#2a2318] border border-[#d4a359]/40 font-display text-lg font-bold text-[#fde047] tabular-nums"
            >
              Total: {machineTotal} / {TARGET_TOTAL}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-[#2f271b] hover:bg-[#3f3425] text-sm font-medium text-[#e7decb] cursor-pointer"
            >
              Volver al vivero
            </button>
          </div>
        </div>

        {/* Max & Nala Dynamic Celebration / Encouraging Guide Banner */}
        <div className="mt-4 flex items-center gap-3.5 p-3 rounded-xl bg-[#282117] border border-[#d4a359]/30">
          <CharacterAvatar
            speaker={activeHint ? 'nala' : machine.feedbackSpeaker}
            expression={
              activeHint
                ? activeHint.expression
                : machine.unlocked
                  ? 'emocionada'
                  : machine.feedbackExpression
            }
            portraits={portraits}
            size="md"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-semibold ${
                  (activeHint ? 'nala' : machine.feedbackSpeaker) === 'max'
                    ? 'text-[#fbbf24]'
                    : 'text-[#e899dc]'
                }`}
              >
                {(activeHint ? 'nala' : machine.feedbackSpeaker) === 'max' ? 'Max' : 'Nala'}
                {machine.hintStep > 0 ? ` · Pista ${machine.hintStep} de 3` : ''}
              </span>
              <button
                type="button"
                onClick={onReplayFeedbackVoice}
                aria-label="Escuchar voz"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#352b1d] hover:bg-[#463826] text-[11px] text-[#f4e7cb] cursor-pointer"
              >
                <Volume2 className="w-3 h-3" />
                <span>Escuchar</span>
              </button>
            </div>
            <p className="text-sm text-[#faf4e6] leading-snug mt-0.5">
              {activeHint ? activeHint.text : machine.feedbackText}
            </p>
          </div>
        </div>

        {/* Three Sacred Glass Tubes: C, D, U */}
        <div className="mt-3 sm:mt-4 grid grid-cols-3 gap-1.5 sm:gap-3 md:gap-5">
          {/* Tube C - Centenas */}
          <div
            ref={tubeCRef}
            data-testid="tube-C"
            onClick={() => {
              if (selectedItem) {
                onPlaceSeed(selectedItem.source, selectedItem.kind, 'C');
                setSelectedItem(null);
              }
            }}
            className={`rounded-2xl p-2 sm:p-3 md:p-4 border-2 transition-colors flex flex-col items-center cursor-pointer ${
              hoverTube === 'C'
                ? 'border-[#f59e0b] bg-[#332713]'
                : 'border-[#d4a359]/45 bg-[#241f16]'
            }`}
          >
            <div className="text-center">
              <span className="font-display text-lg sm:text-xl font-bold text-[#f59e0b]">C</span>
              <span className="block text-[10px] sm:text-xs text-[#cfc3aa]">Centenas (×100)</span>
            </div>

            <div className="my-2 sm:my-3 w-full h-24 sm:h-36 rounded-xl bg-[#141711] border border-[#f59e0b]/40 p-1.5 sm:p-2 flex flex-wrap items-center justify-center content-end gap-1 sm:gap-1.5 overflow-hidden">
              {Array.from({ length: machine.tubeC }).map((_, i) => (
                <div key={i} className="p-1 sm:p-1.5 rounded-lg bg-[#3b290d] border border-[#f59e0b]/60">
                  <SeedSvgIcon kind="hundred" className="w-6 h-6 sm:w-8 sm:h-8" />
                </div>
              ))}
              {machine.tubeC === 0 && (
                <span className="text-[10px] sm:text-xs text-[#7c725e] text-center">Flor Centena</span>
              )}
            </div>

            <div
              data-testid="tube-C-count"
              className="w-full py-1 sm:py-1.5 rounded-lg bg-[#18140e] text-center font-display text-xl sm:text-2xl font-bold text-[#f59e0b] tabular-nums"
            >
              {machine.tubeC}
            </div>

            {machine.tubeC > 0 && !machine.unlocked && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUngroupHundred();
                }}
                className="mt-2 px-2.5 py-1 rounded-lg bg-[#352b1c] hover:bg-[#463824] text-xs text-[#fde047] cursor-pointer"
              >
                Desagrupar 1 → 10D
              </button>
            )}
          </div>

          {/* Tube D - Decenas */}
          <div
            ref={tubeDRef}
            data-testid="tube-D"
            onClick={() => {
              if (selectedItem) {
                onPlaceSeed(selectedItem.source, selectedItem.kind, 'D');
                setSelectedItem(null);
              }
            }}
            className={`rounded-2xl p-2 sm:p-3 md:p-4 border-2 transition-colors flex flex-col items-center cursor-pointer ${
              machine.isCreakingD ? 'animate-tube-creak border-[#fbbf24]' : ''
            } ${
              hoverTube === 'D'
                ? 'border-[#10b981] bg-[#142c22]'
                : 'border-[#10b981]/45 bg-[#241f16]'
            }`}
          >
            <div className="text-center">
              <span className="font-display text-lg sm:text-xl font-bold text-[#34d399]">D</span>
              <span className="block text-[10px] sm:text-xs text-[#cfc3aa]">Decenas (×10)</span>
            </div>

            <div className="my-2 sm:my-3 w-full h-24 sm:h-36 rounded-xl bg-[#141711] border border-[#10b981]/40 p-1.5 sm:p-2 flex flex-wrap items-end justify-center content-end gap-1 overflow-y-auto">
              {Array.from({ length: machine.tubeD }).map((_, i) => (
                <div key={i} className="p-0.5 sm:p-1 rounded-md bg-[#0f3324] border border-[#10b981]/50">
                  <SeedSvgIcon kind="ten" className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
              ))}
              {machine.tubeD === 0 && (
                <span className="text-[10px] sm:text-xs text-[#7c725e] text-center">Brotes</span>
              )}
            </div>

            <div
              data-testid="tube-D-count"
              className="w-full py-1 sm:py-1.5 rounded-lg bg-[#18140e] text-center font-display text-xl sm:text-2xl font-bold text-[#34d399] tabular-nums"
            >
              {machine.tubeD}
            </div>

            {machine.tubeD >= 10 && !machine.unlocked && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFuseTens();
                }}
                className="mt-2 px-2.5 py-1 rounded-lg bg-[#10b981] hover:bg-[#34d399] text-xs font-bold text-[#0c1c14] cursor-pointer"
              >
                Fusionar 10 → 1 Centena
              </button>
            )}
          </div>

          {/* Tube U - Unidades */}
          <div
            ref={tubeURef}
            data-testid="tube-U"
            onClick={() => {
              if (selectedItem) {
                onPlaceSeed(selectedItem.source, selectedItem.kind, 'U');
                setSelectedItem(null);
              }
            }}
            className={`rounded-2xl p-2 sm:p-3 md:p-4 border-2 transition-colors flex flex-col items-center cursor-pointer ${
              machine.isCreakingU ? 'animate-tube-creak border-[#ef4444]' : ''
            } ${
              hoverTube === 'U'
                ? 'border-[#fbbf24] bg-[#332a15]'
                : 'border-[#fbbf24]/45 bg-[#241f16]'
            }`}
          >
            <div className="text-center">
              <span className="font-display text-lg sm:text-xl font-bold text-[#fbbf24]">U</span>
              <span className="block text-[10px] sm:text-xs text-[#cfc3aa]">Unidades (×1)</span>
            </div>

            <div className="my-2 sm:my-3 w-full h-24 sm:h-36 rounded-xl bg-[#141711] border border-[#fbbf24]/40 p-1.5 sm:p-2 flex flex-wrap items-end justify-center content-end gap-1 overflow-y-auto">
              {Array.from({ length: machine.tubeU }).map((_, i) => {
                const isHighlighted = machine.highlightTenInU && i < 10;
                return (
                  <div
                    key={i}
                    className={`p-0.5 rounded-md border ${
                      isHighlighted
                        ? 'bg-[#78350f] border-[#fde047] scale-105'
                        : 'bg-[#2e2412] border-[#fbbf24]/40'
                    }`}
                  >
                    <SeedSvgIcon kind="unit" className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                );
              })}
              {machine.tubeU === 0 && (
                <span className="text-[10px] sm:text-xs text-[#7c725e] text-center">Sueltas</span>
              )}
            </div>

            <div
              data-testid="tube-U-count"
              className="w-full py-1 sm:py-1.5 rounded-lg bg-[#18140e] text-center font-display text-xl sm:text-2xl font-bold text-[#fbbf24] tabular-nums"
            >
              {machine.tubeU}
            </div>

            {machine.tubeU >= 10 && !machine.unlocked && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFuseUnits();
                }}
                className="mt-2 px-2.5 py-1 rounded-lg bg-[#fbbf24] hover:bg-[#fde047] text-xs font-bold text-[#1c1408] cursor-pointer"
              >
                Fusionar 10 → 1 Decena
              </button>
            )}
          </div>
        </div>

        {/* Floating Paw Output + Floating Collection Tray */}
        <div className="mt-4 p-3.5 rounded-2xl bg-[#262016] border border-[#d4a359]/35">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#d4a359]">
              Bandeja Flotante de Recolección ({trayRemaining} por acomodar)
            </span>
            {selectedItem && (
              <span className="text-xs text-[#fde047]">
                Semilla seleccionada: ahora toca el tubo C, D o U para colocarla
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {/* Floating Brote de Decena on Max's paw */}
            {machine.floatingTen > 0 && (
              <button
                type="button"
                data-testid="floating-brote-btn"
                onPointerDown={(e) => startDrag(e, 'floatingTen', 'ten')}
                onClick={() => setSelectedItem({ source: 'floatingTen', kind: 'ten' })}
                className={`px-3.5 py-2 rounded-xl border-2 flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                  selectedItem?.source === 'floatingTen'
                    ? 'border-[#fde047] bg-[#133828]'
                    : 'border-[#34d399] bg-[#0f291e]'
                }`}
              >
                <SeedSvgIcon kind="ten" className="w-6 h-6" />
                <span className="text-xs font-bold text-[#a7f3d0] tabular-nums">
                  Brote sobre pata de Max ({machine.floatingTen}) → Tubo D
                </span>
              </button>
            )}

            {/* Floating Flor de Centena */}
            {machine.floatingHundred > 0 && (
              <button
                type="button"
                data-testid="floating-flor-btn"
                onPointerDown={(e) => startDrag(e, 'floatingHundred', 'hundred')}
                onClick={() => setSelectedItem({ source: 'floatingHundred', kind: 'hundred' })}
                className={`px-3.5 py-2 rounded-xl border-2 flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                  selectedItem?.source === 'floatingHundred'
                    ? 'border-[#fde047] bg-[#3d280b]'
                    : 'border-[#f59e0b] bg-[#2e1e08]'
                }`}
              >
                <SeedSvgIcon kind="hundred" className="w-6 h-6" />
                <span className="text-xs font-bold text-[#fde68a] tabular-nums">
                  Flor de Centena lista ({machine.floatingHundred}) → Tubo C
                </span>
              </button>
            )}

            {/* Tray Hundred Seeds */}
            {machine.trayHundreds > 0 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="tray-hundred-btn"
                  onPointerDown={(e) => startDrag(e, 'tray', 'hundred')}
                  onClick={() => setSelectedItem({ source: 'tray', kind: 'hundred' })}
                  className={`px-3 py-2 rounded-xl border-2 flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                    selectedItem?.source === 'tray' && selectedItem.kind === 'hundred'
                      ? 'border-[#fde047] bg-[#3a280b]'
                      : 'border-[#f59e0b]/60 bg-[#2a2012]'
                  }`}
                >
                  <SeedSvgIcon kind="hundred" className="w-6 h-6" />
                  <span className="text-sm font-semibold tabular-nums">
                    Flor Centena (100) × {machine.trayHundreds}
                  </span>
                </button>

                {!machine.unlocked && (
                  <button
                    type="button"
                    onClick={onUngroupHundred}
                    className="px-2.5 py-2 rounded-xl bg-[#31291b] hover:bg-[#413624] text-xs text-[#e7decb] cursor-pointer"
                  >
                    Abrir en 10D
                  </button>
                )}
              </div>
            )}

            {/* Tray Ten Seeds */}
            {machine.trayTens > 0 && (
              <button
                type="button"
                data-testid="tray-ten-btn"
                onPointerDown={(e) => startDrag(e, 'tray', 'ten')}
                onClick={() => setSelectedItem({ source: 'tray', kind: 'ten' })}
                className={`px-3 py-2 rounded-xl border-2 flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                  selectedItem?.source === 'tray' && selectedItem.kind === 'ten'
                    ? 'border-[#fde047] bg-[#123324]'
                    : 'border-[#10b981]/60 bg-[#1a261d]'
                }`}
              >
                <SeedSvgIcon kind="ten" className="w-6 h-6" />
                <span className="text-sm font-semibold tabular-nums">
                  Brote Decena (10) × {machine.trayTens}
                </span>
              </button>
            )}

            {/* Tray Unit Seeds */}
            {machine.trayUnits > 0 && (
              <button
                type="button"
                data-testid="tray-unit-btn"
                onPointerDown={(e) => startDrag(e, 'tray', 'unit')}
                onClick={() => setSelectedItem({ source: 'tray', kind: 'unit' })}
                className={`px-3 py-2 rounded-xl border-2 flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                  selectedItem?.source === 'tray' && selectedItem.kind === 'unit'
                    ? 'border-[#fde047] bg-[#3b2e13]'
                    : 'border-[#fbbf24]/60 bg-[#2a2415]'
                }`}
              >
                <SeedSvgIcon kind="unit" className="w-6 h-6" />
                <span className="text-sm font-semibold tabular-nums">
                  Semilla Suelta (1) × {machine.trayUnits}
                </span>
              </button>
            )}

            {trayRemaining === 0 && machine.floatingTen === 0 && machine.floatingHundred === 0 && (
              <span className="text-xs text-[#bcae94]">
                Bandeja vacía · Revisa la agrupación en los tubos C, D y U.
              </span>
            )}
          </div>
        </div>

        {/* Bottom Action Row */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          {machine.unlocked ? (
            <button
              type="button"
              data-testid="proceed-to-gate-btn"
              onClick={onProceedToGate}
              className="px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#34d399] text-[#091911] font-bold text-sm shadow-lg cursor-pointer"
            >
              Recibir Insignia y Abrir Portón
            </button>
          ) : (
            <button
              type="button"
              data-testid="verify-machine-btn"
              onClick={onVerify}
              className="px-5 py-2.5 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-sm shadow-lg cursor-pointer"
            >
              Comprobar Máquina
            </button>
          )}
        </div>
      </div>

      {/* Dragged Seed Ghost */}
      {drag && (
        <div
          style={{ transform: `translate(${drag.x - 20}px, ${drag.y - 20}px)` }}
          className="fixed top-0 left-0 z-50 pointer-events-none p-2 rounded-full bg-[#18150f]/95 border-2 border-[#fde047] shadow-2xl"
        >
          <SeedSvgIcon kind={drag.kind} className="w-7 h-7" />
        </div>
      )}
    </div>
  );
}
