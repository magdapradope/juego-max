import type { SeedKind } from '../game/types';

interface SeedSvgIconProps {
  kind: SeedKind;
  className?: string;
}

export function SeedSvgIcon({ kind, className = 'w-6 h-6' }: SeedSvgIconProps) {
  if (kind === 'unit') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          d="M12 5 C8 8.5, 7.5 14, 12 19.5 C16.5 14, 16 8.5, 12 5 Z"
          fill="#fbbf24"
          stroke="#451a03"
          strokeWidth="1.5"
        />
        <path d="M8 9.5 C10 7, 14 7, 16 9.5 Z" fill="#7c4a1d" stroke="#451a03" strokeWidth="1.2" />
        <path d="M12 6 L15 3" stroke="#65a30d" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'ten') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M12 20 L12 9" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M12 14 C7 14, 4.5 11, 5 8 C8 8, 10.5 10.5, 12 14 Z"
          fill="#34d399"
          stroke="#064e3b"
          strokeWidth="1.3"
        />
        <path
          d="M12 14 C17 14, 19.5 11, 19 8 C16 8, 13.5 10.5, 12 14 Z"
          fill="#34d399"
          stroke="#064e3b"
          strokeWidth="1.3"
        />
        <polygon points="12,3 15,7.5 12,11 9,7.5" fill="#fde047" stroke="#78350f" strokeWidth="1.2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 4 C9.5 8, 9.5 12, 12 15 C14.5 12, 14.5 8, 12 4 Z" fill="#fffbeb" stroke="#78350f" strokeWidth="1.2" />
      <path d="M6 9 C9 10, 11 12.5, 12 15.5 C9 15.5, 6.5 12.5, 6 9 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="1.2" />
      <path d="M18 9 C15 10, 13 12.5, 12 15.5 C15 15.5, 17.5 12.5, 18 9 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="1.2" />
      <circle cx="12" cy="14" r="3.4" fill="#f59e0b" stroke="#78350f" strokeWidth="1.3" />
      <path d="M7 18 Q12 21 17 18" stroke="#15803d" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
