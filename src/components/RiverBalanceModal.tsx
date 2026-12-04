import { Anchor, CheckCircle2, Delete, Hammer, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LEVEL2_BRIDGE_TARGET, LEVEL2_COLLECT_TARGET, LEVEL2_HINTS } from '../game/level2Rules';
import type { PortraitMap } from '../game/portraitCropping';
import type { RiverScaleState } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';

interface RiverBalanceModalProps {
  scale: RiverScaleState;
  portraits: PortraitMap;
  onLoadHopper: (source: 'warehouse' | 'river') => void;
  onMoveUnits: (source: 'hunter' | 'maxOne' | 'maxAll') => void;
  onToggleSelectUnit: (idx: number) => void;
  onLassoUnit: (idx: number) => void;
  onSelectTenAuto: () => void;
  onTieSelectedUnits: () => void;
  onMoveTens: (source: 'carry' | 'hunter') => void;
  onMoveHundreds: (source: 'hunter' | 'maxOne' | 'maxAll') => void;
  onAppendDigit: (digit: string) => void;
  onBackspace: () => void;
  onSubmitAnswer: () => void;
  onVerifyHint: () => void;
  onReplayFeedbackVoice: () => void;
  onClose: () => void;
  onProceedToTotem: () => void;
}

function LogIcon({
  kind,
  className = 'w-5 h-5',
  tone = 'amber',
}: {
  kind: 'unit' | 'ten' | 'hundred';
  className?: string;
  tone?: 'amber' | 'sky';
}) {
  if (kind === 'hundred') {
    const stroke = tone === 'sky' ? '#38bdf8' : '#fbbf24';
    const topFill = tone === 'sky' ? '#0284c7' : '#d97706';
    const midFill = tone === 'sky' ? '#0369a1' : '#b45309';
    const botFill = tone === 'sky' ? '#075985' : '#92400e';
    return (
      <svg viewBox="0 0 36 32" className={className} aria-hidden="true">
        <rect x="3" y="19" width="30" height="8" rx="3.5" fill={botFill} stroke={stroke} strokeWidth="1.5" />
        <rect x="6" y="12" width="24" height="8" rx="3.5" fill={midFill} stroke={stroke} strokeWidth="1.5" />
        <rect x="10" y="5" width="16" height="8" rx="3.5" fill={topFill} stroke="#fde047" strokeWidth="1.4" />
        <circle cx="30" cy="23" r="2.2" fill="#f5deb3" />
        <circle cx="27" cy="16" r="2.2" fill="#f5deb3" />
        <circle cx="23" cy="9" r="2" fill="#f5deb3" />
      </svg>
    );
  }
  if (kind === 'ten') {
    return (
      <svg viewBox="0 0 36 32" className={className} aria-hidden="true">
        <rect x="4" y="8" width="28" height="16" rx="5" fill="#065f46" stroke="#34d399" strokeWidth="1.8" />
        <line x1="12" y1="8" x2="12" y2="24" stroke="#fde047" strokeWidth="2.4" />
        <line x1="24" y1="8" x2="24" y2="24" stroke="#fde047" strokeWidth="2.4" />
        <circle cx="29" cy="13" r="2" fill="#a7f3d0" />
        <circle cx="29" cy="19" r="2" fill="#a7f3d0" />
      </svg>
    );
  }
  const body = tone === 'sky' ? '#0c4a6e' : '#92400e';
  const ring = tone === 'sky' ? '#38bdf8' : '#f59e0b';
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="4" y="10" width="24" height="12" rx="5" fill={body} stroke={ring} strokeWidth="1.7" />
      <circle cx="25" cy="16" r="3.4" fill="#f3d5a5" />
      <circle cx="25" cy="16" r="1.4" fill="#b45309" />
    </svg>
  );
}

function BridgeBlueprintScene({ scale }: { scale: RiverScaleState }) {
  const railsReady = scale.resultU === 3;
  const deckReady = scale.resultD === 3;
  const piersReady = scale.resultC === 4;
  const allReady = scale.unlocked;

  return (
    <div className="relative mt-2.5 rounded-2xl overflow-hidden border border-[#f59e0b]/40 bg-gradient-to-b from-[#162736] via-[#133245] to-[#0d2230]">
      <svg viewBox="0 0 760 112" className="w-full h-24 sm:h-28 block" aria-hidden="true">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={allReady ? '#1e3a5f' : '#162432'} />
            <stop offset="50%" stopColor={allReady ? '#1d4ed8' : '#163547'} stopOpacity="0.45" />
            <stop offset="100%" stopColor={allReady ? '#b45309' : '#1c2836'} stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0e7490" />
            <stop offset="50%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>

        <rect width="760" height="112" fill="url(#skyGrad)" />

        {/* Soft storm clouds or celebratory golden sun glow */}
        {allReady ? (
          <circle cx="380" cy="22" r="24" fill="#fde047" opacity="0.28" />
        ) : (
          <g opacity="0.35" fill="#94a3b8">
            <ellipse cx="265" cy="20" rx="34" ry="10" />
            <ellipse cx="485" cy="18" rx="40" ry="11" />
          </g>
        )}

        {/* Flowing Canyon River */}
        <path d="M135 80 Q260 72 380 80 T625 80 L625 112 L135 112 Z" fill="url(#riverGrad)" />
        <path
          d="M170 92 Q215 86 260 92 T350 92 T440 92 T530 92 T605 92"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="2"
          strokeDasharray="10 8"
          opacity="0.7"
        />

        {/* Left Cliff: Hunter's Workshop & Crane */}
        <path d="M0 64 L155 64 L172 112 L0 112 Z" fill="#3f2d20" stroke="#78350f" strokeWidth="2" />
        <rect x="0" y="58" width="152" height="9" rx="3" fill="#15803d" />
        {/* Hunter Shed */}
        <rect x="20" y="31" width="52" height="29" rx="3" fill="#7c2d12" stroke="#f59e0b" strokeWidth="1.5" />
        <polygon points="14,32 46,14 78,32" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="46" y="49" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">
          125
        </text>
        {/* Crane arm holding +1 bundle when carried */}
        <path d="M98 58 L98 16 L158 16" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        {scale.carriedTen > 0 && !deckReady && (
          <g>
            <line x1="154" y1="16" x2="154" y2="34" stroke="#fde047" strokeWidth="2" />
            <rect x="138" y="34" width="32" height="16" rx="4" fill="#065f46" stroke="#34d399" strokeWidth="1.8" />
            <text x="154" y="45" textAnchor="middle" fill="#fde047" fontSize="9.5" fontWeight="bold">
              +1 D
            </text>
          </g>
        )}

        {/* Right Cliff: Stranded Forest Animals */}
        <path d="M605 64 L760 64 L760 112 L588 112 Z" fill="#3f2d20" stroke="#78350f" strokeWidth="2" />
        <rect x="608" y="58" width="152" height="9" rx="3" fill="#15803d" />
        {/* Cute Deer, Bunny & Fox */}
        <g transform={allReady ? 'translate(0,-6)' : ''}>
          {/* Bunny */}
          <ellipse cx="642" cy="49" rx="7" ry="9" fill="#f8fafc" />
          <ellipse cx="639" cy="36" rx="2.5" ry="6" fill="#f8fafc" />
          <ellipse cx="645" cy="36" rx="2.5" ry="6" fill="#f8fafc" />
          <circle cx="640" cy="47" r="1.2" fill="#0f172a" />
          <circle cx="645" cy="47" r="1.2" fill="#0f172a" />
          {/* Fox */}
          <ellipse cx="678" cy="48" rx="9" ry="9" fill="#ea580c" />
          <polygon points="670,41 674,32 678,40" fill="#ea580c" />
          <polygon points="679,40 683,32 687,41" fill="#ea580c" />
          <ellipse cx="678" cy="51" rx="5" ry="4" fill="#fff7ed" />
          <circle cx="675" cy="46" r="1.3" fill="#0f172a" />
          <circle cx="681" cy="46" r="1.3" fill="#0f172a" />
          {/* Deer */}
          <ellipse cx="716" cy="46" rx="8" ry="11" fill="#b45309" />
          <path d="M712 36 L708 26 M720 36 L724 26" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="713" cy="44" r="1.3" fill="#0f172a" />
          <circle cx="719" cy="44" r="1.3" fill="#0f172a" />
        </g>

        {/* Bridge Blueprint Guides (dashed before completion) */}
        <line
          x1="158"
          y1="62"
          x2="602"
          y2="62"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray="6 6"
          opacity={deckReady ? 0 : 0.45}
        />

        {/* Layer 1 (Centenas = 4): 4 Giant 100-Log Piers */}
        {[220, 326, 434, 540].map((px, idx) => (
          <g key={px} opacity={piersReady ? 1 : scale.step === 'add_c' && idx < (scale.cHunterInBox ? 1 : 0) + scale.cMaxBlocksInBox ? 0.9 : 0.22}>
            <rect
              x={px - 15}
              y="63"
              width="30"
              height="44"
              rx="4"
              fill={piersReady ? '#b45309' : '#334155'}
              stroke={piersReady ? '#fbbf24' : '#64748b'}
              strokeWidth="2"
            />
            <line x1={px - 10} y1="74" x2={px + 10} y2="74" stroke="#fde047" strokeWidth="2" opacity={piersReady ? 0.85 : 0.3} />
            <line x1={px - 10} y1="90" x2={px + 10} y2="90" stroke="#fde047" strokeWidth="2" opacity={piersReady ? 0.85 : 0.3} />
          </g>
        ))}

        {/* Layer 2 (Decenas = 3): Bridge Deck Planks */}
        <g opacity={deckReady ? 1 : 0.2}>
          <rect
            x="154"
            y="56"
            width="452"
            height="12"
            rx="4"
            fill={deckReady ? '#d97706' : '#334155'}
            stroke={deckReady ? '#fde047' : '#64748b'}
            strokeWidth="2"
          />
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={i}
              x1={172 + i * 32}
              y1="56"
              x2={172 + i * 32}
              y2="68"
              stroke="#78350f"
              strokeWidth="2"
            />
          ))}
        </g>

        {/* Layer 3 (Unidades = 3): Safety Rails & Golden Lanterns */}
        <g opacity={railsReady ? 1 : 0.22}>
          <line
            x1="158"
            y1="40"
            x2="602"
            y2="40"
            stroke={railsReady ? '#fbbf24' : '#64748b'}
            strokeWidth="3"
          />
          {[190, 290, 380, 470, 570].map((rx) => (
            <g key={rx}>
              <line x1={rx} y1="38" x2={rx} y2="57" stroke={railsReady ? '#f59e0b' : '#64748b'} strokeWidth="4" />
              {railsReady && <circle cx={rx} cy="35" r="4.5" fill="#fde047" />}
            </g>
          ))}
        </g>

        {/* Stage Status Chips on Canvas */}
        <g fontSize="9.5" fontWeight="bold" textAnchor="middle">
          <rect x="200" y="4" width="106" height="17" rx="6" fill={railsReady ? '#065f46' : '#0f172a'} stroke={railsReady ? '#34d399' : '#475569'} />
          <text x="253" y="15.5" fill={railsReady ? '#a7f3d0' : '#cbd5e1'}>
            {railsReady ? '✓ Barandas (3 U)' : '1. Barandas (U)'}
          </text>

          <rect x="327" y="4" width="106" height="17" rx="6" fill={deckReady ? '#065f46' : '#0f172a'} stroke={deckReady ? '#34d399' : '#475569'} />
          <text x="380" y="15.5" fill={deckReady ? '#a7f3d0' : '#cbd5e1'}>
            {deckReady ? '✓ Pasarela (3 D)' : '2. Pasarela (D)'}
          </text>

          <rect x="454" y="4" width="106" height="17" rx="6" fill={piersReady ? '#065f46' : '#0f172a'} stroke={piersReady ? '#34d399' : '#475569'} />
          <text x="507" y="15.5" fill={piersReady ? '#a7f3d0' : '#cbd5e1'}>
            {piersReady ? '✓ Pilares (4 C)' : '3. Pilares (C)'}
          </text>
        </g>
      </svg>
    </div>
  );
}

export function RiverBalanceModal({
  scale,
  portraits,
  onLoadHopper,
  onMoveUnits,
  onToggleSelectUnit,
  onLassoUnit,
  onSelectTenAuto,
  onTieSelectedUnits,
  onMoveTens,
  onMoveHundreds,
  onAppendDigit,
  onBackspace,
  onSubmitAnswer,
  onVerifyHint,
  onReplayFeedbackVoice,
  onClose,
  onProceedToTotem,
}: RiverBalanceModalProps) {
  const [lassoDragging, setLassoDragging] = useState(false);
  const collectedRiverTotal = scale.riverCollectedC * 100 + scale.riverCollectedU;
  const activeHint = scale.hintStep > 0 ? LEVEL2_HINTS[scale.hintStep as 1 | 2 | 3] : null;
  const speaker = scale.feedbackSpeaker;

  const isCountStepReady =
    scale.step === 'confirm_u' ||
    (scale.step === 'add_d' && scale.dCarryInBox && scale.dHunterInBox) ||
    (scale.step === 'add_c' && scale.cHunterInBox && scale.cMaxBlocksInBox === 3);

  useEffect(() => {
    const endDrag = () => setLassoDragging(false);
    window.addEventListener('pointerup', endDrag);
    return () => window.removeEventListener('pointerup', endDrag);
  }, []);

  useEffect(() => {
    if (!isCountStepReady) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        onAppendDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        onBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onSubmitAnswer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCountStepReady, onAppendDigit, onBackspace, onSubmitAnswer]);

  const discoveredLabel = scale.unlocked
    ? `${LEVEL2_BRIDGE_TARGET}`
    : `${scale.resultC ?? '?'}${scale.resultD ?? '?'}${scale.resultU ?? '?'}`;

  const uBoxLogs: Array<'hunter' | 'max'> = [
    ...(scale.uHunterInBox ? Array<'hunter'>(5).fill('hunter') : []),
    ...Array<'max'>(scale.uMaxLogsInBox).fill('max'),
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2 sm:p-4 bg-[#071018]/80">
      <div
        role="dialog"
        aria-label="Taller Mágico del Puente"
        className={`w-full max-w-5xl bg-gradient-to-b from-[#1f2933] via-[#18222c] to-[#131b24] border-2 rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-5 shadow-2xl text-[#f4f7fb] max-h-[92dvh] overflow-y-auto touch-scroll ${
          scale.isShaking ? 'border-[#ef4444]' : 'border-[#f59e0b]/65'
        }`}
      >
        {/* Header - Never spoils 433 */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-[#f59e0b]/25">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#f59e0b]/20 border border-[#f59e0b]/50 text-[10px] font-bold uppercase tracking-wider text-[#fde047]">
                Nivel 2 · Taller del Castor
              </span>
              <h2 className="font-display text-lg md:text-2xl font-bold text-[#fde047]">
                Taller Mágico del Puente
              </h2>
            </div>
            <p className="text-xs text-[#cbd5e1] mt-0.5">
              Arma el puente sobre el río juntando los{' '}
              <strong className="text-[#38bdf8]">125</strong> troncos de Hunter y los{' '}
              <strong className="text-[#fbbf24]">308</strong> de Max.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              data-testid="river-scale-total"
              className="px-3.5 py-1.5 rounded-xl bg-[#0e1722] border-2 border-[#f59e0b]/60 font-display text-base md:text-lg font-bold text-[#fde047] tabular-nums shadow"
            >
              125 + 308 = {discoveredLabel}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-[#273240] hover:bg-[#334155] text-xs md:text-sm font-medium text-[#e2e8f0] cursor-pointer"
            >
              Volver al río
            </button>
          </div>
        </div>

        {/* Live Animated Canyon Bridge Construction */}
        <BridgeBlueprintScene scale={scale} />

        {/* Unified Character Voice Banner */}
        <div className="mt-2.5 flex items-center gap-3 p-2.5 rounded-2xl bg-[#101822]/90 border border-[#38bdf8]/35">
          <CharacterAvatar
            speaker={speaker}
            expression={activeHint && speaker === 'hunter' ? activeHint.expression : scale.feedbackExpression}
            portraits={portraits}
            size="sm"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-bold ${
                  speaker === 'max' ? 'text-[#fbbf24]' : 'text-[#38bdf8]'
                }`}
              >
                {speaker === 'max' ? 'Max' : 'Hunter'}
                {scale.hintStep > 0 ? ` · Pista ${scale.hintStep}` : ''}
              </span>
              <button
                type="button"
                onClick={onReplayFeedbackVoice}
                aria-label="Escuchar voz"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#2a3644] hover:bg-[#38485a] text-[11px] text-[#f1f5f9] cursor-pointer"
              >
                <Volume2 className="w-3 h-3" />
                <span>Escuchar</span>
              </button>
            </div>
            <p className="text-xs md:text-sm text-[#f8fafc] leading-snug mt-0.5">{scale.feedbackText}</p>
          </div>
        </div>

        {/* Main Workshop Grid */}
        <div className="mt-3 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
          {/* Left 4 cols: Plano Vertical del Puente */}
          <div className="md:col-span-4 rounded-2xl bg-[#121922] border-2 border-[#78350f]/80 p-3.5 flex flex-col justify-between shadow-inner">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#fbbf24]">
                  Plano del Puente
                </span>
                <span className="text-[11px] text-[#94a3b8]">Derecha → Izquierda</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-center font-display tabular-nums items-center">
                <div />
                <div className="text-xs font-bold text-[#f59e0b]">C</div>
                <div className="text-xs font-bold text-[#34d399]">D</div>
                <div className="text-xs font-bold text-[#fbbf24]">U</div>

                <div className="text-[11px] text-[#94a3b8] text-right pr-1">Grúa</div>
                <div />
                <div className="flex justify-center">
                  {scale.carriedTen > 0 ? (
                    <span
                      data-testid="carry-ten-badge"
                      className="px-2 py-0.5 rounded-md bg-[#34d399] text-[#052e16] text-xs font-extrabold shadow animate-bounce"
                    >
                      +1
                    </span>
                  ) : (
                    <span className="text-xs text-[#334155]">·</span>
                  )}
                </div>
                <div />

                <div className="text-xs font-semibold text-[#38bdf8] text-right pr-1">Hunter</div>
                <div
                  className={`py-1 rounded-lg text-2xl font-bold ${
                    scale.step === 'add_c' ? 'bg-[#f59e0b]/25 text-[#fde047]' : 'text-[#e2e8f0]'
                  }`}
                >
                  {scale.warehouseLoaded ? '1' : '·'}
                </div>
                <div
                  className={`py-1 rounded-lg text-2xl font-bold ${
                    scale.step === 'add_d' ? 'bg-[#10b981]/25 text-[#34d399]' : 'text-[#e2e8f0]'
                  }`}
                >
                  {scale.warehouseLoaded ? '2' : '·'}
                </div>
                <div
                  className={`py-1 rounded-lg text-2xl font-bold ${
                    scale.step === 'add_u' || scale.step === 'tie_u' || scale.step === 'confirm_u'
                      ? 'bg-[#fbbf24]/25 text-[#fde047]'
                      : 'text-[#e2e8f0]'
                  }`}
                >
                  {scale.warehouseLoaded ? '5' : '·'}
                </div>

                <div className="text-xl font-bold text-[#fbbf24] text-right pr-1">+</div>
                <div
                  className={`py-1 rounded-lg text-2xl font-bold ${
                    scale.step === 'add_c' ? 'bg-[#f59e0b]/25 text-[#fde047]' : 'text-[#e2e8f0]'
                  }`}
                >
                  {scale.riverLoaded ? '3' : '·'}
                </div>
                <div
                  className={`py-1 rounded-lg text-2xl font-bold ${
                    scale.step === 'add_d' ? 'bg-[#10b981]/25 text-[#34d399]' : 'text-[#e2e8f0]'
                  }`}
                >
                  {scale.riverLoaded ? '0' : '·'}
                </div>
                <div
                  className={`py-1 rounded-lg text-2xl font-bold ${
                    scale.step === 'add_u' || scale.step === 'tie_u' || scale.step === 'confirm_u'
                      ? 'bg-[#fbbf24]/25 text-[#fde047]'
                      : 'text-[#e2e8f0]'
                  }`}
                >
                  {scale.riverLoaded ? '8' : '·'}
                </div>
              </div>

              <div className="my-2.5 border-t-2 border-[#78350f]" />

              <div className="grid grid-cols-4 gap-1.5 text-center font-display tabular-nums items-center">
                <div className="text-xs font-bold text-[#cbd5e1] text-right pr-1">Puente</div>
                <div
                  data-testid="machine-res-C"
                  className={`py-2 rounded-xl border-2 text-2xl font-bold transition-all ${
                    scale.step === 'add_c'
                      ? 'border-[#f59e0b] bg-[#36260c] text-[#fde047] ring-2 ring-[#f59e0b]/40'
                      : scale.resultC !== null
                        ? 'border-[#34d399] bg-[#0b2b20] text-[#fde047]'
                        : 'border-[#334155] bg-[#0d141c] text-[#64748b]'
                  }`}
                >
                  {scale.resultC !== null
                    ? scale.resultC
                    : scale.step === 'add_c'
                      ? scale.inputBuffer || '?'
                      : '?'}
                </div>
                <div
                  data-testid="machine-res-D"
                  className={`py-2 rounded-xl border-2 text-2xl font-bold transition-all ${
                    scale.step === 'add_d'
                      ? 'border-[#34d399] bg-[#0d2e24] text-[#34d399] ring-2 ring-[#34d399]/40'
                      : scale.resultD !== null
                        ? 'border-[#34d399] bg-[#0b2b20] text-[#34d399]'
                        : 'border-[#334155] bg-[#0d141c] text-[#64748b]'
                  }`}
                >
                  {scale.resultD !== null
                    ? scale.resultD
                    : scale.step === 'add_d'
                      ? scale.inputBuffer || '?'
                      : '?'}
                </div>
                <div
                  data-testid="machine-res-U"
                  className={`py-2 rounded-xl border-2 text-2xl font-bold transition-all ${
                    scale.step === 'confirm_u'
                      ? 'border-[#fbbf24] bg-[#36280d] text-[#fde047] ring-2 ring-[#fbbf24]/40'
                      : scale.resultU !== null
                        ? 'border-[#34d399] bg-[#0b2b20] text-[#fbbf24]'
                        : 'border-[#334155] bg-[#0d141c] text-[#64748b]'
                  }`}
                >
                  {scale.resultU !== null
                    ? scale.resultU
                    : scale.step === 'confirm_u'
                      ? scale.inputBuffer || '?'
                      : '?'}
                </div>
              </div>
            </div>

            {/* Visual Key Legend */}
            <div className="mt-3 pt-2.5 border-t border-[#263240] grid grid-cols-3 gap-1.5 text-[10px] text-[#cbd5e1]">
              <div className="flex items-center gap-1 bg-[#17202b] rounded-lg px-2 py-1">
                <LogIcon kind="hundred" className="w-4 h-4 shrink-0" />
                <span>C = 100</span>
              </div>
              <div className="flex items-center gap-1 bg-[#17202b] rounded-lg px-2 py-1">
                <LogIcon kind="ten" className="w-4 h-4 shrink-0" />
                <span>D = 10</span>
              </div>
              <div className="flex items-center gap-1 bg-[#17202b] rounded-lg px-2 py-1">
                <LogIcon kind="unit" className="w-4 h-4 shrink-0" />
                <span>U = 1</span>
              </div>
            </div>
          </div>

          {/* Right 8 cols: Mesa de Juego del Puente */}
          <div className="md:col-span-8 rounded-2xl bg-[#16202b] border-2 border-[#38bdf8]/35 p-3.5 flex flex-col justify-between gap-3">
            {/* STEP 1: Pull the 2 Ramp Levers */}
            {scale.step === 'load' && (
              <div className="flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-display text-base md:text-lg font-bold text-[#fde047]">
                    Paso 1 · ¡Tira de las palancas para soltar la madera!
                  </h3>
                  <p className="text-xs text-[#cbd5e1]">
                    Baja los troncos del almacén de Hunter y los que pescaste en el río hacia la mesa de armado.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
                  <button
                    type="button"
                    data-testid="load-warehouse-btn"
                    disabled={scale.warehouseLoaded}
                    onClick={() => onLoadHopper('warehouse')}
                    className={`group p-4 rounded-2xl border-2 text-left transition-all ${
                      scale.warehouseLoaded
                        ? 'border-[#34d399]/70 bg-[#0e2920]'
                        : 'border-[#38bdf8] bg-gradient-to-br from-[#163046] to-[#0f2233] hover:scale-[1.02] cursor-pointer shadow-lg'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
                        Palanca Azul · Hunter
                      </span>
                      {scale.warehouseLoaded ? (
                        <CheckCircle2 className="w-5 h-5 text-[#34d399]" />
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-[#38bdf8] text-[#082032] text-[10px] font-bold">
                          ¡TIRAR!
                        </span>
                      )}
                    </div>
                    <div className="flex items-end justify-between mt-2">
                      <div>
                        <div className="font-display text-3xl font-bold text-[#faf4e6] tabular-nums">
                          125
                        </div>
                        <div className="text-[11px] text-[#cbd5e1]">1 bloque · 2 atados · 5 sueltos</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <LogIcon kind="hundred" tone="sky" className="w-8 h-8" />
                        <LogIcon kind="ten" className="w-6 h-6" />
                        <LogIcon kind="unit" tone="sky" className="w-5 h-5" />
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="load-river-btn"
                    disabled={scale.riverLoaded}
                    onClick={() => onLoadHopper('river')}
                    className={`group p-4 rounded-2xl border-2 text-left transition-all ${
                      scale.riverLoaded
                        ? 'border-[#34d399]/70 bg-[#0e2920]'
                        : collectedRiverTotal >= LEVEL2_COLLECT_TARGET
                          ? 'border-[#fbbf24] bg-gradient-to-br from-[#3d2b12] to-[#261a0a] hover:scale-[1.02] cursor-pointer shadow-lg'
                          : 'border-[#475569] bg-[#1a222b] opacity-75 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                        Palanca Dorada · Max
                      </span>
                      {scale.riverLoaded ? (
                        <CheckCircle2 className="w-5 h-5 text-[#34d399]" />
                      ) : collectedRiverTotal >= LEVEL2_COLLECT_TARGET ? (
                        <span className="px-2 py-0.5 rounded bg-[#fbbf24] text-[#181209] text-[10px] font-bold">
                          ¡TIRAR!
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-end justify-between mt-2">
                      <div>
                        <div className="font-display text-3xl font-bold text-[#faf4e6] tabular-nums">
                          {collectedRiverTotal}
                        </div>
                        <div className="text-[11px] text-[#cbd5e1]">
                          {collectedRiverTotal >= LEVEL2_COLLECT_TARGET
                            ? '3 bloques de 100 · 8 sueltos'
                            : `Faltan ${LEVEL2_COLLECT_TARGET - collectedRiverTotal} del río`}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <LogIcon kind="hundred" className="w-8 h-8" />
                        <LogIcon kind="unit" className="w-5 h-5" />
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2A: Launch 5 Hunter Logs + 8 Max Logs onto Floating 10-Log Raft */}
            {scale.step === 'add_u' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base md:text-lg font-bold text-[#fde047]">
                    Unidades · ¡Llena la balsa flotante de 10 troncos!
                  </h3>
                  <span className="px-2 py-0.5 rounded-lg bg-[#fbbf24]/20 text-xs font-bold text-[#fde047]">
                    Columna U
                  </span>
                </div>

                {/* Launchers: Blue Slide + Golden Trampoline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#0e2030] border-2 border-[#38bdf8]/45 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#38bdf8]">Tobogán de Hunter (5)</span>
                      <span className="text-[11px] text-[#cbd5e1]">
                        {scale.uHunterInBox ? 'En la balsa ✓' : '5 listos'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 min-h-[30px]">
                      {scale.uHunterInBox ? (
                        <span className="text-xs font-semibold text-[#34d399]">¡Bajaron al agua!</span>
                      ) : (
                        Array.from({ length: 5 }).map((_, i) => (
                          <LogIcon key={i} kind="unit" tone="sky" className="w-6 h-6" />
                        ))
                      )}
                    </div>
                    <button
                      type="button"
                      data-testid="move-units-hunter-btn"
                      disabled={scale.uHunterInBox}
                      onClick={() => onMoveUnits('hunter')}
                      className="w-full py-2 rounded-xl bg-[#38bdf8] hover:bg-[#7dd3fc] disabled:opacity-40 text-[#082032] font-bold text-xs cursor-pointer shadow"
                    >
                      {scale.uHunterInBox ? 'Ya saltaron ✓' : '¡Soltar 5 por el tobogán!'}
                    </button>
                  </div>

                  <div className="p-3 rounded-2xl bg-[#271e10] border-2 border-[#fbbf24]/45 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#fbbf24]">
                        Trampolín de Max ({8 - scale.uMaxLogsInBox} por saltar)
                      </span>
                    </div>
                    <div className="flex items-center gap-1 flex-wrap min-h-[30px]">
                      {scale.uMaxLogsInBox >= 8 ? (
                        <span className="text-xs font-semibold text-[#34d399]">¡Todos en la balsa!</span>
                      ) : (
                        Array.from({ length: 8 - scale.uMaxLogsInBox }).map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => onMoveUnits('maxOne')}
                            aria-label="Rebotar 1 tronco de Max a la balsa"
                            className="p-1 rounded-lg bg-[#3b2c15] hover:bg-[#5c421c] hover:-translate-y-0.5 border border-[#fbbf24]/60 cursor-pointer transition-transform"
                          >
                            <LogIcon kind="unit" className="w-5 h-5" />
                          </button>
                        ))
                      )}
                    </div>
                    <button
                      type="button"
                      data-testid="move-units-max-btn"
                      disabled={scale.uMaxLogsInBox >= 8}
                      onClick={() => onMoveUnits('maxAll')}
                      className="w-full py-2 rounded-xl bg-[#fbbf24] hover:bg-[#fde047] disabled:opacity-40 text-[#181209] font-bold text-xs cursor-pointer shadow"
                    >
                      {scale.uMaxLogsInBox >= 8 ? 'Ya saltaron ✓' : '¡Rebotar los 8 al agua!'}
                    </button>
                  </div>
                </div>

                {/* Floating 10-Slot Golden Raft + 3 Shore Overflow Slots */}
                <div className="p-3 rounded-2xl bg-gradient-to-r from-[#0b2a3c] via-[#0e364d] to-[#1a2936] border-2 border-[#38bdf8]/40">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-[#7dd3fc]">
                      Balsa de 10 en el Río ({Math.min(10, uBoxLogs.length)}/10)
                    </span>
                    <span className="font-bold text-[#fde047]">
                      {uBoxLogs.length > 10 ? `¡${uBoxLogs.length - 10} cayeron a la orilla!` : 'Orilla extra (3)'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="grid grid-cols-5 gap-1.5 p-2.5 rounded-2xl border-2 border-[#fbbf24]/75 bg-[#362614]/85 shadow-inner">
                      {Array.from({ length: 10 }).map((_, slotIdx) => {
                        const kind = uBoxLogs[slotIdx];
                        return (
                          <div
                            key={slotIdx}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 transition-all ${
                              kind
                                ? kind === 'hunter'
                                  ? 'bg-[#0e324a] border-[#38bdf8] scale-105'
                                  : 'bg-[#452e10] border-[#fbbf24] scale-105'
                                : 'bg-[#1a1612]/60 border-dashed border-[#fbbf24]/30'
                            }`}
                          >
                            {kind && (
                              <LogIcon
                                kind="unit"
                                tone={kind === 'hunter' ? 'sky' : 'amber'}
                                className="w-6 h-6"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 p-2.5 rounded-2xl border-2 border-dashed border-[#64748b] bg-[#16212b]/85">
                      {Array.from({ length: 3 }).map((_, extraIdx) => {
                        const kind = uBoxLogs[10 + extraIdx];
                        return (
                          <div
                            key={extraIdx}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 ${
                              kind
                                ? 'bg-[#452e10] border-[#fbbf24]'
                                : 'bg-[#0c141c]/60 border-[#334155]'
                            }`}
                          >
                            {kind && <LogIcon kind="unit" className="w-6 h-6" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2B: Interactive Golden Lasso Drag/Swipe or Click on the 10-Raft */}
            {scale.step === 'tie_u' && (
              <div className="flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base md:text-lg font-bold text-[#fde047]">
                      ¡La balsa de 10 se llenó! Lanza tu Lazo Mágico
                    </h3>
                    <p className="text-xs text-[#cbd5e1]">
                      Desliza el dedo o ratón sobre los <strong>10 troncos de la balsa</strong> (o tócalos) para amarrar 1 atado de Decena.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-[#065f46] border border-[#34d399] text-xs font-bold text-[#a7f3d0] tabular-nums shrink-0">
                    {scale.selectedUnitIndices.length} / 10
                  </span>
                </div>

                <div
                  className="p-3 rounded-2xl bg-gradient-to-r from-[#0c2d40] via-[#10384e] to-[#1a2835] border-2 border-[#fbbf24]/60 flex flex-wrap items-center justify-center gap-4 select-none"
                  onPointerLeave={() => setLassoDragging(false)}
                >
                  {/* 10-Log Raft Cluster */}
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#fde047]">
                      Balsa Dorada (10 troncos)
                    </span>
                    <div
                      className={`grid grid-cols-5 gap-1.5 p-2.5 rounded-2xl border-2 transition-colors ${
                        scale.selectedUnitIndices.length === 10
                          ? 'border-[#34d399] bg-[#0b2f24] ring-2 ring-[#34d399]/50'
                          : 'border-[#fbbf24] bg-[#2e2212]'
                      }`}
                    >
                      {Array.from({ length: 10 }).map((_, i) => {
                        const selected = scale.selectedUnitIndices.includes(i);
                        return (
                          <button
                            key={i}
                            type="button"
                            data-testid={`tie-unit-${i}`}
                            onPointerDown={() => {
                              setLassoDragging(true);
                              onToggleSelectUnit(i);
                            }}
                            onPointerEnter={() => {
                              if (lassoDragging) onLassoUnit(i);
                            }}
                            aria-label={`Seleccionar tronco suelto ${i + 1}`}
                            className={`p-1.5 rounded-xl border-2 cursor-pointer transition-all ${
                              selected
                                ? 'bg-[#854d0e] border-[#fde047] scale-110 ring-2 ring-[#fde047]/70'
                                : 'bg-[#1f1912] border-[#78350f] hover:border-[#fbbf24]'
                            }`}
                          >
                            <LogIcon kind="unit" tone={i < 5 ? 'sky' : 'amber'} className="w-6 h-6" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3 Shore Logs */}
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">
                      En la orilla (3)
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 p-2.5 rounded-2xl border border-[#64748b] bg-[#141d27]">
                      {[10, 11, 12].map((i) => {
                        const selected = scale.selectedUnitIndices.includes(i);
                        return (
                          <button
                            key={i}
                            type="button"
                            data-testid={`tie-unit-${i}`}
                            onPointerDown={() => {
                              setLassoDragging(true);
                              onToggleSelectUnit(i);
                            }}
                            onPointerEnter={() => {
                              if (lassoDragging) onLassoUnit(i);
                            }}
                            aria-label={`Seleccionar tronco suelto ${i + 1}`}
                            className={`p-1.5 rounded-xl border-2 cursor-pointer transition-all ${
                              selected
                                ? 'bg-[#854d0e] border-[#fde047] scale-105 ring-2 ring-[#fde047]/60'
                                : 'bg-[#211b14] border-[#475569] hover:border-[#fbbf24]'
                            }`}
                          >
                            <LogIcon kind="unit" className="w-6 h-6" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    data-testid="select-ten-frame-btn"
                    onClick={onSelectTenAuto}
                    className="px-4 py-2.5 rounded-xl bg-[#273240] hover:bg-[#334155] border border-[#fbbf24]/60 text-[#fde047] font-bold text-xs cursor-pointer"
                  >
                    🪄 Lazar los 10 de la balsa
                  </button>
                  <button
                    type="button"
                    data-testid="tie-10-units-btn"
                    onClick={onTieSelectedUnits}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] hover:brightness-110 text-[#181209] font-extrabold text-sm shadow-lg cursor-pointer"
                  >
                    🪢 ¡Amarrar 10 y Subir con Grúa (+1 D)! ({scale.selectedUnitIndices.length}/10)
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2C / 3 / 4: Visual Build + Wooden Number Planks + Beaver Hammer */}
            {(scale.step === 'confirm_u' || scale.step === 'add_d' || scale.step === 'add_c') && (
              <div className="flex flex-col gap-3">
                {scale.step === 'confirm_u' && (
                  <div className="p-3 rounded-2xl bg-[#101c28] border-2 border-[#fbbf24]/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#34d399]">
                        <Anchor className="w-4 h-4" />
                        ¡La grúa subió 1 atado de 10 a las Decenas (+1)!
                      </span>
                      <LogIcon kind="ten" className="w-7 h-7" />
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0a131c] border border-[#475569] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs text-[#cbd5e1] mb-1">
                          Troncos sueltos que quedaron en la orilla:
                        </div>
                        <div className="flex items-center gap-2">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <div
                              key={i}
                              className="p-2 rounded-xl bg-[#2f2313] border-2 border-[#fbbf24]/70"
                            >
                              <LogIcon kind="unit" className="w-6 h-6" />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-[#fde047]">
                          ¿Cuántos troncos sueltos quedan?
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {scale.step === 'add_d' && (
                  <div className="p-3 rounded-2xl bg-[#101c28] border-2 border-[#34d399]/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#34d399]">
                        Pasarela de Decenas · Baja los atados verdes
                      </span>
                    </div>
                    <div className="grid grid-cols-1 xs:grid-cols-3 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        data-testid="move-tens-carry-btn"
                        disabled={scale.dCarryInBox}
                        onClick={() => onMoveTens('carry')}
                        className="p-2.5 rounded-xl bg-[#2a210f] hover:bg-[#3f3116] disabled:opacity-45 border-2 border-[#fbbf24]/70 text-left cursor-pointer touch-manipulation"
                      >
                        <div className="text-[11px] font-bold text-[#fde047]">Grúa (+1 Llevo)</div>
                        <div className="flex items-center gap-1 mt-1">
                          <LogIcon kind="ten" className="w-6 h-6" />
                        </div>
                        <div className="text-[10px] text-[#cbd5e1] mt-1">
                          {scale.dCarryInBox ? 'En pasarela ✓' : '¡Soltar gancho!'}
                        </div>
                      </button>

                      <button
                        type="button"
                        data-testid="move-tens-hunter-btn"
                        disabled={scale.dHunterInBox}
                        onClick={() => onMoveTens('hunter')}
                        className="p-2.5 rounded-xl bg-[#112638] hover:bg-[#193852] disabled:opacity-45 border-2 border-[#38bdf8]/70 text-left cursor-pointer touch-manipulation"
                      >
                        <div className="text-[11px] font-bold text-[#38bdf8]">Hunter (2)</div>
                        <div className="flex items-center gap-1 mt-1">
                          <LogIcon kind="ten" className="w-6 h-6" />
                          <LogIcon kind="ten" className="w-6 h-6" />
                        </div>
                        <div className="text-[10px] text-[#cbd5e1] mt-1">
                          {scale.dHunterInBox ? 'En pasarela ✓' : '¡Bajar 2 atados!'}
                        </div>
                      </button>

                      <div className="p-2.5 rounded-xl bg-[#131b24] border border-[#334155]">
                        <div className="text-[11px] font-bold text-[#94a3b8]">Max (0)</div>
                        <div className="text-xs text-[#64748b] mt-2">Sin atados de diez</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#0a131c] border border-[#475569] min-h-[52px] flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-semibold text-[#94a3b8]">Pasarela:</span>
                      {scale.dCarryInBox && <LogIcon kind="ten" className="w-8 h-8" />}
                      {scale.dHunterInBox && (
                        <>
                          <LogIcon kind="ten" className="w-8 h-8" />
                          <LogIcon kind="ten" className="w-8 h-8" />
                        </>
                      )}
                      {!scale.dCarryInBox && !scale.dHunterInBox && (
                        <span className="text-xs text-[#64748b]">Suelta los atados arriba</span>
                      )}
                      {isCountStepReady && (
                        <span className="ml-auto text-xs font-bold text-[#34d399]">
                          ¿Cuántos atados de 10 son?
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {scale.step === 'add_c' && (
                  <div className="p-3 rounded-2xl bg-[#101c28] border-2 border-[#f59e0b]/55 space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#f59e0b]">
                      Pilares del Puente · Coloca los grandes bloques de 100
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-testid="move-hundreds-hunter-btn"
                        disabled={scale.cHunterInBox}
                        onClick={() => onMoveHundreds('hunter')}
                        className="p-2.5 rounded-xl bg-[#112638] hover:bg-[#193852] disabled:opacity-45 border-2 border-[#38bdf8]/70 flex items-center justify-between cursor-pointer"
                      >
                        <div className="text-left">
                          <div className="text-xs font-bold text-[#38bdf8]">Hunter (1 bloque)</div>
                          <div className="text-[11px] text-[#cbd5e1]">
                            {scale.cHunterInBox ? 'Colocado ✓' : '¡Colocar bloque de 100!'}
                          </div>
                        </div>
                        <LogIcon kind="hundred" tone="sky" className="w-9 h-9" />
                      </button>

                      <div className="p-2.5 rounded-xl bg-[#2a210f] border-2 border-[#fbbf24]/65 flex items-center justify-between gap-2">
                        <div className="text-left">
                          <div className="text-xs font-bold text-[#fbbf24]">
                            Max ({3 - scale.cMaxBlocksInBox} bloques)
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {Array.from({ length: 3 - scale.cMaxBlocksInBox }).map((_, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => onMoveHundreds('maxOne')}
                                aria-label="Colocar 1 bloque de centena de Max"
                                className="p-0.5 rounded bg-[#3f2f12] hover:bg-[#5f461a] cursor-pointer"
                              >
                                <LogIcon kind="hundred" className="w-7 h-7" />
                              </button>
                            ))}
                          </div>
                        </div>
                        <button
                          type="button"
                          data-testid="move-hundreds-max-btn"
                          disabled={scale.cMaxBlocksInBox >= 3}
                          onClick={() => onMoveHundreds('maxAll')}
                          className="px-3 py-1.5 rounded-xl bg-[#fbbf24] hover:bg-[#fde047] disabled:opacity-40 text-[#181209] font-bold text-xs cursor-pointer"
                        >
                          {scale.cMaxBlocksInBox >= 3 ? 'Listos ✓' : '¡Colocar 3!'}
                        </button>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#0a131c] border border-[#475569] min-h-[56px] flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-semibold text-[#94a3b8]">Pilares:</span>
                      {scale.cHunterInBox && <LogIcon kind="hundred" tone="sky" className="w-9 h-9" />}
                      {Array.from({ length: scale.cMaxBlocksInBox }).map((_, i) => (
                        <LogIcon key={i} kind="hundred" className="w-9 h-9" />
                      ))}
                      {!scale.cHunterInBox && scale.cMaxBlocksInBox === 0 && (
                        <span className="text-xs text-[#64748b]">Baja los bloques de 100 arriba</span>
                      )}
                      {isCountStepReady && (
                        <span className="ml-auto text-xs font-bold text-[#fde047]">
                          ¿Cuántos pilares de 100 hay?
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Carved Wooden Number Planks + Beaver Hammer */}
                {isCountStepReady && (
                  <div className="p-3 rounded-2xl bg-[#1c1610] border-2 border-[#78350f] space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#fbbf24]">
                        Elige la tablilla de madera y clávala en el puente:
                      </span>
                      <span className="font-display text-sm font-bold text-[#fde047]">
                        Elegida: {scale.inputBuffer || '—'}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                        <button
                          key={d}
                          type="button"
                          data-testid={`keypad-${d}`}
                          onClick={() => onAppendDigit(d)}
                          className={`py-2 rounded-xl border-2 font-display text-base sm:text-lg font-extrabold cursor-pointer transition-all shadow touch-manipulation ${
                            scale.inputBuffer === d
                              ? 'bg-gradient-to-b from-[#fde047] to-[#f59e0b] border-[#fffbeb] text-[#181209] scale-105'
                              : 'bg-gradient-to-b from-[#4a3219] to-[#342210] hover:from-[#5e4020] hover:to-[#452c14] border-[#92400e] text-[#fef3c7]'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                      <button
                        type="button"
                        data-testid="keypad-backspace"
                        onClick={onBackspace}
                        aria-label="Quitar tablilla"
                        className="col-span-5 sm:col-span-2 py-2 rounded-xl bg-[#382121] hover:bg-[#4d2c2c] border-2 border-[#ef4444]/45 text-xs font-bold text-[#fecaca] flex items-center justify-center gap-1 cursor-pointer touch-manipulation"
                      >
                        <Delete className="w-4 h-4" />
                        <span>Quitar</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      data-testid="submit-sum-step-btn"
                      disabled={scale.inputBuffer.length === 0}
                      onClick={onSubmitAnswer}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#fbbf24] via-[#f59e0b] to-[#eab308] hover:brightness-110 disabled:opacity-40 text-[#181209] font-extrabold text-sm shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Hammer className="w-4 h-4" />
                      <span>
                        {scale.step === 'confirm_u'
                          ? '¡Clavar Barandas (U) en el Puente!'
                          : scale.step === 'add_d'
                            ? '¡Clavar Pasarela (D) en el Puente!'
                            : '¡Clavar Pilares (C) y Terminar Puente!'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 5: Complete! */}
            {scale.step === 'complete' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-3 gap-3">
                <div className="w-14 h-14 rounded-full bg-[#10b981]/25 border-2 border-[#34d399] flex items-center justify-center shadow-lg">
                  <Sparkles className="w-7 h-7 text-[#fde047]" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#34d399]">
                    ¡Puente Armado al 100%!
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#fde047] tabular-nums mt-0.5">
                    125 + 308 = 433 Troncos Firmes
                  </h3>
                  <p className="text-xs md:text-sm text-[#cbd5e1] mt-1 max-w-md">
                    ¡Terminaste la suma final! En seguida comienza el video de despedida de Hunter y Max rumbo al Nivel 3.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="proceed-to-totem-btn"
                  onClick={onProceedToTotem}
                  className="px-6 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#34d399] text-[#052e16] font-extrabold text-sm shadow-lg cursor-pointer"
                >
                  Ver Despedida Final del Nivel 2
                </button>
              </div>
            )}

            {!scale.unlocked && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  data-testid="verify-river-scale-btn"
                  onClick={onVerifyHint}
                  className="px-3.5 py-1.5 rounded-lg bg-[#273240] hover:bg-[#334155] text-xs font-semibold text-[#7dd3fc] cursor-pointer"
                >
                  Pedir pista a Hunter
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
