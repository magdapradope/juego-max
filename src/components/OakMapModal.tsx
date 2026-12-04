import { X } from 'lucide-react';
import { formatUnits, OAK_STATIONS } from '../game/level5Rules';
import type { HudSnapshot } from '../game/types';

interface OakMapModalProps {
  hud: HudSnapshot;
  onClose: () => void;
}

export function OakMapModal({ hud, onClose }: OakMapModalProps) {
  const currentFloor = hud.oakFloor ?? 1;
  const done = hud.oakRoundsDone ?? [false, false, false, false];
  const elevs = hud.oakElevatorsUnlocked ?? [false, false, false];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-[#120d08]/82">
      <div
        role="dialog"
        aria-label="Mapa del Gran Refugio del Roble"
        data-testid="oak-map-modal"
        className="w-full max-w-2xl rounded-2xl border-2 border-[#d4a359]/80 bg-[#1c150e] text-[#faf4e6] shadow-2xl p-4 sm:p-6 max-h-[90dvh] overflow-y-auto touch-scroll"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#d4a359]/25">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24] block">
              Plano Vertical · 4 Plantas
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#fde047]">
              El Gran Refugio del Roble
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#272018] hover:bg-[#382e23] border border-[#d4a359]/45 text-xs sm:text-sm font-semibold text-[#faf4e6] cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Cerrar [Esc]</span>
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {[4, 3, 2, 1].map((floorNum) => {
            const st = OAK_STATIONS.find((s) => s.floor === floorNum)!;
            const isHere = currentFloor === floorNum;
            const completed = done[st.id - 1];
            const elevAboveUnlocked =
              floorNum === 1 ? elevs[0] : floorNum === 2 ? elevs[1] : floorNum === 3 ? elevs[2] : false;

            return (
              <div key={floorNum} className="space-y-1.5">
                {floorNum < 4 && (
                  <div className="flex items-center justify-center">
                    <span
                      className={`px-3 py-0.5 rounded-lg border text-[11px] font-bold ${
                        elevAboveUnlocked
                          ? 'bg-[#0b2a1f] border-[#34d399]/70 text-[#a7f3d0]'
                          : 'bg-[#261c12] border-[#d4a359]/35 text-[#cbbd9f]'
                      }`}
                    >
                      {elevAboveUnlocked
                        ? `↑↓ Montacargas ${floorNum} ↔ ${floorNum + 1} Activo`
                        : `Montacargas ${floorNum} ↔ ${floorNum + 1} (Completa Ronda ${floorNum})`}
                    </span>
                  </div>
                )}

                <div
                  className={`rounded-2xl border-2 p-3 flex flex-wrap items-center justify-between gap-2 ${
                    isHere
                      ? 'bg-[#2e2313] border-[#fde047]'
                      : completed
                        ? 'bg-[#0c271d] border-[#34d399]/60'
                        : 'bg-[#221a12] border-[#d4a359]/35'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                        Planta {floorNum}
                      </span>
                      {isHere && (
                        <span className="px-2 py-0.5 rounded-md bg-[#ef4444] text-white text-[10px] font-bold">
                          Max aquí
                        </span>
                      )}
                      {completed && (
                        <span className="px-2 py-0.5 rounded-md bg-[#10b981] text-[#052e16] text-[10px] font-bold">
                          ✓ Reparado
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#faf4e6] mt-0.5">
                      {st.familyName}
                    </h3>
                    <p className="text-xs text-[#cbbd9f]">
                      Viga de {formatUnits(st.beamLength)} ÷ {st.requiredPieces} {st.refugePlural}
                      {st.expectedRemainder > 0 ? ' + Despensa Comunitaria (sobran 2 unidades)' : ''}
                    </p>
                  </div>

                  {floorNum === 1 && (
                    <div
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${
                        hud.oakAllCompleted
                          ? 'bg-[#064e3b] border-[#34d399] text-[#a7f3d0]'
                          : 'bg-[#18120c] border-[#d4a359]/40 text-[#cbbd9f]'
                      }`}
                    >
                      Puerta del Árbol Milenario (Coloca Insignia)
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
