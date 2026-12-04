import { useEffect } from 'react';
import { Volume2 } from 'lucide-react';
import type { PortraitMap } from '../game/portraitCropping';
import type { DialogueLine } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';

interface DialogueBarProps {
  line: DialogueLine;
  portraits: PortraitMap;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onReplayAudio: () => void;
}

export function DialogueBar({
  line,
  portraits,
  stepIndex,
  totalSteps,
  onNext,
  onReplayAudio,
}: DialogueBarProps) {
  const isMax = line.speaker === 'max';
  const isHunter = line.speaker === 'hunter';
  const isLuna = line.speaker === 'luna';
  const isLula = line.speaker === 'lula';
  const isLast = stepIndex >= totalSteps - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext]);

  return (
    <div className="fixed inset-x-0 bottom-2 sm:bottom-5 pb-[env(safe-area-inset-bottom)] z-30 flex justify-center px-2.5 sm:px-4 pointer-events-none">
      <div
        role="dialog"
        aria-label={`Diálogo de ${line.speakerName}`}
        className="w-full max-w-3xl max-h-[62dvh] sm:max-h-[52dvh] overflow-y-auto touch-scroll bg-[#1b1711]/94 border border-[#d4a359]/55 rounded-2xl p-2.5 sm:p-4 md:p-5 shadow-2xl pointer-events-auto flex items-start gap-2.5 sm:gap-4"
      >
        <CharacterAvatar
          speaker={line.speaker}
          expression={line.expression}
          portraits={portraits}
          size="lg"
        />

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`font-display font-bold text-sm sm:text-lg ${
                  isMax
                    ? 'text-[#fbbf24]'
                    : isHunter
                      ? 'text-[#38bdf8]'
                      : isLuna
                        ? 'text-[#c4b5fd]'
                        : isLula
                          ? 'text-[#f9a8d4]'
                          : 'text-[#e899dc]'
                }`}
              >
                {line.speakerName}
              </span>
              <span className="text-[11px] sm:text-xs text-[#bcae94] tabular-nums">
                {stepIndex + 1} / {totalSteps}
              </span>
            </div>

            <button
              type="button"
              onClick={onReplayAudio}
              aria-label="Escuchar voz otra vez"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2e261b] hover:bg-[#3d3224] text-[#f4e7cb] text-xs font-medium cursor-pointer touch-manipulation"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Escuchar voz</span>
              <span className="xs:hidden sm:hidden">Voz</span>
            </button>
          </div>

          <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm md:text-base text-[#faf4e6] leading-snug sm:leading-relaxed">
            {line.text}
          </p>

          <div className="mt-2 sm:mt-3 flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="px-4 py-1.5 sm:py-2 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] active:scale-[0.98] text-[#181209] font-semibold text-xs sm:text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-[#fde047] touch-manipulation"
            >
              {isLast ? (line.id.includes('-chat-') ? 'Entendido' : 'Comenzar misión') : 'Continuar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
