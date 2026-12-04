import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  Flashlight,
  Hammer,
  HelpCircle,
  KeyRound,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { PortraitMap } from '../game/portraitCropping';
import { computeTankTotals } from '../game/level3Rules';
import type { ExtractionTankState } from '../game/types';
import {
  CaveLightsVisualLegend,
  HundredCoreLightSvg,
  TenClusterLightSvg,
  UnitLightSvg,
} from './CaveLightsVisualGuide';
import { CharacterAvatar } from './CharacterAvatar';

interface ExtractionTankModalProps {
  tank: ExtractionTankState;
  portraits: PortraitMap;
  onRevealFrost: () => void;
  onAnswerUnderstandUnits: (canSubtractWithoutRegrouping: boolean) => void;
  onShatterTenBar: () => void;
  onShatterHundredBox: () => void;
  onExtract: (kind: 'U' | 'D' | 'C', amount?: number) => void;
  onReturnFromFunnel: (kind: 'U' | 'D' | 'C', amount?: number) => void;
  onSelectResultCol: (col: 'C' | 'D' | 'U') => void;
  onSetResultDigit: (digit: number, col?: 'C' | 'D' | 'U') => void;
  onClearResultDigit: (col?: 'C' | 'D' | 'U') => void;
  onSubmitVerification: () => void;
  onManualHint: () => void;
  onReplayVoice: () => void;
  onClose: () => void;
  onProceedToDoor: () => void;
}

interface ActiveDragState {
  kind: 'C' | 'D' | 'U';
  count: number;
  x: number;
  y: number;
  hoveredZone: 'anvil' | 'funnel' | null;
}

function CrystalUnitSvg({ className = 'w-5 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 28" className={className} aria-hidden="true">
      <polygon points="12,2 21,10 17,25 7,25 3,10" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.6" />
      <polygon points="12,4 16,11 12,22 8,11" fill="#bae6fd" fillOpacity="0.7" />
    </svg>
  );
}

function CrystalBarSvg({ className = 'w-6 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 32" className={className} aria-hidden="true">
      <rect x="6" y="3" width="16" height="26" rx="4" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.8" />
      <line x1="10" y1="9" x2="18" y2="9" stroke="#ecfdf5" strokeWidth="1.4" />
      <line x1="10" y1="16" x2="18" y2="16" stroke="#ecfdf5" strokeWidth="1.4" />
      <line x1="10" y1="23" x2="18" y2="23" stroke="#ecfdf5" strokeWidth="1.4" />
    </svg>
  );
}

function CrystalBoxSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect x="4" y="6" width="28" height="24" rx="5" fill="#d97706" stroke="#fde047" strokeWidth="2" />
      <polygon points="18,10 25,18 18,26 11,18" fill="#fef08a" stroke="#fffbeb" strokeWidth="1.2" />
    </svg>
  );
}

function LlaveDelDestelloSvg({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="flashKeyAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill="url(#flashKeyAura)" />
      {/* Crystal bow */}
      <polygon points="32,20 48,32 32,48 16,32" fill="#38bdf8" stroke="#fde047" strokeWidth="2.5" />
      <polygon points="32,26 40,33 32,41 24,33" fill="#e0f2fe" />
      {/* Golden shaft & teeth */}
      <rect x="42" y="31" width="38" height="8" rx="4" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.8" />
      <rect x="64" y="39" width="6" height="11" rx="2" fill="#fde047" />
      <rect x="73" y="39" width="6" height="8" rx="2" fill="#fde047" />
      {/* Spark stars */}
      <circle cx="22" cy="18" r="2.2" fill="#fde047" />
      <circle cx="76" cy="22" r="2.5" fill="#7dd3fc" />
      <circle cx="58" cy="64" r="2" fill="#34d399" />
    </svg>
  );
}

const STEP_LABELS: Record<ExtractionTankState['step'], string> = {
  illuminate: 'Paso 1 · Iluminar Escarcha',
  understand_u: 'Paso 2 · Observar Unidades',
  unbundle_d: 'Paso 3 · Transformar 1 Decena',
  extract_u: 'Paso 4 · Extraer Unidades',
  light_u: 'Luces de Unidades',
  unbundle_c: 'Paso 5 · Abrir 1 Centena',
  extract_d: 'Paso 6 · Extraer Decenas',
  light_d: 'Luces de Decenas',
  extract_c: 'Paso 7 · Extraer Centenas',
  light_c: 'Luces de Centenas',
  build_result: 'Paso 8 · Forjar Llave',
  complete: '¡Llave del Destello Forjada!',
};

const STATION_TITLES: Record<ExtractionTankState['activeStation'], string> = {
  station1: 'Máquina Central · Tanque de Energía',
  station2: 'Máquina Central · Tanque de Energía',
  station3: 'Máquina Central · Tanque de Energía',
  central: 'Máquina Central · Gran Tanque de Energía',
};

export function ExtractionTankModal({
  tank,
  portraits,
  onRevealFrost,
  onAnswerUnderstandUnits,
  onShatterTenBar,
  onShatterHundredBox,
  onExtract,
  onReturnFromFunnel,
  onSelectResultCol,
  onSetResultDigit,
  onClearResultDigit,
  onSubmitVerification,
  onManualHint,
  onReplayVoice,
  onClose,
  onProceedToDoor,
}: ExtractionTankModalProps) {
  const [beamPos, setBeamPos] = useState({ x: 50, y: 50 });
  const [selectedKind, setSelectedKind] = useState<'C' | 'D' | 'U' | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [dragState, setDragState] = useState<ActiveDragState | null>(null);
  const [shatterFlash, setShatterFlash] = useState<'D' | 'C' | null>(null);

  const prevUnbundledDRef = useRef(tank.unbundledDToU);
  const prevUnbundledCRef = useRef(tank.unbundledCToD);

  const { tankTotal, extractedTotal } = computeTankTotals(tank);
  const progressPct = Math.min(100, Math.round((extractedTotal / 275) * 100));

  useEffect(() => {
    if (!prevUnbundledDRef.current && tank.unbundledDToU) {
      setShatterFlash('D');
      setSelectedIndices([]);
      const t = window.setTimeout(() => setShatterFlash(null), 1100);
      prevUnbundledDRef.current = tank.unbundledDToU;
      return () => window.clearTimeout(t);
    }
    prevUnbundledDRef.current = tank.unbundledDToU;
  }, [tank.unbundledDToU]);

  useEffect(() => {
    if (!prevUnbundledCRef.current && tank.unbundledCToD) {
      setShatterFlash('C');
      setSelectedIndices([]);
      const t = window.setTimeout(() => setShatterFlash(null), 1100);
      prevUnbundledCRef.current = tank.unbundledCToD;
      return () => window.clearTimeout(t);
    }
    prevUnbundledCRef.current = tank.unbundledCToD;
  }, [tank.unbundledCToD]);

  // Clear stale selection whenever step or counts change
  useEffect(() => {
    setSelectedIndices([]);
    setSelectedKind(null);
  }, [tank.step, tank.tankC, tank.tankD, tank.tankU]);

  // Global pointer drag-and-drop tracking (mouse + touch)
  useEffect(() => {
    if (!dragState) return;

    const findZoneAt = (clientX: number, clientY: number): 'anvil' | 'funnel' | null => {
      const el = document.elementFromPoint(clientX, clientY);
      const zoneEl = el?.closest('[data-drop-zone]') as HTMLElement | null;
      const z = zoneEl?.dataset.dropZone;
      if (z === 'anvil' || z === 'funnel') return z;
      return null;
    };

    const handleMove = (e: PointerEvent) => {
      const hoveredZone = findZoneAt(e.clientX, e.clientY);
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              x: e.clientX,
              y: e.clientY,
              hoveredZone,
            }
          : null,
      );
    };

    const handleUp = (e: PointerEvent) => {
      const dropZone = findZoneAt(e.clientX, e.clientY);
      if (dropZone === 'anvil') {
        if (dragState.kind === 'D') onShatterTenBar();
        else if (dragState.kind === 'C') onShatterHundredBox();
      } else if (dropZone === 'funnel') {
        onExtract(dragState.kind, dragState.count);
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp, { once: true });
    window.addEventListener('pointercancel', handleUp, { once: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragState, onExtract, onShatterHundredBox, onShatterTenBar]);

  const toggleSelectPiece = (kind: 'C' | 'D' | 'U', idx: number) => {
    if (tank.unlocked || tank.step === 'understand_u' || tank.step === 'build_result') return;
    if (selectedKind !== kind) {
      setSelectedKind(kind);
      setSelectedIndices([idx]);
      return;
    }
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  const startPieceDrag = (
    e: React.PointerEvent,
    kind: 'C' | 'D' | 'U',
  ) => {
    if (tank.unlocked || tank.step === 'build_result') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const count =
      selectedKind === kind && selectedIndices.length > 0 ? selectedIndices.length : 1;
    setDragState({
      kind,
      count,
      x: e.clientX,
      y: e.clientY,
      hoveredZone: null,
    });
  };

  const activeStepHighlight =
    tank.step === 'unbundle_d' || tank.step === 'extract_d'
      ? 'D'
      : tank.step === 'unbundle_c' || tank.step === 'extract_c'
        ? 'C'
        : tank.step === 'extract_u' || tank.step === 'understand_u'
          ? 'U'
          : null;

  const canEnterResult = tank.step === 'build_result';
  const isLockedStation = !tank.readyToSolve && !tank.unlocked;
  const canManipulateTank =
    !tank.unlocked &&
    !isLockedStation &&
    tank.step !== 'understand_u' &&
    tank.step !== 'build_result';

  const adjustColDigit = (col: 'C' | 'D' | 'U', delta: 1 | -1) => {
    if (!canEnterResult) return;
    const cur = col === 'C' ? tank.resultC : col === 'D' ? tank.resultD : tank.resultU;
    const nextVal = cur === null ? (delta > 0 ? 1 : 9) : (cur + delta + 10) % 10;
    onSelectResultCol(col);
    onSetResultDigit(nextVal, col);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-4 bg-[#070b14]/84">
      <div
        role="dialog"
        aria-label="Tanque Visual de Energía y Embudo de Extracción"
        className={`w-full max-w-6xl max-h-[92dvh] overflow-y-auto touch-scroll rounded-2xl border-2 border-[#38bdf8]/65 bg-[#0e1526]/97 text-[#f1f5f9] shadow-2xl p-3 sm:p-5 ${
          tank.isShaking ? 'animate-pulse border-[#fbbf24]' : ''
        }`}
      >
        {/* ZONA A: Panel Narrativo Superior + Barra de Progreso */}
        <div className="rounded-2xl bg-[#131d33] border border-[#38bdf8]/35 p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
            <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
              <CharacterAvatar
                speaker={tank.feedbackSpeaker}
                expression={tank.feedbackExpression}
                portraits={portraits}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h2 className="font-display text-base sm:text-xl font-bold text-[#7dd3fc]">
                    {STATION_TITLES[tank.activeStation]}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-[#1e293b] border border-[#38bdf8]/35 text-[11px] font-semibold text-[#bae6fd]">
                    {isLockedStation ? `Exploración · ${tank.collectedTotal}/275` : STEP_LABELS[tank.step]}
                  </span>
                  {tank.hintStep > 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-[#422006] border border-[#fbbf24]/55 text-[11px] font-bold text-[#fde047]">
                      Pista {tank.hintStep}/3
                    </span>
                  )}
                </div>
                <p
                  data-testid="tank-feedback-text"
                  className="text-xs sm:text-sm text-[#e2e8f0] leading-snug mt-1"
                >
                  {tank.feedbackText}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                data-testid="tank-hint-btn"
                onClick={onManualHint}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1e293b] hover:bg-[#334155] border border-[#fbbf24]/45 text-xs font-semibold text-[#fde047] cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Pista</span>
              </button>
              <button
                type="button"
                onClick={onReplayVoice}
                aria-label="Escuchar explicación"
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1e293b] hover:bg-[#334155] text-xs font-medium text-[#e2e8f0] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Repetir</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar tanque"
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center p-1.5 rounded-xl bg-[#1e293b] hover:bg-[#334155] text-[#cbd5e1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {tank.frostRevealed && (
            <div className="mt-3 pt-2.5 border-t border-[#38bdf8]/20 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs tabular-nums">
              <div className="sm:col-span-7 flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#0b1322] border border-[#334155] text-[#cbd5e1]">
                  Total cueva: <strong className="text-[#faf4e6]">523</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0b1322] border border-[#38bdf8]/40 text-[#bae6fd]">
                  Encendidas: <strong className="text-[#fde047]">275</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#0b1322] border border-[#34d399]/35 text-[#a7f3d0]">
                  En tanque: <strong>{tankTotal}</strong>
                </span>
                <span
                  data-testid="tank-recovered-lights"
                  className="px-2.5 py-1 rounded-lg bg-[#27200c] border border-[#fde047]/45 text-[#fde047]"
                >
                  Rescatadas: <strong>{tank.recoveredLightsTotal}</strong> luces
                </span>
              </div>
              <div className="sm:col-span-5 flex items-center gap-2">
                <span className="text-[#94a3b8] shrink-0">Extraído:</span>
                <div className="flex-1 h-3 rounded-full bg-[#09111f] border border-[#38bdf8]/35 overflow-hidden">
                  <div
                    className="h-full bg-[#38bdf8] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <strong className="text-[#fde047] shrink-0">{extractedTotal} / 275</strong>
              </div>
            </div>
          )}
        </div>

        {/* Locked until all 275 lights (5 U, 7 D, 2 C) are collected */}
        {isLockedStation ? (
          <div
            data-testid="station-locked-card"
            className="mt-4 rounded-2xl bg-[#162033] border-2 border-[#fbbf24]/60 p-5 text-center space-y-4"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
              Reúne las luces de la cueva ({tank.collectedTotal} / 275)
            </div>
            <p className="text-sm sm:text-base text-[#f1f5f9] max-w-xl mx-auto">
              {tank.feedbackText}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold tabular-nums">
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0f172a] border border-[#38bdf8]/50 text-[#bae6fd]">
                <UnitLightSvg lit={tank.collectedU >= 5} className="w-7 h-7" />
                <span>{tank.collectedU} / 5 U</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0f172a] border border-[#34d399]/50 text-[#a7f3d0]">
                <TenClusterLightSvg lit={tank.collectedD >= 7} className="w-7 h-7" />
                <span>{tank.collectedD} / 7 D</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0f172a] border border-[#fbbf24]/50 text-[#fde68a]">
                <HundredCoreLightSvg lit={tank.collectedC >= 2} className="w-7 h-7" />
                <span>{tank.collectedC} / 2 C</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#081520] font-bold text-sm cursor-pointer"
            >
              Seguir explorando la cueva
            </button>
          </div>
        ) : !tank.frostRevealed ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
                const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
                setBeamPos({ x, y });
              }}
              onClick={onRevealFrost}
              style={{
                background: `radial-gradient(circle 95px at ${beamPos.x}% ${beamPos.y}%, rgba(56, 189, 248, 0.42), rgba(15, 23, 42, 0.94) 70%)`,
              }}
              className="relative h-56 rounded-2xl border-2 border-[#7dd3fc]/55 flex flex-col items-center justify-center p-5 text-center overflow-hidden cursor-crosshair select-none"
            >
              <div className="text-xs uppercase tracking-widest text-[#bae6fd] font-semibold">
                Cristal Congelado del Embudo
              </div>
              <div className="mt-3 font-display text-3xl sm:text-4xl font-bold text-[#e0f2fe] tracking-wider tabular-nums">
                523 − <span className="text-[#38bdf8]">275</span> = <span className="text-[#fbbf24]">???</span>
              </div>
              <p className="mt-2 text-xs text-[#cbd5e1] max-w-xs">
                Mueve tu Linterna de Cristal sobre la escarcha o pulsa el botón para iniciar el reto.
              </p>
            </div>

            <div className="rounded-2xl bg-[#162136] border border-[#38bdf8]/35 p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
                  Herramienta de Max · Linterna de Cristal
                </span>
                <h3 className="font-display text-xl font-bold text-[#faf4e6] mt-1">
                  Disipa la Escarcha del Embudo
                </h3>
                <p className="mt-1.5 text-sm text-[#cbd5e1] leading-relaxed">
                  El tanque guarda <strong className="text-[#fde047]">523 cristales</strong> (5 Cajas, 2 Barras, 3 Cristales). Ilumina el hielo para observar el tanque y descubrir cuánto queda al retirar 275.
                </p>
              </div>
              <button
                type="button"
                data-testid="reveal-frost-btn"
                onClick={onRevealFrost}
                className="w-full py-3 px-4 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#081520] font-bold text-sm shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flashlight className="w-4 h-4" />
                <span>Iluminar Escarcha con Linterna [F]</span>
              </button>
            </div>

            <div className="md:col-span-2 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#7dd3fc] mb-2">
                Luces reunidas en la cueva para resolver 523 − 275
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
        ) : (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT 8 COLS: ZONA B (Tanque) + ZONA C (Yunque) + ZONA D (Embudo) */}
            <div className="lg:col-span-8 space-y-3.5">
              {/* FASE 1: Pregunta interactiva de comprensión */}
              {tank.step === 'understand_u' && (
                <div
                  data-testid="understand-units-card"
                  className="rounded-2xl bg-[#17253e] border-2 border-[#fbbf24]/70 p-3.5 sm:p-4 shadow-lg"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
                    Fase 1 · Piensa como detective
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[#faf4e6] mt-1">
                    En las Unidades hay <strong>3 cristales sueltos</strong> y debemos retirar <strong>5</strong>. ¿Podemos quitar 5 si solamente tenemos 3?
                  </p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      data-testid="understand-yes-btn"
                      onClick={() => onAnswerUnderstandUnits(true)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1e293b] hover:bg-[#334155] border border-[#64748b] text-xs sm:text-sm font-bold text-[#e2e8f0] cursor-pointer"
                    >
                      Sí, alcanzan para quitar 5
                    </button>
                    <button
                      type="button"
                      data-testid="understand-no-btn"
                      onClick={() => onAnswerUnderstandUnits(false)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#081520] text-xs sm:text-sm font-bold cursor-pointer shadow"
                    >
                      No alcanzan · Transformar 1 Decena
                    </button>
                  </div>
                </div>
              )}

              {/* Animated Level 3 Hint Demo Strip */}
              {tank.demoAnimation !== 'none' && !tank.unlocked && (
                <div
                  key={tank.demoSeq}
                  data-testid="tank-demo-banner"
                  className="rounded-xl bg-[#272110] border border-[#fbbf24]/75 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-[#fef3c7]"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#fde047] shrink-0 animate-spin" />
                    <span>
                      {tank.demoAnimation === 'unbundle_d' &&
                        'Demostración: Arrastra o envía 1 Barra verde (D) hacia el Yunque Mágico para convertirla en 10 Cristales (U).'}
                      {tank.demoAnimation === 'unbundle_c' &&
                        'Demostración: Arrastra o abre 1 Caja dorada (C) en el Yunque Mágico para transformarla en 10 Barras (D).'}
                      {tank.demoAnimation === 'extract_u' &&
                        'Demostración: Arrastra o mueve los cristales de Unidades al Embudo de Extracción.'}
                      {tank.demoAnimation === 'extract_d' &&
                        'Demostración: Mueve las barras de Decena al Embudo de Extracción.'}
                      {tank.demoAnimation === 'extract_c' &&
                        'Demostración: Mueve las cajas de Centena al Embudo de Extracción.'}
                    </span>
                  </div>
                </div>
              )}

              {/* ZONA B: Tanque Visual de Energía */}
              <div className="rounded-2xl bg-[#131d31] border border-[#38bdf8]/40 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#7dd3fc]">
                    Zona B · Tanque de Cristales ({tank.tankC} C · {tank.tankD} D · {tank.tankU} U)
                  </span>
                  <span className="text-[11px] text-[#cbd5e1]">
                    Arrastra piezas al Yunque/Embudo o tócalas para seleccionar varias
                  </span>
                </div>

                {/* Multi-selection quick action bar */}
                {selectedKind && selectedIndices.length > 0 && !tank.unlocked && (
                  <div className="mb-2.5 rounded-xl bg-[#0c1f35] border border-[#38bdf8]/60 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#bae6fd]">
                      Seleccionadas: <strong>{selectedIndices.length}</strong>{' '}
                      {selectedKind === 'C' ? 'Cajas (C)' : selectedKind === 'D' ? 'Barras (D)' : 'Cristales (U)'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onExtract(selectedKind, selectedIndices.length);
                          setSelectedIndices([]);
                          setSelectedKind(null);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#081520] font-bold text-xs cursor-pointer"
                      >
                        Mover seleccionadas al Embudo ({selectedIndices.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndices([]);
                          setSelectedKind(null);
                        }}
                        className="px-2 py-1.5 rounded-lg bg-[#1e293b] text-[#cbd5e1] text-xs cursor-pointer"
                      >
                        Limpiar
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                  {/* Centenas Chamber */}
                  <div
                    className={`rounded-xl p-2 sm:p-3 border transition-all flex flex-col justify-between bg-[#0f1728] ${
                      tank.blinkCentena
                        ? 'ring-2 ring-[#fde047] animate-pulse border-[#fbbf24]'
                        : activeStepHighlight === 'C'
                          ? 'border-[#fbbf24]/75'
                          : 'border-[#334155]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-[#fbbf24]">
                        <span>
                          <span className="sm:hidden">C (×100)</span>
                          <span className="hidden sm:inline">Centenas (×100)</span>
                        </span>
                        <span className="tabular-nums">{tank.tankC}</span>
                      </div>
                      <div className="mt-2 min-h-[72px] sm:min-h-[84px] flex flex-wrap gap-1.5 items-center justify-center">
                        {Array.from({ length: tank.tankC }).map((_, i) => {
                          const isSelected = selectedKind === 'C' && selectedIndices.includes(i);
                          return (
                            <button
                              key={i}
                              type="button"
                              aria-label={`Caja de Centena ${i + 1}`}
                              onClick={() => toggleSelectPiece('C', i)}
                              onPointerDown={(e) => startPieceDrag(e, 'C')}
                              className={`p-1 rounded-lg transition-transform touch-none select-none ${
                                !tank.unlocked ? 'cursor-grab active:cursor-grabbing hover:scale-105' : ''
                              } ${isSelected ? 'ring-2 ring-[#fde047] bg-[#f59e0b]/20' : ''}`}
                            >
                              <CrystalBoxSvg className="w-6 h-6 sm:w-8 sm:h-8" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {canManipulateTank && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        <button
                          type="button"
                          data-testid="extract-c-btn"
                          disabled={tank.tankC < 1}
                          onClick={() => onExtract('C', 1)}
                          className="min-h-[36px] w-full py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] disabled:opacity-40 disabled:cursor-not-allowed text-[#081520] font-bold text-[11px] sm:text-xs cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">Embudo</span>
                          <span className="hidden sm:inline">Pasar 1 al Embudo</span>
                        </button>
                        <button
                          type="button"
                          data-testid="shatter-hundred-btn"
                          disabled={tank.tankC < 1}
                          onClick={onShatterHundredBox}
                          className="min-h-[36px] w-full py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#f59e0b] hover:bg-[#fbbf24] disabled:opacity-40 disabled:cursor-not-allowed text-[#181209] font-bold text-[11px] sm:text-xs cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <Hammer className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">Yunque</span>
                          <span className="hidden sm:inline">Abrir 1 en Yunque</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Decenas Chamber */}
                  <div
                    className={`rounded-xl p-2 sm:p-3 border transition-all flex flex-col justify-between bg-[#0f1728] ${
                      tank.blinkDecena
                        ? 'ring-2 ring-[#fde047] animate-pulse border-[#34d399]'
                        : activeStepHighlight === 'D'
                          ? 'border-[#34d399]/75'
                          : 'border-[#334155]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-[#34d399]">
                        <span>
                          <span className="sm:hidden">D (×10)</span>
                          <span className="hidden sm:inline">Decenas (×10)</span>
                        </span>
                        <span className="tabular-nums">{tank.tankD}</span>
                      </div>
                      <div className="mt-2 min-h-[72px] sm:min-h-[84px] flex flex-wrap gap-1 items-center justify-center">
                        {Array.from({ length: tank.tankD }).map((_, i) => {
                          const isSelected = selectedKind === 'D' && selectedIndices.includes(i);
                          return (
                            <button
                              key={i}
                              type="button"
                              aria-label={`Barra de Decena ${i + 1}`}
                              onClick={() => toggleSelectPiece('D', i)}
                              onPointerDown={(e) => startPieceDrag(e, 'D')}
                              className={`p-0.5 rounded-md transition-transform touch-none select-none ${
                                !tank.unlocked ? 'cursor-grab active:cursor-grabbing hover:scale-105' : ''
                              } ${isSelected ? 'ring-2 ring-[#fde047] bg-[#10b981]/25' : ''}`}
                            >
                              <CrystalBarSvg className="w-4 h-5 sm:w-5 sm:h-6" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {canManipulateTank && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        <button
                          type="button"
                          data-testid="extract-d-btn"
                          disabled={tank.tankD < 1}
                          onClick={() => onExtract('D', 1)}
                          className="min-h-[36px] w-full py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] disabled:opacity-40 disabled:cursor-not-allowed text-[#081520] font-bold text-[11px] sm:text-xs cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">Embudo</span>
                          <span className="hidden sm:inline">Pasar 1 al Embudo</span>
                        </button>
                        <button
                          type="button"
                          data-testid="shatter-ten-btn"
                          disabled={tank.tankD < 1}
                          onClick={onShatterTenBar}
                          className="min-h-[36px] w-full py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#10b981] hover:bg-[#34d399] disabled:opacity-40 disabled:cursor-not-allowed text-[#071912] font-bold text-[11px] sm:text-xs cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <Hammer className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">Yunque</span>
                          <span className="hidden sm:inline">Romper 1 en Yunque</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Unidades Chamber */}
                  <div
                    className={`rounded-xl p-2 sm:p-3 border transition-all flex flex-col justify-between bg-[#0f1728] ${
                      activeStepHighlight === 'U' ? 'border-[#38bdf8]/75' : 'border-[#334155]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-[#7dd3fc]">
                        <span>
                          <span className="sm:hidden">U (×1)</span>
                          <span className="hidden sm:inline">Unidades (×1)</span>
                        </span>
                        <span className="tabular-nums">{tank.tankU}</span>
                      </div>
                      <div className="mt-2 min-h-[72px] sm:min-h-[84px] flex flex-wrap gap-1 items-center justify-center">
                        {Array.from({ length: tank.tankU }).map((_, i) => {
                          const isSelected = selectedKind === 'U' && selectedIndices.includes(i);
                          return (
                            <button
                              key={i}
                              type="button"
                              aria-label={`Cristal suelto ${i + 1}`}
                              onClick={() => toggleSelectPiece('U', i)}
                              onPointerDown={(e) => startPieceDrag(e, 'U')}
                              className={`p-0.5 rounded-md transition-transform touch-none select-none ${
                                !tank.unlocked ? 'cursor-grab active:cursor-grabbing hover:scale-105' : ''
                              } ${isSelected ? 'ring-2 ring-[#fde047] bg-[#38bdf8]/25' : ''}`}
                            >
                              <CrystalUnitSvg className="w-4 h-5 sm:w-4 sm:h-5" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {canManipulateTank && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        <button
                          type="button"
                          data-testid="extract-u-btn"
                          disabled={tank.tankU < 1}
                          onClick={() => onExtract('U', 1)}
                          className="min-h-[36px] w-full py-1.5 px-1.5 sm:px-2 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] disabled:opacity-40 disabled:cursor-not-allowed text-[#081520] font-bold text-[11px] sm:text-xs cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">Embudo</span>
                          <span className="hidden sm:inline">Pasar 1 al Embudo</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ZONA C (Yunque Mágico) & ZONA D (Embudo Mágico de Extracción) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* ZONA C: Yunque Mágico */}
                <div
                  data-drop-zone="anvil"
                  className={`rounded-2xl border-2 border-dashed p-3.5 flex items-center gap-3 transition-all ${
                    dragState?.hoveredZone === 'anvil'
                      ? 'border-[#fde047] bg-[#30240f] scale-[1.01]'
                      : tank.blinkAnvil
                        ? 'border-[#fbbf24] bg-[#241d11] ring-2 ring-[#fde047]/65 animate-pulse'
                        : 'border-[#fbbf24]/55 bg-[#1a1812]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#2d2312] border border-[#fbbf24]/65 flex items-center justify-center shrink-0 relative">
                    <Hammer className="w-6 h-6 text-[#fbbf24]" />
                    {shatterFlash && (
                      <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-[#fde047] text-[#181209] text-[10px] font-extrabold animate-bounce">
                        {shatterFlash === 'D' ? '1D=10U' : '1C=10D'}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
                      Zona C · Yunque Mágico
                    </div>
                    <p className="text-xs text-[#cbd5e1] mt-0.5 leading-snug">
                      {tank.step === 'unbundle_d'
                        ? 'Arrastra aquí 1 Barra verde (1D → 10U).'
                        : tank.step === 'unbundle_c'
                          ? 'Arrastra aquí 1 Caja dorada (1C → 10D).'
                          : 'Transforma 1 Barra (→10U) o 1 Caja (→10D) cuando no alcancen.'}
                    </p>
                  </div>
                </div>

                {/* ZONA D: Embudo Mágico de Extracción */}
                <div
                  data-drop-zone="funnel"
                  className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-2 transition-all ${
                    dragState?.hoveredZone === 'funnel'
                      ? 'border-[#7dd3fc] bg-[#123354] scale-[1.01]'
                      : tank.blinkFunnel
                        ? 'border-[#38bdf8] bg-[#0f263f] ring-2 ring-[#7dd3fc]/60'
                        : 'border-[#38bdf8]/55 bg-[#0d1f33]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#7dd3fc]">
                        Zona D · Embudo de Extracción
                      </div>
                      <div className="text-xs text-[#cbd5e1] mt-0.5 tabular-nums">
                        Retirados: <strong className="text-[#fde047]">{extractedTotal}</strong> / 275
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#102e47] border border-[#38bdf8]/60 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5 text-[#7dd3fc]" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold tabular-nums">
                    <button
                      type="button"
                      data-testid="return-c-btn"
                      disabled={tank.unlocked || tank.step !== 'extract_c' || tank.extractedC < 1}
                      onClick={() => onReturnFromFunnel('C', 1)}
                      title="Devolver 1 Centena al tanque"
                      className="min-h-[34px] px-2 py-1 rounded-lg bg-[#16283f] hover:bg-[#1e3a5c] disabled:opacity-45 disabled:cursor-not-allowed border border-[#fbbf24]/40 text-[#fde047] inline-flex items-center justify-between gap-1 cursor-pointer"
                    >
                      <span>{tank.extractedC}/2 C</span>
                      {!tank.unlocked && tank.step === 'extract_c' && tank.extractedC > 0 && (
                        <RotateCcw className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid="return-d-btn"
                      disabled={tank.unlocked || tank.step !== 'extract_d' || tank.extractedD < 1}
                      onClick={() => onReturnFromFunnel('D', 1)}
                      title="Devolver 1 Decena al tanque"
                      className="min-h-[34px] px-2 py-1 rounded-lg bg-[#16283f] hover:bg-[#1e3a5c] disabled:opacity-45 disabled:cursor-not-allowed border border-[#34d399]/40 text-[#34d399] inline-flex items-center justify-between gap-1 cursor-pointer"
                    >
                      <span>{tank.extractedD}/7 D</span>
                      {!tank.unlocked && tank.step === 'extract_d' && tank.extractedD > 0 && (
                        <RotateCcw className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid="return-u-btn"
                      disabled={tank.unlocked || tank.step !== 'extract_u' || tank.extractedU < 1}
                      onClick={() => onReturnFromFunnel('U', 1)}
                      title="Devolver 1 Unidad al tanque"
                      className="min-h-[34px] px-2 py-1 rounded-lg bg-[#16283f] hover:bg-[#1e3a5c] disabled:opacity-45 disabled:cursor-not-allowed border border-[#38bdf8]/40 text-[#7dd3fc] inline-flex items-center justify-between gap-1 cursor-pointer"
                    >
                      <span>{tank.extractedU}/5 U</span>
                      {!tank.unlocked && tank.step === 'extract_u' && tank.extractedU > 0 && (
                        <RotateCcw className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT 4 COLS: Sustracción Vertical Tradicional + Constructor de Runas (Fase 7) */}
            <div className="lg:col-span-4 rounded-2xl bg-[#141f35] border border-[#d4a359]/50 p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#d4a359]">
                    Operación en el Molde
                  </span>
                  <div className="flex items-center gap-1 text-[10px] font-bold">
                    {tank.unbundledDToU && (
                      <span className="px-1.5 py-0.5 rounded bg-[#064e3b] text-[#6ee7b7] border border-[#10b981]/50">
                        1D = 10U
                      </span>
                    )}
                    {tank.unbundledCToD && (
                      <span className="px-1.5 py-0.5 rounded bg-[#451a03] text-[#fde047] border border-[#f59e0b]/50">
                        1C = 10D
                      </span>
                    )}
                  </div>
                </div>

                {/* Traditional Vertical Subtraction with Borrowing Annotations (Preserves 5 2 3!) */}
                <div className="mt-2.5 rounded-xl bg-[#0b1220] border border-[#334155] p-3 font-display tabular-nums text-center">
                  <div className="grid grid-cols-4 text-[11px] text-[#94a3b8] font-sans mb-0.5">
                    <span />
                    <span>C</span>
                    <span>D</span>
                    <span>U</span>
                  </div>

                  {/* Borrowed Numbers Row Above Minuend */}
                  <div className="grid grid-cols-4 text-xs sm:text-sm font-bold min-h-[20px] items-end">
                    <span />
                    <span className="text-[#fbbf24]">
                      {tank.unbundledCToD ? '4' : ''}
                    </span>
                    <span className="text-[#34d399]">
                      {tank.unbundledCToD ? '11' : tank.unbundledDToU ? '1' : ''}
                    </span>
                    <span className="text-[#7dd3fc]">
                      {tank.unbundledDToU ? '13' : ''}
                    </span>
                  </div>

                  {/* Original Minuend 5 2 3 (struck softly when borrowed, never overwritten with remainders) */}
                  <div className="grid grid-cols-4 text-2xl font-bold text-[#e2e8f0] leading-tight">
                    <span />
                    <span
                      className={
                        tank.unbundledCToD
                          ? 'line-through decoration-[#f59e0b] decoration-2 text-[#94a3b8]'
                          : ''
                      }
                    >
                      5
                    </span>
                    <span
                      className={
                        tank.unbundledDToU
                          ? 'line-through decoration-[#10b981] decoration-2 text-[#94a3b8]'
                          : ''
                      }
                    >
                      2
                    </span>
                    <span
                      className={
                        tank.unbundledDToU
                          ? 'line-through decoration-[#38bdf8] decoration-2 text-[#94a3b8]'
                          : ''
                      }
                    >
                      3
                    </span>
                  </div>

                  {/* Subtrahend 2 7 5 */}
                  <div className="grid grid-cols-4 text-2xl font-bold text-[#38bdf8] border-b-2 border-[#475569] pb-1.5 leading-tight">
                    <span>−</span>
                    <span>2</span>
                    <span>7</span>
                    <span>5</span>
                  </div>

                  {/* Result Row (? ? ? until Phase 7) */}
                  <div className="grid grid-cols-4 items-center gap-1.5 text-2xl font-bold pt-2 text-[#fde047]">
                    <span>=</span>
                    {(['C', 'D', 'U'] as const).map((col) => {
                      const val =
                        col === 'C' ? tank.resultC : col === 'D' ? tank.resultD : tank.resultU;
                      const isActive = canEnterResult && tank.activeResultCol === col;
                      return (
                        <button
                          key={col}
                          type="button"
                          data-testid={`result-slot-${col}`}
                          disabled={!canEnterResult}
                          onClick={() => onSelectResultCol(col)}
                          className={`py-1 rounded-lg border text-center transition-colors ${
                            canEnterResult ? 'cursor-pointer' : 'cursor-default opacity-80'
                          } ${
                            isActive
                              ? 'bg-[#1e293b] border-[#fde047] ring-2 ring-[#fde047]/60 text-[#fde047]'
                              : 'bg-[#131b2b] border-[#334155] text-[#e2e8f0]'
                          }`}
                        >
                          {val !== null ? val : '?'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Phase 7 Result Builder OR Victory Key Fusion OR Guidance Pill */}
              {tank.unlocked ? (
                <div
                  data-testid="llave-destello-forged"
                  className="rounded-xl bg-[#132924] border-2 border-[#34d399]/75 p-3.5 text-center space-y-2"
                >
                  <div className="flex justify-center">
                    <LlaveDelDestelloSvg className="w-20 h-20 animate-pulse" />
                  </div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#34d399] inline-flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>¡Llave del Destello Forjada!</span>
                  </div>
                  <div className="font-display text-2xl font-bold text-[#fde047] tabular-nums">
                    523 − 275 = 248
                  </div>
                  <p className="text-xs text-[#d1fae5]">
                    2 Cajas (200) + 4 Barras (40) + 8 Cristales (8) se fundieron en la Llave.
                  </p>
                  <button
                    type="button"
                    data-testid="proceed-to-bronze-door-btn"
                    onClick={onProceedToDoor}
                    className="min-h-[44px] w-full py-2.5 px-3 rounded-xl bg-[#fbbf24] hover:bg-[#fde047] text-[#181209] font-bold text-sm shadow-lg cursor-pointer"
                  >
                    Ir a la Puerta de Bronce
                  </button>
                </div>
              ) : canEnterResult ? (
                <div
                  data-testid="crystal-rune-builder"
                  className="rounded-xl bg-[#0f1728] border-2 border-[#fde047]/65 p-3 space-y-3"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#fde047]">
                      Fase 7 · Runas del Tanque Limpio
                    </div>
                    <p className="text-xs text-[#cbd5e1] mt-0.5 leading-snug">
                      Cuenta las piezas que quedaron en el tanque y ajusta cada runa cristalina:
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { col: 'C' as const, label: 'Cajas (C)', color: 'text-[#fbbf24] border-[#fbbf24]/45' },
                        { col: 'D' as const, label: 'Barras (D)', color: 'text-[#34d399] border-[#34d399]/45' },
                        { col: 'U' as const, label: 'Crist. (U)', color: 'text-[#7dd3fc] border-[#38bdf8]/45' },
                      ] as const
                    ).map(({ col, label, color }) => {
                      const val =
                        col === 'C' ? tank.resultC : col === 'D' ? tank.resultD : tank.resultU;
                      return (
                        <div
                          key={col}
                          className={`rounded-xl bg-[#131d31] border p-2 flex flex-col items-center gap-1.5 ${color}`}
                        >
                          <span className="text-[10px] font-bold uppercase">{label}</span>
                          <button
                            type="button"
                            data-testid={`rune-inc-${col}`}
                            aria-label={`Aumentar ${label}`}
                            onClick={() => adjustColDigit(col, 1)}
                            className="w-full min-h-[34px] rounded-lg bg-[#1e293b] hover:bg-[#334155] flex items-center justify-center text-[#faf4e6] cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <div className="font-display text-2xl font-bold text-[#faf4e6] tabular-nums">
                            {val !== null ? val : '?'}
                          </div>
                          <button
                            type="button"
                            data-testid={`rune-dec-${col}`}
                            aria-label={`Disminuir ${label}`}
                            onClick={() => adjustColDigit(col, -1)}
                            className="w-full min-h-[34px] rounded-lg bg-[#1e293b] hover:bg-[#334155] flex items-center justify-center text-[#faf4e6] cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          {val !== null && (
                            <button
                              type="button"
                              onClick={() => onClearResultDigit(col)}
                              className="text-[10px] text-[#94a3b8] hover:text-[#e2e8f0] cursor-pointer"
                            >
                              Limpiar
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    data-testid="verify-tank-btn"
                    onClick={onSubmitVerification}
                    className="min-h-[44px] w-full py-2.5 px-3 rounded-xl bg-[#fbbf24] hover:bg-[#fde047] text-[#181209] font-bold text-sm shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Forjar Llave del Destello</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#0f1728] border border-[#38bdf8]/35 p-3.5 text-xs text-[#cbd5e1] space-y-2">
                  <div className="font-bold text-[#7dd3fc] uppercase tracking-wider">
                    Molde de la Llave bloqueado
                  </div>
                  <p className="leading-relaxed">
                    Completa primero la extracción de Unidades, Decenas y Centenas para activar las runas del molde.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating pointer drag preview (desktop & mobile) */}
      {dragState && (
        <div
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: 'translate(-50%, -50%)',
          }}
          className="fixed z-50 pointer-events-none px-2.5 py-1.5 rounded-xl bg-[#0f172a]/92 border-2 border-[#fde047] shadow-2xl flex items-center gap-1.5"
        >
          {dragState.kind === 'C' && <CrystalBoxSvg className="w-7 h-7" />}
          {dragState.kind === 'D' && <CrystalBarSvg className="w-5 h-6" />}
          {dragState.kind === 'U' && <CrystalUnitSvg className="w-4 h-5" />}
          {dragState.count > 1 && (
            <span className="text-xs font-bold text-[#fde047] tabular-nums">×{dragState.count}</span>
          )}
        </div>
      )}
    </div>
  );
}
