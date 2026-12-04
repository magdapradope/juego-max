import { Compass, Flashlight, Layers, X } from 'lucide-react';
import type { ExtractionTankState, HudSnapshot } from '../game/types';

export function UnitLightSvg({
  lit = true,
  className = 'w-11 h-11',
}: {
  lit?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect
        x="15"
        y="34"
        width="18"
        height="7"
        rx="2.5"
        fill="#785328"
        stroke="#d4a359"
        strokeWidth="1.5"
      />
      <rect x="20" y="29" width="8" height="6" rx="1.5" fill="#475569" />
      <polygon
        points="24,6 35,17 24,30 13,17"
        fill={lit ? '#38bdf8' : '#334155'}
        stroke={lit ? '#e0f2fe' : '#64748b'}
        strokeWidth="2"
      />
      <polygon
        points="24,10 29,17 24,25 19,17"
        fill={lit ? '#bae6fd' : '#475569'}
        fillOpacity={lit ? '0.85' : '0.45'}
      />
      {lit && <circle cx="24" cy="17" r="14" fill="#38bdf8" fillOpacity="0.16" />}
    </svg>
  );
}

export function TenClusterLightSvg({
  lit = true,
  className = 'w-11 h-11',
}: {
  lit?: boolean;
  className?: string;
}) {
  const dots = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect
        x="5"
        y="10"
        width="38"
        height="28"
        rx="5"
        fill="#1e293b"
        stroke={lit ? '#34d399' : '#64748b'}
        strokeWidth="2"
      />
      <rect x="8" y="13" width="32" height="22" rx="3" fill="#0f172a" />
      {dots.map((i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        return (
          <circle
            key={i}
            cx={12.5 + col * 5.75}
            cy={19.5 + row * 9}
            r="2.35"
            fill={lit ? '#34d399' : '#475569'}
            stroke={lit ? '#d1fae5' : '#94a3b8'}
            strokeWidth="0.7"
          />
        );
      })}
    </svg>
  );
}

export function HundredCoreLightSvg({
  lit = true,
  className = 'w-11 h-11',
}: {
  lit?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      {lit && <circle cx="24" cy="20" r="17" fill="#fbbf24" fillOpacity="0.18" />}
      <polygon
        points="14,35 34,35 37,42 11,42"
        fill="#3b4e6b"
        stroke="#d4a359"
        strokeWidth="1.5"
      />
      <rect x="17" y="30" width="14" height="5" rx="1.5" fill="#92400e" stroke="#fbbf24" strokeWidth="1" />
      <polygon
        points="24,4 34,17 24,31 14,17"
        fill={lit ? '#fbbf24' : '#334155'}
        stroke={lit ? '#fef08a' : '#94a3b8'}
        strokeWidth="2"
      />
      <polygon
        points="24,8 29,17 24,26 19,17"
        fill={lit ? '#fef9c3' : '#475569'}
        fillOpacity={lit ? '0.85' : '0.4'}
      />
    </svg>
  );
}

interface CaveLightsVisualLegendProps {
  collectedU?: number;
  collectedD?: number;
  collectedC?: number;
  unlocked?: boolean;
  stage1Done?: boolean;
  stage2Done?: boolean;
  stage3Done?: boolean;
  activeStage?: 1 | 2 | 3 | 4;
  compact?: boolean;
}

export function CaveLightsVisualLegend({
  collectedU,
  collectedD,
  collectedC,
  unlocked = false,
  stage1Done,
  stage2Done,
  stage3Done,
  compact = false,
}: CaveLightsVisualLegendProps) {
  const uCount = collectedU ?? (stage1Done ? 5 : 0);
  const dCount = collectedD ?? (stage2Done ? 7 : 0);
  const cCount = collectedC ?? (stage3Done ? 2 : 0);
  const uDone = uCount >= 5;
  const dDone = dCount >= 7;
  const cDone = cCount >= 2;

  return (
    <div
      data-testid="cave-lights-visual-legend"
      className={`grid grid-cols-1 sm:grid-cols-3 ${compact ? 'gap-2' : 'gap-3'}`}
    >
      {/* Unidades (1 luz c/u -> 5 U = 5) */}
      <div
        className={`rounded-xl border p-2.5 flex items-center gap-2.5 ${
          uDone || unlocked
            ? 'bg-[#09272b] border-[#34d399]/70 text-[#d1fae5]'
            : 'bg-[#10243d] border-[#38bdf8]/65 text-[#f1f5f9]'
        }`}
      >
        <div className="shrink-0 rounded-lg bg-[#09111f] border border-[#38bdf8]/40 p-1">
          <UnitLightSvg lit={true} className={compact ? 'w-9 h-9' : 'w-11 h-11'} />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#7dd3fc]">
            Unidades · 1 luz c/u
          </div>
          <div className="text-xs sm:text-sm font-bold text-[#faf4e6] leading-tight">
            {uDone ? '✓ 5/5 Unidades listas' : `${uCount}/5 Unidades azules`}
          </div>
          <div className="text-[11px] text-[#94a3b8] leading-snug">
            Ala Oeste · ×1 = 5 U
          </div>
        </div>
      </div>

      {/* Decenas (10 luces c/u -> 7 D = 70) */}
      <div
        className={`rounded-xl border p-2.5 flex items-center gap-2.5 ${
          dDone || unlocked
            ? 'bg-[#0b2a22] border-[#34d399]/70 text-[#d1fae5]'
            : 'bg-[#0f2922] border-[#34d399]/60 text-[#f1f5f9]'
        }`}
      >
        <div className="shrink-0 rounded-lg bg-[#09111f] border border-[#34d399]/40 p-1">
          <TenClusterLightSvg lit={true} className={compact ? 'w-9 h-9' : 'w-11 h-11'} />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#6ee7b7]">
            Decenas · 10 luces c/u
          </div>
          <div className="text-xs sm:text-sm font-bold text-[#faf4e6] leading-tight">
            {dDone ? '✓ 7/7 Decenas (70)' : `${dCount}/7 Decenas (×10)`}
          </div>
          <div className="text-[11px] text-[#94a3b8] leading-snug">
            Ala Este · ×10 = 70 D
          </div>
        </div>
      </div>

      {/* Centenas (100 luces c/u -> 2 C = 200) */}
      <div
        className={`rounded-xl border p-2.5 flex items-center gap-2.5 ${
          cDone || unlocked
            ? 'bg-[#2a210c] border-[#fbbf24]/80 text-[#fef3c7]'
            : 'bg-[#231d0c] border-[#fbbf24]/60 text-[#f1f5f9]'
        }`}
      >
        <div className="shrink-0 rounded-lg bg-[#09111f] border border-[#fbbf24]/45 p-1">
          <HundredCoreLightSvg lit={true} className={compact ? 'w-9 h-9' : 'w-11 h-11'} />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wide text-[#fde047]">
            Centenas · 100 luces c/u
          </div>
          <div className="text-xs sm:text-sm font-bold text-[#faf4e6] leading-tight">
            {cDone ? '✓ 2/2 Núcleos (200)' : `${cCount}/2 Núcleos (×100)`}
          </div>
          <div className="text-[11px] text-[#94a3b8] leading-snug">
            Cámara Norte · ×100 = 200 C
          </div>
        </div>
      </div>
    </div>
  );
}

interface CaveLightsGuideModalProps {
  hud: HudSnapshot;
  tank: ExtractionTankState;
  onClose: () => void;
  onOpenMap: () => void;
}

export function CaveLightsGuideModal({
  hud,
  tank,
  onClose,
  onOpenMap,
}: CaveLightsGuideModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#060913]/88">
      <div
        role="dialog"
        aria-label="Guía visual: qué buscar en la cueva y tipos de luces"
        data-testid="cave-lights-guide-modal"
        className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto touch-scroll rounded-2xl border-2 border-[#38bdf8]/65 bg-[#0e1526] text-[#faf4e6] shadow-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#38bdf8]/25">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0f2942] border border-[#38bdf8]/55 flex items-center justify-center text-[#7dd3fc]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#fde047]">
                ¿Qué debes buscar en la cueva?
              </h2>
              <p className="text-xs text-[#cbd5e1]">
                En el tanque había 523 luces y 275 siguen encendidas en los túneles. ¡Recoge Unidades, Decenas y Centenas en la misma misión!
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-lights-guide-btn"
            onClick={onClose}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-xs sm:text-sm cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Volver [V]</span>
          </button>
        </div>

        {/* Visual Showcase of U / D / C Lights */}
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#7dd3fc]">
            Así lucen las luces de Unidades, Decenas y Centenas
          </div>
          <CaveLightsVisualLegend
            collectedU={tank.collectedU}
            collectedD={tank.collectedD}
            collectedC={tank.collectedC}
            unlocked={tank.unlocked}
          />
        </div>

        {/* Unified mission guide */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-[#131d33] border border-[#38bdf8]/40 p-3 space-y-1.5">
            <div className="font-bold text-[#7dd3fc] flex items-center gap-1.5">
              <Flashlight className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>1. Ilumina y recoge 275 luces [F]</span>
            </div>
            <p className="text-[#cbd5e1] leading-relaxed">
              Pulsa <strong className="text-[#7dd3fc]">[F]</strong> para encender tu Linterna de Cristal. Toda la cueva está abierta: acércate a las 5 Unidades (×1), 7 Decenas (×10) y 2 Centenas (×100) para recogerlas.
            </p>
          </div>

          <div className="rounded-xl bg-[#131d33] border border-[#fbbf24]/45 p-3 space-y-1.5">
            <div className="font-bold text-[#fde047] flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#fbbf24] inline-block" />
              <span>2. Enigma final en la Máquina Central [E]</span>
            </div>
            <p className="text-[#cbd5e1] leading-relaxed">
              Cuando reúnas las 275 luces, vuelve junto a Luna y pulsa <strong className="text-[#fde047]">[E]</strong> en la Máquina Central. Allí resolverás toda la resta 523 − 275 para iluminar la cueva y forjar la Llave del Destello.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="text-xs text-[#94a3b8]">
            Progreso actual: <strong className="text-[#fde047]">{tank.collectedTotal} / 275</strong> luces ·{' '}
            <strong className="text-[#7dd3fc]">{hud.seedsFoundCount}/{hud.seedsTotalCount}</strong> piezas
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMap();
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1e1b4b] hover:bg-[#312e81] border border-[#a78bfa]/55 text-xs font-semibold text-[#ddd6fe] cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Ver Mapa Completo [Tab]</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
