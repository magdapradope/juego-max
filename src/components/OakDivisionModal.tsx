import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Scissors,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  computeBeamSegments,
  evaluateCutSegments,
  formatUnits,
  getOakStation,
  OAK_STATIONS,
} from '../game/level5Rules';
import type { PortraitMap } from '../game/portraitCropping';
import type { OakRoundId, OakState } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';

interface OakDivisionModalProps {
  oak: OakState;
  portraits: PortraitMap;
  onSelectRound: (roundId: OakRoundId) => void;
  onToggleCutMark: (mark: number) => void;
  onMoveCutMark: (fromMark: number, toMark: number) => void;
  onClearCutMarks: () => void;
  onPerformSawCut: () => void;
  onRestoreBeam: () => void;
  onPickupPieces: () => void;
  onRequestHint: () => void;
  onReplayVoice: () => void;
  onClose: () => void;
}

export function MagicSawBladeSvg({
  className = 'w-8 h-8',
  cutting = false,
}: {
  className?: string;
  cutting?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 44"
      className={`${className} ${cutting ? 'animate-bounce' : ''}`}
      aria-hidden="true"
    >
      {/* Silver blade with emerald-gold glow */}
      <path
        d="M22 14 L58 18 L54 27 L49 24 L45 28 L41 24 L37 28 L33 24 L29 28 L25 24 L22 27 Z"
        fill="#e2e8f0"
        stroke="#10b981"
        strokeWidth="1.6"
      />
      <line x1="23" y1="16.5" x2="56" y2="19.5" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
      {/* Wooden handle with gold ornaments & emerald gems */}
      <rect x="4" y="10" width="19" height="19" rx="5" fill="#8c4a20" stroke="#fbbf24" strokeWidth="2" />
      <rect x="8" y="15" width="7" height="9" rx="2.5" fill="#1c150e" />
      <circle cx="19" cy="15" r="2.6" fill="#34d399" stroke="#ecfdf5" strokeWidth="0.9" />
      <circle cx="19" cy="24" r="2.2" fill="#34d399" stroke="#ecfdf5" strokeWidth="0.9" />
      {/* Luminous magic sparks */}
      <circle cx="48" cy="10" r="2.2" fill="#fde047" />
      <circle cx="56" cy="12" r="1.6" fill="#34d399" />
      <circle cx="38" cy="9" r="1.5" fill="#6ee7b7" />
    </svg>
  );
}

export function OakDivisionModal({
  oak,
  portraits,
  onSelectRound,
  onToggleCutMark,
  onMoveCutMark,
  onClearCutMarks,
  onPerformSawCut,
  onRestoreBeam,
  onPickupPieces,
  onRequestHint,
  onReplayVoice,
  onClose,
}: OakDivisionModalProps) {
  const [isSwiping, setIsSwiping] = useState(false);
  const [sawAnimating, setSawAnimating] = useState(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const roundId = oak.activeRoundId;
  const spec = getOakStation(roundId);
  const round = oak.rounds[roundId];
  const plannedSegments = computeBeamSegments(spec.beamLength, round.cutMarks);
  const plannedEval = evaluateCutSegments(spec, plannedSegments);
  const actualEval = round.hasCut
    ? evaluateCutSegments(
        spec,
        round.pieces.map((p) => p.length),
      )
    : null;

  const installedCount = round.installedSlots.filter((s) => s !== null).length;
  const workbenchCount = round.pieces.filter((p) => p.status === 'workbench').length;
  const carryingHere =
    oak.carryingCount > 0 && oak.activeRoundId === roundId ? oak.carryingCount : 0;

  useEffect(() => {
    if (round.sawAnimationSeq <= 0) return;
    setSawAnimating(true);
    const t = window.setTimeout(() => setSawAnimating(false), 680);
    return () => window.clearTimeout(t);
  }, [round.sawAnimationSeq]);

  const triggerCutWithSwipeCheck = () => {
    if (round.completed || round.hasCut) return;
    onPerformSawCut();
  };

  const indicatorStyle =
    oak.sawIndicator === 'green'
      ? 'bg-[#064e3b] border-[#34d399] text-[#a7f3d0]'
      : oak.sawIndicator === 'amber'
        ? 'bg-[#451a03] border-[#fbbf24] text-[#fde68a]'
        : 'bg-[#172536] border-[#38bdf8]/60 text-[#bae6fd]';

  const indicatorLabel =
    oak.sawIndicator === 'green'
      ? 'Sierra Mágica Verde · ¡Medidas exactas!'
      : oak.sawIndicator === 'amber'
        ? 'Sierra Ámbar · Revisa las medidas'
        : 'Sierra Lista · Marca los cortes en la regla';

  const handleRoundTab = (id: OakRoundId) => {
    onSelectRound(id);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2.5 sm:p-4 bg-[#120d08]/84">
      <div
        role="dialog"
        aria-label={`Taller de Carpintería Mágica: ${spec.familyName}`}
        data-testid="oak-division-modal"
        className="w-full max-w-4xl max-h-[93dvh] overflow-y-auto touch-scroll rounded-2xl border-2 border-[#d4a359]/80 bg-[#1c150e] text-[#faf4e6] shadow-2xl p-3.5 sm:p-5"
      >
        {/* Header: Simba Avatar, Feedback, Saw Indicator & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#d4a359]/25">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <CharacterAvatar
              speaker={oak.feedbackSpeaker}
              expression={oak.feedbackExpression}
              portraits={portraits}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
                  {spec.zoneLabel}
                </span>
                <span
                  data-testid="oak-saw-indicator"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${indicatorStyle}`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{indicatorLabel}</span>
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#fde047] leading-tight mt-0.5">
                {spec.familyName} · Viga de {formatUnits(spec.beamLength)} para {spec.requiredPieces}{' '}
                {spec.refugePlural}
              </h2>
              <p
                data-testid="oak-feedback-text"
                className="text-xs sm:text-sm text-[#e7decb] mt-0.5 leading-snug"
              >
                {oak.feedbackText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="oak-replay-voice-btn"
              onClick={onReplayVoice}
              aria-label="Escuchar voz"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2a2117] hover:bg-[#3a2d1f] border border-[#fbbf24]/50 text-xs sm:text-sm font-semibold text-[#fde68a] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Escuchar voz</span>
            </button>

            <button
              type="button"
              data-testid="close-oak-modal-btn"
              onClick={onClose}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#272018] hover:bg-[#382e23] border border-[#d4a359]/45 text-xs sm:text-sm font-semibold text-[#faf4e6] cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Volver al taller</span>
            </button>
          </div>
        </div>

        {/* Floor Tabs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {OAK_STATIONS.map((s) => {
            const st = oak.rounds[s.id];
            const active = s.id === roundId;
            return (
              <button
                key={s.id}
                type="button"
                disabled={!st.unlocked && !st.completed}
                onClick={() => handleRoundTab(s.id)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#3b2b15] border-[#fbbf24] text-[#fde047]'
                    : st.completed
                      ? 'bg-[#0b2a1f] border-[#34d399]/60 text-[#a7f3d0] cursor-pointer'
                      : st.unlocked
                        ? 'bg-[#251d14] border-[#d4a359]/40 text-[#e7decb] hover:border-[#fbbf24] cursor-pointer'
                        : 'bg-[#17130f] border-[#3f362b] text-[#78716c] cursor-not-allowed opacity-65'
                }`}
              >
                {st.completed && <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />}
                <span>
                  Planta {s.floor}: {formatUnits(s.beamLength)} ÷ {s.requiredPieces}
                </span>
              </button>
            );
          })}
        </div>

        {/* Carpentry Workbench & Ruler Area */}
        <div className="mt-3 rounded-2xl bg-[#271e14] border border-[#d4a359]/50 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <MagicSawBladeSvg className="w-10 h-7 shrink-0" cutting={sawAnimating} />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
                  Mesa de Carpintería · Regla Mágica (0 a {spec.beamLength} unidades)
                </div>
                <div className="text-[11px] text-[#cbbd9f]">
                  {round.hasCut
                    ? 'La viga fue cortada en piezas físicas. Puedes recogerlas o restaurar la viga para probar otra medida.'
                    : 'Toca las líneas verticales de la regla para colocar marcas de corte. Luego pulsa Cortar o desliza sobre la madera.'}
                </div>
              </div>
            </div>

            {!round.hasCut && !round.completed && round.cutMarks.length > 0 && (
              <button
                type="button"
                data-testid="oak-clear-marks-btn"
                onClick={onClearCutMarks}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#332619] hover:bg-[#453322] border border-[#d4a359]/40 text-[11px] font-semibold text-[#fde68a] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar marcas</span>
              </button>
            )}
          </div>

          {/* Interactive Beam & Ruler */}
          {!round.hasCut ? (
            <div
              className="rounded-xl bg-[#140f0a] border border-[#d4a359]/35 p-3 select-none"
              onPointerDown={(e) => {
                if (round.completed || round.cutMarks.length === 0) return;
                setIsSwiping(true);
                swipeStartRef.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                if (!isSwiping || !swipeStartRef.current) return;
                const dist = Math.hypot(
                  e.clientX - swipeStartRef.current.x,
                  e.clientY - swipeStartRef.current.y,
                );
                if (dist > 46 && round.cutMarks.length > 0) {
                  setIsSwiping(false);
                  swipeStartRef.current = null;
                  triggerCutWithSwipeCheck();
                }
              }}
              onPointerUp={() => {
                setIsSwiping(false);
                swipeStartRef.current = null;
              }}
              onPointerCancel={() => {
                setIsSwiping(false);
                swipeStartRef.current = null;
              }}
            >
              {/* Whole Wooden Beam + Cut Mark Toggles */}
              <div className="relative pt-2 pb-1">
                <div
                  className="grid gap-0 rounded-xl overflow-hidden border-2 border-[#b45309] bg-gradient-to-b from-[#e0a252] via-[#c78033] to-[#9a571c] shadow-inner h-14 sm:h-16"
                  style={{
                    gridTemplateColumns: `repeat(${spec.beamLength}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: spec.beamLength }).map((_, unitIdx) => (
                    <div
                      key={unitIdx}
                      className="relative border-r border-[#78350f]/45 last:border-r-0 flex items-end justify-center pb-1"
                    >
                      <span className="text-[10px] font-bold text-[#3e1e08]/80 tabular-nums">
                        {unitIdx + 1}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Clickable boundary cut ticks 1..beamLength-1 */}
                <div className="relative h-10 mt-1">
                  {Array.from({ length: spec.beamLength - 1 }).map((_, i) => {
                    const mark = i + 1;
                    const pct = (mark / spec.beamLength) * 100;
                    const active = round.cutMarks.includes(mark);
                    const isGuideDot =
                      round.showEqualSpacingGuide &&
                      mark % spec.expectedPieceLength === 0 &&
                      mark <= spec.expectedPieceLength * spec.requiredPieces;

                    return (
                      <button
                        key={mark}
                        type="button"
                        data-testid={`oak-mark-btn-${mark}`}
                        disabled={round.completed}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleCutMark(mark);
                        }}
                        aria-label={`Marca en unidad ${mark}`}
                        aria-pressed={active}
                        style={{ left: `${pct}%` }}
                        className={`absolute -translate-x-1/2 top-0 flex flex-col items-center cursor-pointer group ${
                          active ? 'z-20' : 'z-10'
                        }`}
                      >
                        {/* Dashed vertical guide line over the beam */}
                        <span
                          className={`block w-0.5 -mt-16 h-16 transition-all ${
                            active
                              ? 'bg-[#34d399] shadow-[0_0_8px_#34d399]'
                              : 'bg-transparent group-hover:bg-[#fde047]/65'
                          }`}
                        />
                        <span
                          className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg border flex items-center justify-center text-[10px] sm:text-xs font-extrabold tabular-nums transition-transform ${
                            active
                              ? 'bg-[#10b981] border-[#ecfdf5] text-[#052e16] scale-110 shadow-md'
                              : isGuideDot
                                ? 'bg-[#1e3a2f] border-[#34d399] text-[#6ee7b7] animate-pulse'
                                : 'bg-[#251d14] border-[#d4a359]/45 text-[#cbbd9f] group-hover:border-[#fde047] group-hover:text-[#fde047]'
                          }`}
                        >
                          {active ? <Scissors className="w-3.5 h-3.5" /> : mark}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Placed Cut Marks Fine-Tune Row */}
              {round.cutMarks.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#d4a359]/20 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-[#fde047]">Marcas colocadas:</span>
                  {round.cutMarks.map((mark) => (
                    <div
                      key={mark}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#102b21] border border-[#34d399]/60 text-xs font-bold text-[#a7f3d0]"
                    >
                      <button
                        type="button"
                        aria-label={`Mover marca ${mark} a la izquierda`}
                        disabled={mark <= 1 || round.cutMarks.includes(mark - 1)}
                        onClick={() => onMoveCutMark(mark, mark - 1)}
                        className="p-0.5 rounded hover:bg-[#1b4332] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="tabular-nums px-1">{formatUnits(mark)}</span>
                      <button
                        type="button"
                        aria-label={`Mover marca ${mark} a la derecha`}
                        disabled={mark >= spec.beamLength - 1 || round.cutMarks.includes(mark + 1)}
                        onClick={() => onMoveCutMark(mark, mark + 1)}
                        className="p-0.5 rounded hover:bg-[#1b4332] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Hint 2 Segment Comparison Preview */}
              {(round.highlightRulerComparison || round.cutMarks.length > 0) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-[#cbbd9f] font-semibold">Vista previa al cortar:</span>
                  {plannedSegments.map((len, idx) => (
                    <span
                      key={idx}
                      className={`px-2 py-0.5 rounded-lg border font-bold tabular-nums ${
                        plannedEval.validForRefuges
                          ? 'bg-[#0b2a1f] border-[#34d399]/65 text-[#a7f3d0]'
                          : 'bg-[#2a1f13] border-[#d4a359]/45 text-[#fde68a]'
                      }`}
                    >
                      {formatUnits(len)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Physically Separated Beam Pieces After Saw Cut */
            <div
              data-testid="oak-cut-pieces-row"
              className="rounded-xl bg-[#140f0a] border border-[#d4a359]/35 p-3 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                {round.pieces.map((piece, idx) => {
                  const isUnequal = round.unequalPieceIndices.includes(idx);
                  const isRemainderPiece =
                    spec.expectedRemainder > 0 &&
                    actualEval?.validForRefuges &&
                    piece.length === spec.expectedRemainder;
                  const statusLabel =
                    piece.status === 'installed'
                      ? 'Instalada ✓'
                      : piece.status === 'pantry'
                        ? 'En Despensa ✓'
                        : piece.status === 'carrying'
                          ? 'Llevando Max'
                          : isRemainderPiece
                            ? 'Sobrante en mesa'
                            : 'En mesa';

                  return (
                    <div
                      key={piece.id}
                      data-testid={`oak-piece-${idx}`}
                      style={{ flexGrow: piece.length, flexBasis: `${Math.max(piece.length * 26, 144)}px` }}
                      className={`min-w-[144px] rounded-xl border-2 p-2.5 transition-all ${
                        piece.status === 'installed' || piece.status === 'pantry'
                          ? 'bg-[#0b2a1f] border-[#34d399]'
                          : isRemainderPiece
                            ? 'bg-[#0f2f28] border-[#6ee7b7]'
                            : isUnequal
                              ? 'bg-[#451a03] border-[#f59e0b]'
                              : 'bg-gradient-to-b from-[#d99b43] to-[#9a571c] border-[#fde047]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`text-sm font-extrabold tabular-nums whitespace-nowrap ${
                            piece.status === 'installed' ||
                            piece.status === 'pantry' ||
                            isRemainderPiece ||
                            isUnequal
                              ? 'text-[#faf4e6]'
                              : 'text-[#241307]'
                          }`}
                        >
                          {formatUnits(piece.length)}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                            piece.status === 'installed' || piece.status === 'pantry'
                              ? 'bg-[#10b981] text-[#052e16]'
                              : isRemainderPiece
                                ? 'bg-[#34d399] text-[#052e16]'
                                : isUnequal
                                  ? 'bg-[#f59e0b] text-[#181209]'
                                  : 'bg-[#1c150e]/85 text-[#fde047]'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                      {/* Unit notch visualization */}
                      <div className="mt-1.5 flex gap-0.5">
                        {Array.from({ length: piece.length }).map((_, u) => (
                          <span
                            key={u}
                            className={`h-1.5 flex-1 rounded-xs ${
                              piece.status === 'installed' || piece.status === 'pantry'
                                ? 'bg-[#34d399]/75'
                                : isUnequal
                                  ? 'bg-[#fbbf24]/80'
                                  : 'bg-[#3e1e08]/55'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Refuge Repair Progress & Floor 4 Pantry Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#d4a359]/20 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-[#fde047]">
                    {spec.refugePlural} reconstruidas: {installedCount}/{spec.requiredPieces}
                  </span>
                  {round.installedSlots.map((slot, sIdx) => (
                    <span
                      key={sIdx}
                      className={`px-2 py-0.5 rounded-md border font-bold tabular-nums ${
                        slot !== null
                          ? 'bg-[#0b2a1f] border-[#34d399] text-[#a7f3d0]'
                          : 'bg-[#211912] border-[#d4a359]/35 text-[#8c7e66]'
                      }`}
                    >
                      {slot !== null ? `${formatUnits(slot)} ✓` : 'Vacía'}
                    </span>
                  ))}
                </div>

                {roundId === 4 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0f2b22] border border-[#34d399]/60 text-[#6ee7b7] font-bold">
                    <Archive className="w-3.5 h-3.5" />
                    <span>Despensa Comunitaria: {round.pantryStoredUnits} / 2 unidades</span>
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Equation Summary + Action Buttons */}
        <div className="mt-4 pt-3 border-t border-[#d4a359]/25 flex flex-wrap items-center justify-between gap-3">
          <div className="px-3 py-2 rounded-xl bg-[#140f0a] border border-[#d4a359]/35 text-xs sm:text-sm font-bold text-[#fde047] tabular-nums">
            {round.completed ? (
              <span>
                {spec.beamLength} ÷ {spec.requiredPieces} = {formatUnits(spec.expectedPieceLength)}
                {spec.expectedRemainder > 0
                  ? ` · Sobrante (Despensa): ${formatUnits(round.pantryStoredUnits)}`
                  : ' · Cortes iguales exactos'}
              </span>
            ) : round.hasCut ? (
              <span>
                Piezas cortadas: {round.pieces.map((p) => formatUnits(p.length)).join(' + ')}
              </span>
            ) : (
              <span>
                Meta: cortar {formatUnits(spec.beamLength)} en {spec.requiredPieces} piezas iguales
                {spec.expectedRemainder > 0 ? ' (y guardar lo que sobre)' : ''}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!round.completed && (
              <button
                type="button"
                data-testid="oak-hint-btn"
                onClick={onRequestHint}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#272017] hover:bg-[#382e21] border border-[#fbbf24]/55 text-xs sm:text-sm font-semibold text-[#fde047] cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Preguntar a Simba · Pista ({round.hintStep}/3)</span>
              </button>
            )}

            {!round.completed && !round.hasCut && (
              <button
                type="button"
                data-testid="oak-saw-cut-btn"
                onClick={triggerCutWithSwipeCheck}
                className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#10b981] hover:bg-[#34d399] text-[#052e16] font-bold text-xs sm:text-sm shadow-lg cursor-pointer"
              >
                <Scissors className="w-4 h-4" />
                <span>Cortar con Sierra Mágica</span>
              </button>
            )}

            {!round.completed && round.hasCut && (
              <>
                <button
                  type="button"
                  data-testid="oak-restore-beam-btn"
                  onClick={onRestoreBeam}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3a2815] hover:bg-[#4d351d] border border-[#fbbf24]/60 text-[#fde68a] font-bold text-xs sm:text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restaurar Viga</span>
                </button>

                {workbenchCount > 0 && carryingHere === 0 && (
                  <button
                    type="button"
                    data-testid="oak-pickup-pieces-btn"
                    onClick={onPickupPieces}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#fbbf24] hover:bg-[#fde047] text-[#181209] font-bold text-xs sm:text-sm shadow-lg cursor-pointer"
                  >
                    {round.phase === 'remainder_pickup'
                      ? 'Recoger madera sobrante (2 unidades)'
                      : 'Recoger piezas e instalar en 3D'}
                  </button>
                )}

                {carryingHere > 0 && (
                  <button
                    type="button"
                    data-testid="oak-go-install-btn"
                    onClick={onClose}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#10b981] hover:bg-[#34d399] text-[#052e16] font-bold text-xs sm:text-sm shadow-lg cursor-pointer"
                  >
                    Ir a instalar en 3D ({carryingHere} pzas)
                  </button>
                )}
              </>
            )}

            {round.completed && (
              <button
                type="button"
                data-testid="oak-continue-btn"
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#fbbf24] hover:bg-[#fde047] text-[#181209] font-bold text-xs sm:text-sm shadow-lg cursor-pointer"
              >
                {roundId < 4
                  ? '¡Subir al montacargas!'
                  : 'Ir a Puerta del Árbol Milenario'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
