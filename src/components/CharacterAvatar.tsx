import type {
  HunterExpression,
  LulaExpression,
  LunaExpression,
  MaxExpression,
  NalaExpression,
  SimbaExpression,
  SpeakerId,
} from '../game/types';
import type { PortraitMap } from '../game/portraitCropping';

interface CharacterAvatarProps {
  speaker: SpeakerId;
  expression:
    | MaxExpression
    | NalaExpression
    | HunterExpression
    | LunaExpression
    | LulaExpression
    | SimbaExpression;
  portraits: PortraitMap;
  size?: 'sm' | 'md' | 'lg';
}

export function CharacterAvatar({
  speaker,
  expression,
  portraits,
  size = 'md',
}: CharacterAvatarProps) {
  const key = `${speaker}:${expression}`;
  const fallbackKey =
    speaker === 'hunter'
      ? 'hunter:alegre'
      : speaker === 'luna'
        ? 'luna:sabia'
        : speaker === 'lula'
          ? 'lula:alegre'
          : speaker === 'simba'
            ? 'simba:alegre'
            : speaker === 'nala'
              ? 'nala:alegre'
              : 'max:hablando';
  const src = portraits[key] || portraits[fallbackKey];
  const dims =
    size === 'sm'
      ? 'w-10 h-10 sm:w-12 sm:h-12'
      : size === 'lg'
        ? 'w-14 h-14 sm:w-20 sm:h-20'
        : 'w-12 h-12 sm:w-16 sm:h-16';
  const borderCol =
    speaker === 'max'
      ? 'border-[#e05248]'
      : speaker === 'hunter'
        ? 'border-[#38bdf8]'
        : speaker === 'luna'
          ? 'border-[#a78bfa]'
          : speaker === 'lula'
            ? 'border-[#f472b6]'
            : speaker === 'simba'
              ? 'border-[#d97706]'
              : 'border-[#b867d9]';
  const speakerLabel =
    speaker === 'max'
      ? 'Max'
      : speaker === 'hunter'
        ? 'Hunter'
        : speaker === 'luna'
          ? 'Luna'
          : speaker === 'lula'
            ? 'Lula'
            : speaker === 'simba'
              ? 'Simba'
              : 'Nala';

  return (
    <div
      className={`${dims} shrink-0 rounded-2xl overflow-hidden border-2 ${borderCol} bg-[#f8f2e6] shadow-md flex items-center justify-center p-0.5`}
    >
      {src ? (
        <img
          src={src}
          alt={`${speakerLabel} (${expression})`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain rounded-xl"
        />
      ) : (
        <span className="font-display font-bold text-lg text-[#3a2818]">
          {speakerLabel[0]}
        </span>
      )}
    </div>
  );
}
