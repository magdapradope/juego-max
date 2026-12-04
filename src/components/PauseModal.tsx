import { Music, Volume2 } from 'lucide-react';
import type { LevelId } from '../game/types';

interface PauseModalProps {
  level: LevelId;
  musicVolume?: number;
  sfxVolume?: number;
  onMusicVolumeChange?: (volume: number) => void;
  onSfxVolumeChange?: (volume: number) => void;
  onResume: () => void;
  onRestart: () => void;
  onSelectLevel?: (level: LevelId) => void;
  onBackToTitle: () => void;
}

const PAUSE_LEVEL_OPTIONS: Array<{ id: LevelId; label: string }> = [
  { id: 1, label: '1 · Vivero' },
  { id: 2, label: '2 · Río' },
  { id: 3, label: '3 · Cueva' },
  { id: 4, label: '4 · Pradera' },
  { id: 5, label: '5 · Roble' },
];

export function PauseModal({
  level,
  musicVolume = 0.85,
  sfxVolume = 0.9,
  onMusicVolumeChange,
  onSfxVolumeChange,
  onResume,
  onRestart,
  onSelectLevel,
  onBackToTitle,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-[#0d100a]/72">
      <div
        role="dialog"
        aria-label="Juego en pausa"
        className="w-full max-w-sm max-h-[92dvh] overflow-y-auto touch-scroll bg-[#1d1912] border-2 border-[#d4a359]/60 rounded-2xl p-5 sm:p-6 shadow-2xl text-[#faf4e6]"
      >
        <h2 className="font-display text-2xl font-bold text-[#fde047]">
          Pausa
        </h2>
        <p className="mt-1.5 text-sm text-[#cfc3aa]">
          {level === 5
            ? 'Max y Simba esperan en el Taller de los Cortes Mágicos.'
            : level === 4
              ? 'Max y Lula esperan en la pradera soleada.'
              : level === 3
                ? 'Max y Luna esperan en la cueva helada.'
                : level === 2
                  ? 'Max y Hunter esperan junto al río.'
                  : 'Max y Nala esperan en el vivero.'}
        </p>

        {(onMusicVolumeChange || onSfxVolumeChange) && (
          <div className="mt-4 rounded-xl bg-[#14100b] border border-[#d4a359]/35 p-3 space-y-3">
            {onMusicVolumeChange && (
              <label className="block">
                <div className="flex items-center justify-between text-xs font-semibold text-[#fde68a] mb-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#34d399]" />
                    <span>Música</span>
                  </span>
                  <span className="tabular-nums">{Math.round(musicVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(musicVolume * 100)}
                  aria-label="Volumen de música"
                  data-testid="pause-music-volume"
                  onChange={(e) => onMusicVolumeChange(Number(e.target.value) / 100)}
                  className="w-full accent-[#10b981] cursor-pointer"
                />
              </label>
            )}
            {onSfxVolumeChange && (
              <label className="block">
                <div className="flex items-center justify-between text-xs font-semibold text-[#fde68a] mb-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-[#fbbf24]" />
                    <span>Efectos</span>
                  </span>
                  <span className="tabular-nums">{Math.round(sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(sfxVolume * 100)}
                  aria-label="Volumen de efectos"
                  data-testid="pause-sfx-volume"
                  onChange={(e) => onSfxVolumeChange(Number(e.target.value) / 100)}
                  className="w-full accent-[#fbbf24] cursor-pointer"
                />
              </label>
            )}
          </div>
        )}

        {onSelectLevel && (
          <div className="mt-4 rounded-xl bg-[#14100b] border border-[#d4a359]/30 p-2.5">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#e6c47e] mb-2">
              Ir directo a un nivel
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PAUSE_LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectLevel(opt.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    opt.id === level
                      ? 'bg-[#3b2b15] border-[#fbbf24] text-[#fde047]'
                      : 'bg-[#221d14] hover:bg-[#31291d] border-[#d4a359]/35 text-[#e7decb]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-2.5 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-sm cursor-pointer"
          >
            Continuar
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 rounded-xl bg-[#2c2519] hover:bg-[#3a3122] text-[#faf4e6] font-medium text-sm cursor-pointer"
          >
            Reiniciar nivel
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="w-full py-2.5 rounded-xl bg-[#221d14] hover:bg-[#31291d] text-[#fde68a] font-semibold text-sm cursor-pointer"
          >
            Ver todos los niveles
          </button>
        </div>
      </div>
    </div>
  );
}
