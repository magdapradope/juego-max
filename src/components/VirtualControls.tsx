import { useRef, useState } from 'react';
import type { LevelId } from '../game/types';
import type { VirtualInputState } from './GameCanvas';

interface VirtualControlsProps {
  level: LevelId;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  onJump: () => void;
  onSniff: () => void;
  onInteract: () => void;
  canInteract: boolean;
  interactLabel: string;
  lanternOn?: boolean;
}

export function VirtualControls({
  level,
  virtualInputRef,
  onJump,
  onSniff,
  onInteract,
  canInteract,
  interactLabel,
  lanternOn = false,
}: VirtualControlsProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const activePointerId = useRef<number | null>(null);
  const isLevel2 = level === 2;
  const isLevel3 = level === 3;
  const isLevel4 = level === 4;
  const isLevel5 = level === 5;

  const updateStick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobOffset({ x: dx, y: dy });
    virtualInputRef.current.moveX = dx / maxR;
    virtualInputRef.current.moveY = dy / maxR;
  };

  const resetStick = () => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    virtualInputRef.current.moveX = 0;
    virtualInputRef.current.moveY = 0;
  };

  return (
    <div className="fixed inset-x-0 bottom-[max(0.65rem,env(safe-area-inset-bottom))] z-20 flex items-end justify-between gap-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-5 pointer-events-none">
      {/* Virtual Joystick (Bottom-Left) */}
      <div
        ref={padRef}
        role="group"
        aria-label="Joystick de movimiento"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          activePointerId.current = e.pointerId;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current === e.pointerId) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (activePointerId.current === e.pointerId) resetStick();
        }}
        onPointerCancel={resetStick}
        className="shrink-0 w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#18150f]/68 border-2 border-[#d4a359]/50 flex items-center justify-center pointer-events-auto touch-none shadow-lg"
      >
        <div
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
          className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#d98a2b] border-2 border-[#fde047] shadow-md"
        />
      </div>

      {/* Action Buttons (Bottom-Right) */}
      <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-3 max-w-[65vw] sm:max-w-none pointer-events-auto">
        {canInteract && (
          <button
            type="button"
            onClick={onInteract}
            className="min-h-[42px] px-3 py-2 sm:px-4 sm:py-3 rounded-2xl bg-[#10b981] hover:bg-[#34d399] active:scale-95 text-[#0b1912] font-bold text-xs sm:text-sm shadow-lg cursor-pointer whitespace-nowrap touch-manipulation"
          >
            {interactLabel} <span className="hidden sm:inline">[E]</span>
          </button>
        )}
        <button
          type="button"
          onClick={onSniff}
          aria-label={
            isLevel5
              ? 'Usar Sierra Mágica de los Cortes Iguales'
              : isLevel4
                ? 'Pulso de Guantes de Recolección'
                : isLevel3
                  ? lanternOn
                    ? 'Apagar Linterna de Cristal'
                    : 'Encender Linterna de Cristal'
                  : isLevel2
                    ? 'Lanzar Cuerda Mágica'
                    : 'Olfatear semillas'
          }
          className={`min-h-[42px] px-3 py-2 sm:px-4 sm:py-3 rounded-2xl font-semibold text-xs sm:text-sm shadow-lg cursor-pointer whitespace-nowrap active:scale-95 touch-manipulation border ${
            isLevel5
              ? 'bg-[#2c1f10]/94 hover:bg-[#3f2c16] border-[#fbbf24]/80 text-[#fde047]'
              : isLevel4
                ? 'bg-[#122e22]/94 hover:bg-[#194230] border-[#34d399]/75 text-[#fef08a]'
                : isLevel3
                  ? lanternOn
                    ? 'bg-[#0c2d48]/95 hover:bg-[#143d5e] border-[#7dd3fc] text-[#fef08a]'
                    : 'bg-[#1b1838]/92 hover:bg-[#2a2554] border-[#a78bfa]/70 text-[#ddd6fe]'
                  : isLevel2
                    ? 'bg-[#132638]/92 hover:bg-[#1a344c] border-[#38bdf8]/65 text-[#7dd3fc]'
                    : 'bg-[#272116]/90 hover:bg-[#382f20] border-[#d4a359]/55 text-[#fde047]'
          }`}
        >
          {isLevel5
            ? 'Sierra'
            : isLevel4
              ? 'Guantes'
              : isLevel3
                ? lanternOn
                  ? 'Apagar Luz'
                  : 'Iluminar'
                : isLevel2
                  ? 'Cuerda'
                  : 'Olfatear'}{' '}
          <span className="hidden sm:inline">[F]</span>
        </button>
        <button
          type="button"
          onClick={onJump}
          aria-label="Saltar (Barra espaciadora)"
          className="min-h-[42px] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-[#d98a2b] hover:bg-[#e59b3c] active:scale-95 text-[#181209] font-bold text-xs sm:text-sm shadow-lg cursor-pointer inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap touch-manipulation"
        >
          <span>Saltar</span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 rounded-md bg-[#181209]/20 border border-[#181209]/35"
            title="Barra espaciadora"
          >
            <svg viewBox="0 0 36 14" className="w-7 h-3" fill="none">
              <rect x="1" y="1" width="34" height="12" rx="3" stroke="#181209" strokeWidth="1.6" />
              <path d="M9 8.2V10H27V8.2" stroke="#181209" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
