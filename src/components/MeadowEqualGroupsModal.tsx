import { useState } from 'react';
import { HelpCircle, Scale, Sparkles, Volume2, X } from 'lucide-react';
import { CheckCircle2 } from 'lucide-react';
import {
  formatRepeatedAddition,
  getStationRemainingFood,
  MEADOW_STATIONS,
} from '../game/level4Rules';
import type { PortraitMap } from '../game/portraitCropping';
import type {
  MeadowFoodKind,
  MeadowState,
  MeadowStationId,
} from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';

interface MeadowEqualGroupsModalProps {
  meadow: MeadowState;
  portraits: PortraitMap;
  onSelectStation: (stationId: MeadowStationId) => void;
  onAddToBin: (stationId: MeadowStationId, binIndex: number, amount?: number) => void;
  onRemoveFromBin: (stationId: MeadowStationId, binIndex: number, amount?: number) => void;
  onMoveBetweenBins: (stationId: MeadowStationId, fromIndex: number, toIndex: number) => void;
  onVerifyStation: (stationId: MeadowStationId) => void;
  onRequestHint: (stationId: MeadowStationId) => void;
  onReplayVoice: () => void;
  onOpenMagicBasket: () => void;
  onClose: () => void;
}

export function MeadowFoodSvg({
  kind,
  ghost = false,
  className = 'w-6 h-6',
}: {
  kind: MeadowFoodKind;
  ghost?: boolean;
  className?: string;
}) {
  const opacityClass = ghost ? 'opacity-35 grayscale' : '';
  if (kind === 'carrot') {
    return (
      <svg viewBox="0 0 32 32" className={`${className} ${opacityClass}`} aria-hidden="true">
        <path d="M16 4 C13 7, 15 9, 16 10 C17 9, 19 7, 16 4 Z" fill="#16a34a" />
        <path d="M12 6 C14 9, 16 10, 16 10 C16 10, 14 7, 12 6 Z" fill="#22c55e" />
        <path d="M20 6 C18 9, 16 10, 16 10 C16 10, 18 7, 20 6 Z" fill="#22c55e" />
        <path d="M10.5 11 C10.5 9.2, 21.5 9.2, 21.5 11 L17.3 27.5 C16.9 29, 15.1 29, 14.7 27.5 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.2" />
        <path d="M13 15 H17 M14 19.5 H17.5" stroke="#fed7aa" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'apple') {
    return (
      <svg viewBox="0 0 32 32" className={`${className} ${opacityClass}`} aria-hidden="true">
        <path d="M16 8 C16 5.5, 17.8 4, 19.5 3.5" stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M16.5 7 C19.5 4.5, 22.5 5.5, 21.5 8 C19.8 8.8, 17.5 8.5, 16.5 7 Z" fill="#22c55e" />
        <path
          d="M16 9.5 C12 7.5, 6.5 10.5, 6.5 16.5 C6.5 23, 11 27.5, 14.2 27.5 C15.2 27.5, 15.6 26.8, 16 26.8 C16.4 26.8, 16.8 27.5, 17.8 27.5 C21 27.5, 25.5 23, 25.5 16.5 C25.5 10.5, 20 7.5, 16 9.5 Z"
          fill="#ef4444"
          stroke="#991b1b"
          strokeWidth="1.2"
        />
        <ellipse cx="11.5" cy="14" rx="1.8" ry="3.4" transform="rotate(-18 11.5 14)" fill="#fca5a5" fillOpacity="0.65" />
      </svg>
    );
  }
  if (kind === 'berry') {
    return (
      <svg viewBox="0 0 32 32" className={`${className} ${opacityClass}`} aria-hidden="true">
        <path d="M13 7 L16 10 L19 7 L17.5 10.5 L14.5 10.5 Z" fill="#22c55e" />
        <circle cx="13" cy="15" r="5" fill="#7c3aed" stroke="#4c1d95" strokeWidth="1" />
        <circle cx="19" cy="15.5" r="5" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="1" />
        <circle cx="16" cy="21" r="5.3" fill="#6d28d9" stroke="#4c1d95" strokeWidth="1" />
        <circle cx="11.5" cy="13.5" r="1.4" fill="#ddd6fe" fillOpacity="0.7" />
        <circle cx="17.8" cy="14" r="1.4" fill="#ddd6fe" fillOpacity="0.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className={`${className} ${opacityClass}`} aria-hidden="true">
      <path
        d="M16 4 C21.5 10.5, 23 18.5, 16 27.5 C9 18.5, 10.5 10.5, 16 4 Z"
        fill="#fbbf24"
        stroke="#b45309"
        strokeWidth="1.3"
      />
      <path d="M16 7.5 V24" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function getKindColors(kind: MeadowFoodKind) {
  switch (kind) {
    case 'carrot':
      return {
        accent: 'text-[#fb923c]',
        border: 'border-[#f97316]/55',
        bg: 'bg-[#2a190c]',
        chip: 'bg-[#f97316] text-[#181006]',
      };
    case 'apple':
      return {
        accent: 'text-[#f87171]',
        border: 'border-[#ef4444]/55',
        bg: 'bg-[#2a1114]',
        chip: 'bg-[#ef4444] text-[#fff5f5]',
      };
    case 'berry':
      return {
        accent: 'text-[#c084fc]',
        border: 'border-[#a855f7]/55',
        bg: 'bg-[#211230]',
        chip: 'bg-[#a855f7] text-[#faf5ff]',
      };
    case 'seed':
      return {
        accent: 'text-[#fde047]',
        border: 'border-[#eab308]/55',
        bg: 'bg-[#27200b]',
        chip: 'bg-[#eab308] text-[#181205]',
      };
  }
}

export function MeadowEqualGroupsModal({
  meadow,
  portraits,
  onSelectStation,
  onAddToBin,
  onRemoveFromBin,
  onMoveBetweenBins,
  onVerifyStation,
  onRequestHint,
  onReplayVoice,
  onOpenMagicBasket,
  onClose,
}: MeadowEqualGroupsModalProps) {
  const [selectedSourceBin, setSelectedSourceBin] = useState<number | null>(null);
  const [dragPayload, setDragPayload] = useState<'supply' | number | null>(null);

  const stationId = meadow.activeStationId;
  const spot = MEADOW_STATIONS.find((s) => s.id === stationId) ?? MEADOW_STATIONS[0];
  const st = meadow.stations[stationId];
  const collected = meadow.collectedByKind[spot.foodKind];
  const placedTotal = st.bins.reduce((a, b) => a + b, 0);
  const remainingSupply = getStationRemainingFood(meadow, stationId);
  const colors = getKindColors(spot.foodKind);
  const repeatedEquation = formatRepeatedAddition(st.bins);

  const handleStationChange = (id: MeadowStationId) => {
    setSelectedSourceBin(null);
    onSelectStation(id);
  };

  const handleBinCardClick = (binIdx: number) => {
    if (st.completed) return;
    if (selectedSourceBin !== null) {
      if (selectedSourceBin !== binIdx) {
        onMoveBetweenBins(stationId, selectedSourceBin, binIdx);
      }
      setSelectedSourceBin(null);
      return;
    }
    if (remainingSupply > 0) {
      onAddToBin(stationId, binIdx, 1);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-2.5 sm:p-4 bg-[#0a120a]/80">
      <div
        role="dialog"
        aria-label={`Estación de Grupos Iguales: ${spot.familyName}`}
        data-testid="meadow-station-modal"
        className="w-full max-w-4xl max-h-[93dvh] overflow-y-auto touch-scroll rounded-2xl border-2 border-[#d4a359]/75 bg-[#161c14] text-[#faf4e6] shadow-2xl p-3.5 sm:p-5"
      >
        {/* Header with Lula Avatar, Replay Voice & Close */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#d4a359]/25">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <CharacterAvatar
              speaker={meadow.feedbackSpeaker}
              expression={meadow.feedbackExpression}
              portraits={portraits}
              size="md"
            />
            <div className="min-w-0">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${colors.accent} block`}>
                Estación {spot.id} de 4 · {spot.zoneLabel}
              </span>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#fde047] leading-tight">
                {spot.familyName}
              </h2>
              <p data-testid="meadow-station-feedback" className="text-xs sm:text-sm text-[#ddd2bc] mt-0.5">
                {meadow.feedbackText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="station-replay-voice-btn"
              onClick={onReplayVoice}
              aria-label="Escuchar voz de Lula"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1f2937] hover:bg-[#374151] border border-[#34d399]/50 text-xs sm:text-sm font-semibold text-[#a7f3d0] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Escuchar voz</span>
            </button>

            <button
              type="button"
              data-testid="close-meadow-station-btn"
              onClick={onClose}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#272f22] hover:bg-[#343f2d] border border-[#d4a359]/40 text-xs sm:text-sm font-semibold text-[#faf4e6] cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Volver [Esc]</span>
            </button>
          </div>
        </div>

        {/* Station Switch Tabs */}
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MEADOW_STATIONS.map((s) => {
            const sst = meadow.stations[s.id];
            const active = s.id === stationId;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`station-tab-${s.id}`}
                onClick={() => handleStationChange(s.id)}
                className={`px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#263221] border-[#fde047] text-[#faf4e6]'
                    : sst.completed
                      ? 'bg-[#0f291e] border-[#34d399]/55 text-[#d1fae5]'
                      : 'bg-[#1d241a] border-[#3f4a37] text-[#cbd5e1] hover:border-[#d4a359]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MeadowFoodSvg kind={s.foodKind} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{s.familyName.replace('Familia de los ', '')}</span>
                  </span>
                  {sst.completed && <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399] shrink-0" />}
                </div>
                <div className="text-[10px] opacity-85 tabular-nums mt-0.5">
                  {sst.completed
                    ? `${s.groupCount} × ${s.targetPerGroup} = ${s.totalRequired}`
                    : `${meadow.collectedByKind[s.foodKind]}/${s.totalRequired} recogidas`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Supply Tray (Draggable OR Clickable info) */}
        <div className={`mt-3 rounded-2xl border ${colors.border} ${colors.bg} p-3 flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex items-center gap-3">
            <div
              draggable={!st.completed && remainingSupply > 0}
              onDragStart={() => setDragPayload('supply')}
              onDragEnd={() => setDragPayload(null)}
              className={`w-12 h-12 rounded-xl bg-[#161c14] border-2 border-dashed ${colors.border} flex items-center justify-center ${
                !st.completed && remainingSupply > 0 ? 'cursor-grab active:cursor-grabbing' : 'opacity-50'
              }`}
              title="Arrastra hacia un plato o toca +1"
            >
              <MeadowFoodSvg kind={spot.foodKind} className="w-8 h-8" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#faf4e6] tabular-nums">
                Cesta disponible:{' '}
                <span data-testid="station-remaining-supply" className="text-base text-[#fde047]">
                  {remainingSupply}
                </span>{' '}
                {spot.foodPlural} sin repartir{' '}
                <span className="text-[#94a3b8]">
                  (Recogidas: {collected}/{spot.totalRequired})
                </span>
              </div>
              <p className="text-[11px] text-[#cbd5e1] mt-0.5">
                {selectedSourceBin !== null
                  ? `Mover desde ${spot.containerLabel} ${selectedSourceBin + 1}: toca otro ${spot.containerLabel.toLowerCase()} para trasladar 1.`
                  : `Arrastra desde la cesta o pulsa un ${spot.containerLabel.toLowerCase()} (+1 / -1) para repartir ${spot.groupCount} grupos iguales.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="station-hint-btn"
              onClick={() => onRequestHint(stationId)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1f2937] hover:bg-[#374151] border border-[#fbbf24]/50 text-xs font-bold text-[#fde047] cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Pista de Lula ({st.hintStep}/3)</span>
            </button>
          </div>
        </div>

        {/* Containers Grid (Plates / Baskets / Bowls / Nests) */}
        <div
          className={`mt-3.5 grid gap-2.5 sm:gap-3 ${
            spot.groupCount === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : spot.groupCount === 4
                ? 'grid-cols-2 sm:grid-cols-4'
                : spot.groupCount === 5
                  ? 'grid-cols-2 sm:grid-cols-5'
                  : 'grid-cols-2 sm:grid-cols-3'
          }`}
        >
          {st.bins.map((count, idx) => {
            const isUnequalMarked = st.unequalIndices.includes(idx);
            const isSelectedMove = selectedSourceBin === idx;

            return (
              <div
                key={idx}
                data-testid={`station-bin-${idx}`}
                onDragOver={(e) => {
                  if (!st.completed) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (st.completed) return;
                  if (dragPayload === 'supply') {
                    onAddToBin(stationId, idx, 1);
                  } else if (typeof dragPayload === 'number' && dragPayload !== idx) {
                    onMoveBetweenBins(stationId, dragPayload, idx);
                  }
                  setDragPayload(null);
                }}
                className={`rounded-2xl border-2 p-2.5 sm:p-3 flex flex-col justify-between transition-colors ${
                  st.completed
                    ? 'bg-[#0f291e] border-[#34d399]/75'
                    : isSelectedMove
                      ? 'bg-[#1a2b3d] border-[#38bdf8]'
                      : isUnequalMarked
                        ? 'bg-[#261f12] border-[#fbbf24]'
                        : 'bg-[#1e261b] border-[#4b5842]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-xs font-bold text-[#faf4e6]">
                    {spot.containerLabel} {idx + 1}
                  </span>
                  <span
                    data-testid={`station-bin-count-${idx}`}
                    className={`px-2 py-0.5 rounded-md text-xs font-bold tabular-nums ${
                      st.completed ? 'bg-[#10b981] text-[#052e16]' : colors.chip
                    }`}
                  >
                    {count}
                  </span>
                </div>

                {/* Non-spoiler unequal status badge */}
                {isUnequalMarked && !st.completed && (
                  <div className="mb-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold inline-flex items-center gap-1 bg-[#78350f] text-[#fef08a] border border-[#fbbf24]/60">
                    <Scale className="w-3 h-3" />
                    <span>Desigual</span>
                  </div>
                )}

                {/* Visual Icons (empty containers stay completely empty — no spoiler silhouettes) */}
                <button
                  type="button"
                  onClick={() => handleBinCardClick(idx)}
                  disabled={st.completed}
                  aria-label={`${spot.containerLabel} ${idx + 1}: ${count} ${spot.foodPlural}. Toca para colocar o mover`}
                  className="min-h-[64px] rounded-xl bg-[#121710] border border-[#364230] p-2 flex flex-wrap items-center justify-center gap-1 cursor-pointer disabled:cursor-default"
                >
                  {count === 0 && (
                    <span className="text-[11px] text-[#94a3b8]">Vacío</span>
                  )}
                  {Array.from({ length: count }).map((_, itemIdx) => (
                    <span
                      key={`item-${itemIdx}`}
                      draggable={!st.completed}
                      onDragStart={(e) => {
                        e.stopPropagation();
                        setDragPayload(idx);
                      }}
                    >
                      <MeadowFoodSvg kind={spot.foodKind} className="w-5 h-5" />
                    </span>
                  ))}
                </button>

                {/* Controls: -1 / Mover / +1 */}
                {!st.completed && (
                  <div className="mt-2 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      data-testid={`station-bin-minus-${idx}`}
                      onClick={() => onRemoveFromBin(stationId, idx, 1)}
                      disabled={count <= 0}
                      aria-label={`Quitar 1 de ${spot.containerLabel} ${idx + 1}`}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#2a3326] hover:bg-[#394533] disabled:opacity-35 text-xs font-bold text-[#faf4e6] cursor-pointer disabled:cursor-not-allowed"
                    >
                      −1
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSourceBin((prev) => (prev === idx ? null : idx))
                      }
                      disabled={count <= 0 && selectedSourceBin !== idx}
                      className={`min-h-[34px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                        isSelectedMove
                          ? 'bg-[#0284c7] text-white'
                          : 'bg-[#1b2218] hover:bg-[#2a3425] text-[#cbd5e1] border border-[#475569]/60'
                      }`}
                    >
                      {isSelectedMove ? 'Destino...' : 'Mover'}
                    </button>

                    <button
                      type="button"
                      data-testid={`station-bin-plus-${idx}`}
                      onClick={() => onAddToBin(stationId, idx, 1)}
                      disabled={remainingSupply <= 0}
                      aria-label={`Añadir 1 a ${spot.containerLabel} ${idx + 1}`}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#d98a2b] hover:bg-[#e59b3c] disabled:opacity-35 text-xs font-bold text-[#181209] cursor-pointer disabled:cursor-not-allowed"
                    >
                      +1
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Repeated Addition -> Multiplication Live Bridge */}
        <div
          data-testid="station-equation-panel"
          className={`mt-3.5 rounded-2xl border p-3 sm:p-4 ${
            st.completed
              ? 'bg-[#0c291f] border-[#34d399]/75'
              : 'bg-[#121810] border-[#d4a359]/35'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9db58d] block">
                Suma repetida en vivo ({spot.groupCount} grupos)
              </span>
              <div
                data-testid="repeated-addition-text"
                className="font-display text-lg sm:text-2xl font-bold text-[#fde047] tabular-nums mt-0.5"
              >
                {repeatedEquation}
              </div>
            </div>

            {st.showMultiplication && (
              <div
                data-testid="multiplication-reveal-badge"
                className="px-3.5 py-2 rounded-xl bg-[#10b981] text-[#052e16] font-display text-base sm:text-xl font-bold tabular-nums shadow-md inline-flex items-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                <span>
                  {spot.groupCount} × {spot.targetPerGroup} = {spot.totalRequired}
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[#cbd5e1] tabular-nums">
              Repartido: <strong>{placedTotal}</strong> / {spot.totalRequired} {spot.foodPlural}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {meadow.basketUnlocked && (
                <button
                  type="button"
                  data-testid="open-magic-basket-from-station"
                  onClick={onOpenMagicBasket}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#081520] font-bold text-xs sm:text-sm cursor-pointer"
                >
                  Probar Cesta Mágica
                </button>
              )}

              {!st.completed ? (
                <button
                  type="button"
                  data-testid="verify-station-groups-btn"
                  onClick={() => onVerifyStation(stationId)}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#10b981] hover:bg-[#34d399] text-[#052e16] font-bold text-xs sm:text-sm shadow-lg cursor-pointer"
                >
                  Comprobar Grupos Iguales
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-xs sm:text-sm shadow-lg cursor-pointer"
                >
                  {meadow.allCompleted
                    ? '¡Ir al Arco de Flores Mágicas!'
                    : 'Seguir explorando la pradera'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MagicBasketModalProps {
  meadow: MeadowState;
  portraits: PortraitMap;
  onSetCompartments: (compartments: number) => void;
  onAdjustBin: (index: number, delta: number) => void;
  onReplayVoice: () => void;
  onClose: () => void;
}

export function MagicBasketModal({
  meadow,
  portraits,
  onSetCompartments,
  onAdjustBin,
  onReplayVoice,
  onClose,
}: MagicBasketModalProps) {
  const { basket } = meadow;
  const repeated = formatRepeatedAddition(basket.counts);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-4 bg-[#08100d]/85">
      <div
        role="dialog"
        aria-label="Cesta Mágica de Reparto"
        data-testid="magic-basket-modal"
        className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto touch-scroll rounded-2xl border-2 border-[#38bdf8]/75 bg-[#111c24] text-[#faf4e6] shadow-2xl p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#38bdf8]/25">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <CharacterAvatar speaker="lula" expression="emocionada" portraits={portraits} size="sm" />
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#38bdf8] block">
                Herramienta Mágica · Laboratorio de Multiplicación
              </span>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#fde047]">
                Cesta Mágica de Reparto
              </h2>
              <p className="text-xs sm:text-sm text-[#cbd5e1] mt-0.5">
                Elige cuántos grupos quieres formar para que todos tengan el reparto igual.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="basket-replay-voice-btn"
              onClick={onReplayVoice}
              aria-label="Escuchar voz en Cesta Mágica"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1e293b] hover:bg-[#334155] border border-[#38bdf8]/50 text-xs sm:text-sm font-semibold text-[#7dd3fc] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Escuchar voz</span>
            </button>

            <button
              type="button"
              data-testid="close-magic-basket-btn"
              onClick={onClose}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1e293b] hover:bg-[#334155] text-xs sm:text-sm font-semibold text-[#faf4e6] cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cerrar</span>
            </button>
          </div>
        </div>

        {/* Compartments Selector (2..6) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-semibold text-[#cbd5e1]">
            Elige cuántos grupos quieres formar para que todos tengan el reparto igual:
          </span>
          <div className="flex items-center gap-1.5">
            {[2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                data-testid={`basket-compartments-${n}`}
                onClick={() => onSetCompartments(n)}
                className={`w-10 h-10 rounded-xl font-display font-bold text-sm cursor-pointer transition-colors ${
                  basket.compartments === n
                    ? 'bg-[#fde047] text-[#181209] shadow-md'
                    : 'bg-[#1e293b] hover:bg-[#334155] text-[#e2e8f0]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Compartments Grid */}
        <div
          className={`mt-4 grid gap-2.5 ${
            basket.compartments <= 3
              ? 'grid-cols-2 sm:grid-cols-3'
              : basket.compartments === 4
                ? 'grid-cols-2 sm:grid-cols-4'
                : 'grid-cols-2 sm:grid-cols-3'
          }`}
        >
          {basket.counts.map((cnt, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border-2 p-3 flex flex-col items-center gap-2 ${
                basket.isBalanced
                  ? 'bg-[#0b2922] border-[#34d399]/75'
                  : 'bg-[#1a2430] border-[#475569]'
              }`}
            >
              <span className="text-xs font-bold text-[#cbd5e1]">Grupo {idx + 1}</span>
              <div className="flex flex-wrap items-center justify-center gap-1 min-h-[38px]">
                {Array.from({ length: cnt }).map((_, i) => (
                  <span
                    key={i}
                    className="w-3.5 h-3.5 rounded-full bg-[#fbbf24] border border-[#78350f] inline-block"
                  />
                ))}
                {cnt === 0 && <span className="text-xs text-[#64748b]">0</span>}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid={`basket-minus-${idx}`}
                  onClick={() => onAdjustBin(idx, -1)}
                  disabled={cnt <= 0}
                  aria-label={`Quitar 1 del grupo ${idx + 1}`}
                  className="w-9 h-9 rounded-lg bg-[#273546] hover:bg-[#36495f] disabled:opacity-35 font-bold text-sm cursor-pointer"
                >
                  −
                </button>
                <span className="w-6 text-center font-display text-lg font-bold text-[#fde047] tabular-nums">
                  {cnt}
                </span>
                <button
                  type="button"
                  data-testid={`basket-plus-${idx}`}
                  onClick={() => onAdjustBin(idx, 1)}
                  disabled={cnt >= 12}
                  aria-label={`Añadir 1 al grupo ${idx + 1}`}
                  className="w-9 h-9 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] disabled:opacity-35 text-[#081520] font-bold text-sm cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Equilibrium Crystal Readout */}
        <div
          data-testid="basket-equilibrium-crystal"
          className={`mt-4 rounded-2xl border-2 p-4 flex flex-wrap items-center justify-between gap-3 ${
            basket.isBalanced
              ? 'bg-[#092920] border-[#34d399]'
              : 'bg-[#2a1c0d] border-[#f59e0b]'
          }`}
        >
          <div>
            <span
              className={`text-xs font-bold uppercase tracking-wider block ${
                basket.isBalanced ? 'text-[#34d399]' : 'text-[#fbbf24]'
              }`}
            >
              {basket.isBalanced
                ? '✓ Cristal de Equilibrio Activo · Grupos Iguales'
                : basket.totalItems === 0
                  ? 'Coloca fichas en los grupos para empezar el reparto igual'
                  : '⚠ Desequilibrado · Iguala todos los compartimentos'}
            </span>
            <div className="font-display text-lg sm:text-xl font-bold text-[#faf4e6] tabular-nums mt-0.5">
              {repeated}
            </div>
          </div>

          {basket.isBalanced && basket.perCompartment !== null && (
            <div
              data-testid="basket-multiplication-badge"
              className="px-4 py-2 rounded-xl bg-[#10b981] text-[#052e16] font-display text-xl font-bold tabular-nums"
            >
              {basket.compartments} × {basket.perCompartment} = {basket.totalItems}
            </div>
          )}
        </div>

        {basket.isBalanced && basket.perCompartment !== null && (
          <div
            data-testid="basket-congrats-banner"
            className="mt-3 rounded-2xl border border-[#fde047]/70 bg-[#123326] px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#fef08a]"
          >
            <Sparkles className="w-5 h-5 text-[#fde047] shrink-0" />
            <span>
              {meadow.allCompleted
                ? `¡Felicitaciones, guardianes! Completaron las cuatro familias de la pradera y formaron un reparto igual en la Cesta Mágica: ${basket.compartments} × ${basket.perCompartment} = ${basket.totalItems}.`
                : `¡Felicitaciones, guardianes! Lograron el reparto igual en la Cesta Mágica: ${basket.compartments} × ${basket.perCompartment} = ${basket.totalItems}.`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
