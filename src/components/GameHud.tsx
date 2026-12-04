import { Compass, Eye, HelpCircle, LayoutGrid, Map as MapIcon, MessageCircle, Pause, RotateCcw, ShoppingBasket, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LEVEL2_COLLECT_TARGET } from '../game/level2Rules';
import {
  L3_COLLECT_C,
  L3_COLLECT_D,
  L3_COLLECT_TOTAL_GOAL,
  L3_COLLECT_U,
  L3_CRYSTAL_TARGET,
  L3_LIGHTS_TOTAL_GOAL,
} from '../game/level3Rules';
import { TARGET_TOTAL } from '../game/mathRules';
import { formatUnits } from '../game/level5Rules';
import type { HudSnapshot } from '../game/types';
import { HundredCoreLightSvg, TenClusterLightSvg, UnitLightSvg } from './CaveLightsVisualGuide';
import { MeadowFoodSvg } from './MeadowEqualGroupsModal';
import { MinimapHud } from './MinimapHud';
import { SeedSvgIcon } from './SeedSvgIcon';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  machineUnlocked: boolean;
  showMinimap: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenMap?: () => void;
  onOpenLightsGuide?: () => void;
  onTriggerLunaHint?: () => void;
  onRecenterCamera?: () => void;
  onOpenBasket?: () => void;
  onBackToTitle?: () => void;
}

export function GameHud({
  hud,
  muted,
  machineUnlocked,
  showMinimap,
  onToggleMute,
  onTogglePause,
  onRestart,
  onOpenMap,
  onOpenLightsGuide,
  onTriggerLunaHint,
  onRecenterCamera,
  onOpenBasket,
  onBackToTitle,
}: GameHudProps) {
  const [isCompactViewport, setIsCompactViewport] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640 || window.innerHeight < 500;
  });
  const [minimapOpen, setMinimapOpen] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 640 && window.innerHeight >= 500;
  });

  useEffect(() => {
    const onResize = () => {
      const compact = window.innerWidth < 640 || window.innerHeight < 500;
      setIsCompactViewport(compact);
      setMinimapOpen(!compact);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  const isLevel2 = hud.level === 2;
  const isLevel3 = hud.level === 3;
  const isLevel4 = hud.level === 4;
  const isLevel5 = hud.level === 5;
  const oakRoundsDone = hud.oakRoundsDone ?? [false, false, false, false];
  const oakDoneCount = oakRoundsDone.filter(Boolean).length;
  const targetTotal = isLevel5
    ? 4
    : isLevel4
      ? 87
      : isLevel3
        ? machineUnlocked
          ? L3_LIGHTS_TOTAL_GOAL
          : L3_COLLECT_TOTAL_GOAL
        : isLevel2
          ? LEVEL2_COLLECT_TARGET
          : TARGET_TOTAL;
  const hasSniffedRemaining = hud.remainingSeeds.some((s) => s.sniffed);

  const oakPhaseActive = hud.oakRoundPhases?.[(hud.oakActiveRound ?? 1) - 1];
  const missionText = isLevel5
    ? machineUnlocked || hud.oakAllCompleted
      ? 'Baja a la Planta 1, frente al tronco central, y coloca tu insignia en la Puerta del Árbol Milenario [E]'
      : hud.oakCarryingKind === 'remainder'
        ? `Llevas ${formatUnits(hud.oakCarryingUnits ?? 2)} sobrantes · Acércate a la Despensa Comunitaria [E] para guardarlas`
        : oakPhaseActive === 'remainder_pickup'
          ? '¡Quedó 1 pieza sobrante de 2 unidades! Recógela en la mesa [E] para la Despensa'
          : hud.oakCarryingCount && hud.oakCarryingCount > 0
            ? `Llevas ${hud.oakCarryingCount} pieza(s) de ${formatUnits(hud.oakCarryingUnits ?? 0)} · Camina al refugio y pulsa [E]`
            : `Planta ${hud.oakFloor ?? 1} de 4 · Acércate a la mesa [E] para medir y cortar con tu Sierra [F]`
    : isLevel4
      ? machineUnlocked || hud.meadowAllCompleted
        ? 'Ve al Arco de Flores Mágicas al norte y coloca tu insignia [E]'
        : hud.collectedTotal >= 87
          ? '¡Reuniste todos los alimentos! Repártelos en grupos iguales en las 4 familias [E]'
          : 'Acércate a frutas y semillas y pulsa tus Guantes [F] para recogerlas; luego reparte [E]'
      : isLevel3
        ? machineUnlocked
          ? 'Ve a la Puerta de Bronce al norte y coloca la insignia y llave [E]'
          : hud.caveReadyToSolve
            ? '¡Reuniste las 275 luces! Ve a la Máquina Central [E] para resolver 523 − 275'
            : hud.sniffActive
              ? 'Camina sobre las luces azules (U), verdes (D) y doradas (C) para recogerlas'
              : 'Recoge todas las Unidades (U), Decenas (D) y Centenas (C) · Pulsa [F] para iluminar'
        : isLevel2
          ? machineUnlocked
            ? 'Cruza el puente nuevo hasta el Tótem de Piedra [E]'
            : hud.collectedTotal >= LEVEL2_COLLECT_TARGET
              ? 'Ve a la Máquina Sumadora para sumar 125 + 308 [E]'
              : 'Salta por las rocas y lanza tu Cuerda Mágica [F] para pescar 308 troncos'
          : machineUnlocked
            ? 'Lleva la Insignia al Portón de Salida'
            : hud.collectedTotal >= TARGET_TOTAL
              ? 'Ve a la Máquina Clasificadora central'
              : hasSniffedRemaining
                ? 'Recoge las semillas reveladas y sigue olfateando [F]'
                : 'Camina por el vivero y pulsa Olfatear [F] para descubrir semillas';

  const caveDisplayTotal = machineUnlocked ? (hud.recoveredLights ?? L3_LIGHTS_TOTAL_GOAL) : hud.collectedTotal;
  const caveCrystalTarget = hud.seedsTotalCount || L3_CRYSTAL_TARGET;
  const uDone = hud.collectedUnits >= L3_COLLECT_U;
  const dDone = hud.collectedTens >= L3_COLLECT_D;
  const cDone = hud.collectedHundreds >= L3_COLLECT_C;
  const meadowDone = hud.meadowStationsDone ?? [false, false, false, false];

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Top-Left: Compact Tray & Mission Readout */}
      <div
        className={`absolute top-[max(0.5rem,env(safe-area-inset-top))] left-[max(0.5rem,env(safe-area-inset-left))] sm:top-4 sm:left-4 bg-[#18150f]/86 border rounded-2xl px-2.5 py-1.5 sm:px-4 sm:py-3 shadow-xl pointer-events-auto max-w-[46vw] sm:max-w-xs ${
          isLevel5
            ? 'border-[#fbbf24]/60'
            : isLevel4
              ? 'border-[#34d399]/55'
              : isLevel3
                ? 'border-[#a78bfa]/55'
                : isLevel2
                  ? 'border-[#38bdf8]/45'
                  : 'border-[#d4a359]/40'
        }`}
      >
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span
            data-testid="hud-collected-total"
            className="font-display text-2xl sm:text-3xl font-bold text-[#fde047] tabular-nums leading-none"
          >
            {isLevel5 ? oakDoneCount : isLevel3 ? caveDisplayTotal : hud.collectedTotal}
          </span>
          <span className="text-xs sm:text-sm font-medium text-[#bcae94] tabular-nums">
            / {targetTotal}{' '}
            {isLevel5
              ? 'refugios'
              : isLevel4
                ? 'alimentos'
                : isLevel3
                  ? 'luces'
                  : isLevel2
                    ? 'troncos'
                    : 'semillas'}
          </span>
        </div>

        {isLevel5 ? (
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-1.5 text-[10px] sm:text-xs tabular-nums">
            <span className="px-2 py-0.5 rounded-md bg-[#2a1d10] border border-[#fbbf24]/55 text-[#fde047] font-bold">
              Planta {hud.oakFloor ?? 1} / 4
            </span>
            <span
              className={`px-2 py-0.5 rounded-md border font-semibold ${
                hud.oakSawIndicator === 'green'
                  ? 'bg-[#064e3b] border-[#34d399] text-[#a7f3d0]'
                  : hud.oakSawIndicator === 'amber'
                    ? 'bg-[#451a03] border-[#fbbf24] text-[#fde68a]'
                    : 'bg-[#172536] border-[#38bdf8]/50 text-[#bae6fd]'
              }`}
            >
              {hud.oakSawIndicator === 'green'
                ? 'Sierra Verde'
                : hud.oakSawIndicator === 'amber'
                  ? 'Sierra Ámbar'
                  : 'Sierra Lista'}
            </span>
            {hud.oakCarryingCount !== undefined && hud.oakCarryingCount > 0 && (
              <span
                data-testid="hud-oak-carrying"
                className={`px-2 py-0.5 rounded-md border font-bold ${
                  hud.oakCarryingKind === 'remainder'
                    ? 'bg-[#064e3b] border-[#34d399] text-[#ecfdf5]'
                    : 'bg-[#422006] border-[#fbbf24] text-[#fef08a]'
                }`}
              >
                {hud.oakCarryingKind === 'remainder'
                  ? `Sobrante: ${formatUnits(hud.oakCarryingUnits ?? 2)}`
                  : `Llevando: ${hud.oakCarryingCount} × ${formatUnits(hud.oakCarryingUnits ?? 0)}`}
              </span>
            )}
          </div>
        ) : isLevel4 ? (
          <div className="mt-1.5 sm:mt-2 grid grid-cols-2 gap-1 text-[10px] sm:text-xs tabular-nums">
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${
                meadowDone[0]
                  ? 'bg-[#0b2a22] border-[#34d399]/70 text-[#d1fae5]'
                  : 'bg-[#2a190c] border-[#f97316]/50 text-[#fed7aa]'
              }`}
              title="Zanahorias para los 5 Conejos"
            >
              <MeadowFoodSvg kind="carrot" className="w-3.5 h-3.5 shrink-0" />
              <span>{hud.meadowCarrots ?? 0}/15{meadowDone[0] ? ' ✓' : ''}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${
                meadowDone[1]
                  ? 'bg-[#0b2a22] border-[#34d399]/70 text-[#d1fae5]'
                  : 'bg-[#2a1114] border-[#ef4444]/50 text-[#fecaca]'
              }`}
              title="Manzanas para los 4 Venados"
            >
              <MeadowFoodSvg kind="apple" className="w-3.5 h-3.5 shrink-0" />
              <span>{hud.meadowApples ?? 0}/24{meadowDone[1] ? ' ✓' : ''}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${
                meadowDone[2]
                  ? 'bg-[#0b2a22] border-[#34d399]/70 text-[#d1fae5]'
                  : 'bg-[#211230] border-[#a855f7]/50 text-[#e9d5ff]'
              }`}
              title="Bayas para los 3 Osos"
            >
              <MeadowFoodSvg kind="berry" className="w-3.5 h-3.5 shrink-0" />
              <span>{hud.meadowBerries ?? 0}/24{meadowDone[2] ? ' ✓' : ''}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${
                meadowDone[3]
                  ? 'bg-[#0b2a22] border-[#34d399]/70 text-[#d1fae5]'
                  : 'bg-[#27200b] border-[#eab308]/50 text-[#fef08a]'
              }`}
              title="Semillas para los 6 Pajaritos"
            >
              <MeadowFoodSvg kind="seed" className="w-3.5 h-3.5 shrink-0" />
              <span>{hud.meadowSeeds ?? 0}/24{meadowDone[3] ? ' ✓' : ''}</span>
            </span>
          </div>
        ) : isLevel3 ? (
          <div className="mt-1.5 sm:mt-2 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs tabular-nums">
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${
                  uDone
                    ? 'bg-[#0b2a22] border-[#34d399]/60 text-[#d1fae5]'
                    : 'bg-[#0f172a] border-[#38bdf8]/45 text-[#bae6fd]'
                }`}
                title="Unidades (1 luz c/u): recoge 5"
              >
                <UnitLightSvg lit={true} className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{hud.collectedUnits}/{L3_COLLECT_U} U</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${
                  dDone
                    ? 'bg-[#0b2a22] border-[#34d399]/60 text-[#d1fae5]'
                    : 'bg-[#0f172a] border-[#34d399]/40 text-[#a7f3d0]'
                }`}
                title="Decenas (10 luces c/u): recoge 7"
              >
                <TenClusterLightSvg lit={true} className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{hud.collectedTens}/{L3_COLLECT_D} D</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border ${
                  cDone
                    ? 'bg-[#2a210c] border-[#fbbf24]/70 text-[#fef08a]'
                    : 'bg-[#0f172a] border-[#fbbf24]/40 text-[#fde68a]'
                }`}
                title="Centenas (100 luces c/u): recoge 2"
              >
                <HundredCoreLightSvg lit={true} className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{hud.collectedHundreds}/{L3_COLLECT_C} C</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-xs text-[#e2e8f0] tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#fde047] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#38bdf8] shrink-0" />
                <span>
                  {machineUnlocked
                    ? 'Puerta Norte'
                    : hud.caveReadyToSolve
                      ? 'Máquina [E]'
                      : `Piezas ${hud.seedsFoundCount}/${caveCrystalTarget}`}
                </span>
              </span>
              {onOpenLightsGuide && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="hud-lights-guide-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenLightsGuide();
                  }}
                  aria-label="Ver guía visual de luces U, D y C [V]"
                  className="ml-auto inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#162a45] hover:bg-[#1e3a5f] border border-[#38bdf8]/55 text-[10px] sm:text-[11px] font-bold text-[#7dd3fc] cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>¿Qué buscar?</span>
                </button>
              )}
            </div>
          </div>
        ) : isLevel2 ? (
          <div className="mt-1.5 sm:mt-2 flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-[#e7decb] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#f59e0b]" />
              <span>{hud.collectedHundreds} C</span>
            </span>
            <span aria-hidden="true" className="text-[#8a7c63]">·</span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#38bdf8]" />
              <span>{hud.collectedUnits} U</span>
            </span>
          </div>
        ) : (
          <div className="mt-1.5 sm:mt-2 flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-[#e7decb] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <SeedSvgIcon kind="hundred" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{hud.collectedHundreds} C</span>
            </span>
            <span aria-hidden="true" className="text-[#8a7c63]">·</span>
            <span className="inline-flex items-center gap-1">
              <SeedSvgIcon kind="ten" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{hud.collectedTens} D</span>
            </span>
            <span aria-hidden="true" className="text-[#8a7c63]">·</span>
            <span className="inline-flex items-center gap-1">
              <SeedSvgIcon kind="unit" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{hud.collectedUnits} U</span>
            </span>
          </div>
        )}

        <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs text-[#cbbd9f] leading-snug">{missionText}</p>
      </div>

      {/* Top-Right: Compact Utility Icon Controls + Corner Minimap */}
      <div className="absolute top-[max(0.5rem,env(safe-area-inset-top))] right-[max(0.5rem,env(safe-area-inset-right))] sm:top-4 sm:right-4 flex flex-col items-end gap-2 pointer-events-none">
        <div className="flex flex-wrap justify-end max-w-[45vw] sm:max-w-none items-center gap-1 sm:gap-2 pointer-events-auto">
          {(isLevel3 || isLevel4 || isLevel5) && onOpenMap && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-open-map-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMap();
              }}
              aria-label="Abrir mapa completo [Tab]"
              title="Mapa completo (Tab)"
              className={`h-8 sm:h-10 px-2 sm:px-2.5 rounded-xl bg-[#18150f]/88 hover:bg-[#2a2419] border flex items-center gap-1.5 text-xs font-semibold cursor-pointer touch-manipulation ${
                isLevel5
                  ? 'border-[#fbbf24]/60 text-[#fde047]'
                  : isLevel4
                    ? 'border-[#34d399]/60 text-[#86efac]'
                    : 'border-[#a78bfa]/55 text-[#ddd6fe]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Mapa</span>
            </button>
          )}

          {isLevel4 && onOpenBasket && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-open-basket-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenBasket();
              }}
              aria-label="Abrir Cesta Mágica de Reparto"
              title="Cesta Mágica de Reparto"
              className="h-8 sm:h-10 px-2 sm:px-2.5 rounded-xl bg-[#102636]/90 hover:bg-[#17364d] border border-[#38bdf8]/60 flex items-center gap-1.5 text-xs font-semibold text-[#7dd3fc] cursor-pointer touch-manipulation"
            >
              <ShoppingBasket className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Cesta</span>
            </button>
          )}

          {(isLevel3 || isLevel4 || isLevel5) && onTriggerLunaHint && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-luna-hint-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onTriggerLunaHint();
              }}
              aria-label={
                isLevel5
                  ? 'Preguntar a Simba [H]'
                  : isLevel4
                    ? 'Pedir pista a Lula [H]'
                    : 'Hablar con Luna [H]'
              }
              title={
                isLevel5 ? 'Preguntar dudas a Simba (H)' : isLevel4 ? 'Pista de Lula (H)' : 'Hablar con Luna (H)'
              }
              className={`h-8 sm:h-10 ${
                isLevel3 || isLevel5 ? 'px-2.5 sm:px-3 gap-1.5 w-auto whitespace-nowrap' : 'w-8 sm:w-10'
              } rounded-xl bg-[#18150f]/88 hover:bg-[#2a2419] border border-[#fbbf24]/55 flex items-center justify-center text-xs font-semibold text-[#fde047] cursor-pointer touch-manipulation`}
            >
              {isLevel3 ? (
                <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              ) : (
                <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              )}
              {isLevel3 && <span>Hablar con Luna</span>}
              {isLevel5 && <span className="hidden sm:inline">Preguntar a Simba</span>}
            </button>
          )}

          {(isLevel3 || isLevel4 || isLevel5) && onRecenterCamera && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-recenter-cam-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onRecenterCamera();
              }}
              aria-label="Centrar cámara [C]"
              title="Centrar cámara (C)"
              className="hidden sm:flex w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#18150f]/86 hover:bg-[#2a2419] border border-[#38bdf8]/45 items-center justify-center text-[#7dd3fc] cursor-pointer touch-manipulation"
            >
              <Compass className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Activar sonido [M]' : 'Silenciar sonido [M]'}
            title={muted ? 'Activar sonido (M)' : 'Silenciar (M)'}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#18150f]/86 hover:bg-[#2a2419] border border-[#d4a359]/40 flex items-center justify-center text-[#faf4e6] cursor-pointer touch-manipulation"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onTogglePause();
            }}
            aria-label="Pausar juego [P]"
            title="Pausar (P)"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#18150f]/86 hover:bg-[#2a2419] border border-[#d4a359]/40 flex items-center justify-center text-[#faf4e6] cursor-pointer touch-manipulation"
          >
            <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label="Reiniciar nivel"
            title="Reiniciar nivel"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#18150f]/86 hover:bg-[#2a2419] border border-[#d4a359]/40 flex items-center justify-center text-[#faf4e6] cursor-pointer touch-manipulation"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {onBackToTitle && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-levels-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onBackToTitle();
              }}
              aria-label="Ver todos los niveles"
              title="Ver todos los niveles"
              className="h-8 sm:h-10 px-2 sm:px-2.5 rounded-xl bg-[#18150f]/88 hover:bg-[#2a2419] border border-[#d4a359]/45 flex items-center gap-1.5 text-xs font-semibold text-[#fde68a] cursor-pointer touch-manipulation"
            >
              <LayoutGrid className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Niveles</span>
            </button>
          )}
        </div>

        {showMinimap && (
          <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
            {isCompactViewport && !isLevel3 && !isLevel4 && !isLevel5 && (
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMinimapOpen((prev) => !prev);
                }}
                aria-expanded={minimapOpen}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#18150f]/88 border border-[#d4a359]/45 text-[11px] font-semibold text-[#fde047] cursor-pointer touch-manipulation"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>{minimapOpen ? 'Ocultar mapa' : 'Mapa'}</span>
              </button>
            )}
            {minimapOpen && (
              <MinimapHud hud={hud} machineUnlocked={machineUnlocked} onOpenFullMap={onOpenMap} />
            )}
          </div>
        )}
      </div>

      {/* Sniffing / Lasso / Lantern / Precision Gloves Guide Markers */}
      {hud.sniffActive &&
        hud.sniffMarkers.map((marker) => {
          const isFoodMarker =
            marker.kind === 'carrot' ||
            marker.kind === 'apple' ||
            marker.kind === 'berry' ||
            marker.kind === 'seed';
          return (
            <div
              key={marker.id}
              style={{
                transform: `translate(${marker.screenX}px, ${marker.screenY}px) translate(-50%, -100%)`,
              }}
              className="fixed top-0 left-0 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-[#18150f]/92 border border-[#fde047]/70 text-[11px] sm:text-xs font-semibold text-[#fde047] shadow-md flex items-center gap-1.5 whitespace-nowrap"
            >
              {isFoodMarker ? (
                <MeadowFoodSvg kind={marker.kind as 'carrot' | 'apple' | 'berry' | 'seed'} className="w-4 h-4" />
              ) : !isLevel2 ? (
                <SeedSvgIcon kind={marker.kind as 'unit' | 'ten' | 'hundred'} className="w-4 h-4" />
              ) : null}
              <span className="tabular-nums">
                {isFoodMarker
                  ? `+${marker.value} · ${marker.distance}m`
                  : isLevel3
                    ? `${marker.kind === 'hundred' ? 'C · 100' : marker.kind === 'ten' ? 'D · 10' : 'U · 1'} · ${marker.distance}m`
                    : marker.kind === 'hundred'
                      ? 'C · 100'
                      : marker.kind === 'ten'
                        ? 'D · 10'
                        : 'U · 1'}
              </span>
            </div>
          );
        })}
    </div>
  );
}
