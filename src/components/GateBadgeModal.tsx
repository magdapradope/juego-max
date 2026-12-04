import { useRef, useState } from 'react';
import type { PortraitMap } from '../game/portraitCropping';
import type { LevelId } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';

interface GateBadgeModalProps {
  level: LevelId;
  portraits: PortraitMap;
  onUnlockGate: () => void;
}

function ConstructorBadgeSvg({ muted = false }: { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`w-full h-full ${muted ? 'opacity-25 grayscale' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="riverCrystal" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="#1e293b" stroke="#fbbf24" strokeWidth="6" />
      <circle cx="60" cy="60" r="44" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="6 4" />
      {/* Timber Bridge Emblem */}
      <rect x="26" y="70" width="68" height="10" rx="3" fill="#b45309" stroke="#fde047" strokeWidth="1.5" />
      <rect x="34" y="60" width="52" height="8" rx="3" fill="#d97706" stroke="#fde047" strokeWidth="1.5" />
      {/* Second Energy Crystal Fragment */}
      <polygon points="60,20 82,45 60,64 38,45" fill="url(#riverCrystal)" stroke="#bae6fd" strokeWidth="2.5" />
      <circle cx="60" cy="44" r="6" fill="#ffffff" fillOpacity="0.8" />
    </svg>
  );
}

export function GuardianCosechaBadgeSvg({ muted = false }: { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`w-full h-full ${muted ? 'opacity-25 grayscale' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldenBasketGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="#132a1f" stroke="#fde047" strokeWidth="6" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="#34d399" strokeWidth="2.2" strokeDasharray="5 4" />
      {/* Golden Basket Handle */}
      <path
        d="M32 56 C32 24, 88 24, 88 56"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      {/* Fruits inside basket: Carrot, Red Apple, Purple Berries, Golden Seeds, Leaves */}
      <path d="M36 45 C39 39, 46 39, 49 45 L44 60 L37 60 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.2" />
      <path d="M40 38 L44 43 L47 37" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="49" r="10.5" fill="#ef4444" stroke="#991b1b" strokeWidth="1.4" />
      <path d="M60 39 C62 35, 67 35, 66 39" fill="#22c55e" />
      <circle cx="77" cy="47" r="6" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="1.1" />
      <circle cx="83" cy="52" r="5.5" fill="#7c3aed" stroke="#4c1d95" strokeWidth="1.1" />
      <path d="M51 52 C53 46, 56 46, 58 52 C56 58, 53 58, 51 52 Z" fill="#fde047" stroke="#a16207" strokeWidth="1" />
      {/* Golden Woven Basket Body */}
      <path
        d="M27 56 H93 L84 87 C82 91, 78 93, 73 93 H47 C42 93, 38 91, 36 87 Z"
        fill="url(#goldenBasketGrad)"
        stroke="#fef08a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Rim */}
      <rect x="24" y="53" width="72" height="8" rx="4" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
      {/* Basket Weave Lines */}
      <path d="M33 70 H87 M36 81 H84" stroke="#92400e" strokeWidth="2" strokeOpacity="0.55" />
      <path d="M46 61 L48 93 M60 61 V93 M74 61 L72 93" stroke="#92400e" strokeWidth="2" strokeOpacity="0.5" />
    </svg>
  );
}

export function GuardianRepartoBadgeSvg({ muted = false }: { muted?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`w-full h-full ${muted ? 'opacity-25 grayscale' : ''}`}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="54" fill="#1d140a" stroke="#fbbf24" strokeWidth="6" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="#34d399" strokeWidth="2.4" strokeDasharray="6 4" />
      {/* Oak Tree Leaves Crown */}
      <path d="M60 22 C42 22, 34 38, 42 50 H78 C86 38, 78 22, 60 22 Z" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.5" />
      {/* 5th Energy Crystal Fragment */}
      <polygon points="60,28 73,44 60,59 47,44" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
      {/* Equal Division Scales / Basket Base */}
      <rect x="33" y="65" width="54" height="22" rx="6" fill="#d97706" stroke="#fde047" strokeWidth="2" />
      <path d="M46 65 V87 M60 65 V87 M74 65 V87" stroke="#78350f" strokeWidth="2" />
    </svg>
  );
}

export function GateBadgeModal({ level, portraits, onUnlockGate }: GateBadgeModalProps) {
  const socketRef = useRef<HTMLButtonElement>(null);
  const [dragging, setDragging] = useState<{ x: number; y: number } | null>(null);
  const [hoverSocket, setHoverSocket] = useState(false);

  const isLevel2 = level === 2;
  const isLevel3 = level === 3;
  const isLevel4 = level === 4;
  const isLevel5 = level === 5;
  const isCompactBottom = isLevel2 || isLevel3 || isLevel4 || isLevel5;

  const isOverSocket = (x: number, y: number) => {
    const rect = socketRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return x >= rect.left - 16 && x <= rect.right + 16 && y >= rect.top - 16 && y <= rect.bottom + 16;
  };

  return (
    <div
      className={`fixed inset-0 z-30 flex p-2.5 sm:p-4 ${
        isCompactBottom
          ? 'items-end justify-center pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-5 bg-transparent'
          : 'items-center justify-center bg-[#0d100a]/68'
      }`}
      onPointerMove={(e) => {
        if (!dragging) return;
        setDragging({ x: e.clientX, y: e.clientY });
        setHoverSocket(isOverSocket(e.clientX, e.clientY));
      }}
      onPointerUp={(e) => {
        if (!dragging) return;
        if (isOverSocket(e.clientX, e.clientY)) {
          onUnlockGate();
        }
        setDragging(null);
        setHoverSocket(false);
      }}
      onPointerCancel={() => {
        setDragging(null);
        setHoverSocket(false);
      }}
    >
      <div
        role="dialog"
        aria-label={
          isLevel5
            ? 'Puerta del Árbol Milenario: Colocar Insignia'
            : isLevel4
              ? 'Arco de Flores Mágicas: Colocar Insignia'
              : isLevel3
                ? 'Puerta de Bronce: Colocar Insignia y Llave'
                : isLevel2
                  ? 'Tótem de Piedra del Río: Colocar Insignia'
                  : 'Portón de Salida: Colocar Insignia'
        }
        className={`w-full bg-[#1d1912]/95 border-2 border-[#d4a359]/75 rounded-2xl shadow-2xl text-[#faf4e6] overflow-y-auto touch-scroll ${
          isCompactBottom
            ? 'max-w-3xl max-h-[78dvh] p-3 sm:p-4'
            : 'max-w-2xl max-h-[92dvh] p-4 sm:p-5 md:p-6'
        }`}
      >
        <div className={`flex items-center gap-3.5 border-b border-[#d4a359]/25 ${isCompactBottom ? 'pb-2.5' : 'pb-4'}`}>
          <CharacterAvatar
            speaker={isLevel5 ? 'simba' : isLevel4 ? 'lula' : isLevel3 ? 'luna' : isLevel2 ? 'hunter' : 'nala'}
            expression={
              isLevel5
                ? 'emocionado'
                : isLevel4
                  ? 'emocionada'
                  : isLevel3
                    ? 'feliz'
                    : isLevel2
                      ? 'alegre'
                      : 'emocionada'
            }
            portraits={portraits}
            size={isCompactBottom ? 'sm' : 'md'}
          />
          <div>
            <h2 className="font-display text-lg md:text-2xl font-bold text-[#fde047]">
              {isLevel5
                ? '¡Insignia del Guardián del Reparto!'
                : isLevel4
                  ? '¡Insignia del Guardián de la Cosecha!'
                  : isLevel3
                    ? '¡Insignia del Detective de los Enigmas!'
                    : isLevel2
                      ? '¡Insignia del Constructor del Bosque!'
                      : '¡Insignia del Guardián de las Semillas!'}
            </h2>
            <p className="text-xs md:text-sm text-[#ddd2bc]">
              {isLevel5
                ? 'Arrastra o pulsa tu insignia Guardián del Reparto sobre la ranura dorada de la Puerta del Árbol Milenario para abrir sus puertas y hacer crecer la escalera hacia la copa iluminada.'
                : isLevel4
                  ? 'Arrastra o pulsa tu canasto dorado de frutas para que Max active el Arco de Flores Mágicas y despeje las enredaderas hacia el Gran Refugio.'
                  : isLevel3
                    ? 'Arrastra o pulsa tu insignia para que Max la coloque en el tubo de la Puerta de Bronce y abra la cueva.'
                    : isLevel2
                      ? 'Arrastra o haz clic en tu insignia para que Max la coloque en el Tótem de Piedra y rescate a los animales.'
                      : 'Arrastra la insignia desde tu mano hasta el relieve esculpido del portón de piedra para hacer girar sus engranajes.'}
            </p>
          </div>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 items-center ${isCompactBottom ? 'mt-2.5 sm:mt-3 gap-2.5 sm:gap-3.5' : 'mt-4 sm:mt-5 gap-4 sm:gap-6'}`}>
          {/* Draggable Badge */}
          <div className={`flex items-center justify-center rounded-2xl bg-[#272015] border border-[#d4a359]/35 ${isCompactBottom ? 'gap-3 sm:gap-4 p-2.5 sm:p-3' : 'flex-col p-4 sm:p-5'}`}>
            {!isCompactBottom && (
              <span className="text-xs font-semibold uppercase tracking-wider text-[#d4a359] mb-3">
                Arrastra esta Insignia
              </span>
            )}
            <button
              type="button"
              data-testid="draggable-badge"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDragging({ x: e.clientX, y: e.clientY });
              }}
              onClick={onUnlockGate}
              className={`${isCompactBottom ? 'w-14 h-14 sm:w-20 sm:h-20' : 'w-24 h-24 sm:w-32 sm:h-32'} rounded-full bg-[#2b2110] border-3 border-[#fde047] shadow-xl flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing p-0 shrink-0 touch-manipulation`}
              aria-label={
                isLevel5
                  ? 'Insignia del Guardián del Reparto'
                  : isLevel4
                    ? 'Insignia del Guardián de la Cosecha'
                    : isLevel3
                      ? 'Insignia del Detective de los Enigmas'
                      : isLevel2
                        ? 'Insignia del Constructor del Bosque'
                        : 'Insignia del Guardián de las Semillas'
              }
            >
              {isLevel5 ? (
                <GuardianRepartoBadgeSvg />
              ) : isLevel4 ? (
                <GuardianCosechaBadgeSvg />
              ) : isLevel3 ? (
                <img
                  src="./assets/aistudio/detective_enigmas_badge.webp"
                  alt="Insignia del Detective de los Enigmas"
                  className="w-full h-full object-cover scale-108 rounded-full pointer-events-none select-none"
                />
              ) : isLevel2 ? (
                <ConstructorBadgeSvg />
              ) : (
                <img
                  src="./assets/aistudio/insignia_1_semillas_cbd9d846.webp"
                  alt="Insignia del Guardián de las Semillas"
                  className="w-full h-full object-cover scale-108 rounded-full pointer-events-none select-none"
                />
              )}
            </button>
            <div className={isCompactBottom ? 'text-left' : 'mt-3 text-center'}>
              {isCompactBottom && (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d4a359] block">
                  Arrastra o pulsa
                </span>
              )}
              <span className="text-xs text-[#cfc3aa]">
                {isLevel5
                  ? 'Quinto Fragmento de Energía · División y Residuo'
                  : isLevel4
                    ? 'Cuarto Fragmento de Energía · Grupos Iguales'
                    : isLevel3
                      ? 'Insignia + Llave del Destello (248)'
                      : isLevel2
                        ? 'Segundo Fragmento de Energía del Cristal'
                        : 'Incluye el Primer Fragmento de Energía del Cristal'}
              </span>
            </div>
          </div>

          {/* Target Socket */}
          <button
            type="button"
            ref={socketRef}
            data-testid="gate-relief-socket"
            onClick={onUnlockGate}
            className={`w-full flex items-center justify-center rounded-2xl border-2 border-dashed transition-colors cursor-pointer touch-manipulation ${
              isCompactBottom ? 'gap-3 sm:gap-4 p-2.5 sm:p-3' : 'flex-col p-4 sm:p-5'
            } ${
              hoverSocket
                ? 'border-[#fde047] bg-[#362c16]'
                : 'border-[#8fa382]/70 bg-[#191d15] hover:border-[#fde047]/80'
            }`}
          >
            {!isCompactBottom && (
              <span className="text-xs font-semibold uppercase tracking-wider text-[#9db58d] mb-3">
                Relieve del Portón de Piedra
              </span>
            )}
            <div className={`${isCompactBottom ? 'w-14 h-14 sm:w-20 sm:h-20' : 'w-24 h-24 sm:w-32 sm:h-32'} rounded-full border-4 border-[#6c7564] bg-[#242920] flex items-center justify-center overflow-hidden shrink-0`}>
              {isLevel5 ? (
                <GuardianRepartoBadgeSvg muted />
              ) : isLevel4 ? (
                <GuardianCosechaBadgeSvg muted />
              ) : isLevel3 ? (
                <img
                  src="./assets/aistudio/detective_enigmas_badge.webp"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover scale-105 rounded-full opacity-25 grayscale pointer-events-none select-none"
                />
              ) : isLevel2 ? (
                <ConstructorBadgeSvg muted />
              ) : (
                <img
                  src="./assets/aistudio/insignia_1_semillas_cbd9d846.webp"
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover scale-105 rounded-full opacity-20 grayscale pointer-events-none select-none"
                />
              )}
            </div>
            <div className={isCompactBottom ? 'text-left' : 'mt-3 text-center'}>
              {isCompactBottom && (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9db58d] block">
                  {isLevel5
                    ? 'Puerta del Árbol Milenario'
                    : isLevel4
                      ? 'Relieve del Arco de Flores Mágicas'
                      : isLevel3
                        ? 'Cerradura de la Puerta de Bronce'
                        : 'Tótem de Piedra del Río'}
                </span>
              )}
              <span className="text-xs text-[#b5c2a8]">
                {isLevel5
                  ? 'Suelta o pulsa aquí para abrir la Puerta del Árbol Milenario y hacer crecer la escalera'
                  : isLevel4
                    ? 'Suelta o pulsa aquí para apartar las enredaderas hacia el Gran Refugio'
                    : isLevel3
                      ? 'Suelta o pulsa aquí para abrir la cueva hacia la pradera'
                      : isLevel2
                        ? 'Suelta aquí para activar el Tótem y cruzar'
                        : 'Suelta aquí para abrir el paso'}
              </span>
            </div>
          </button>
        </div>
      </div>

      {dragging && (
        <div
          style={{ transform: `translate(${dragging.x - 40}px, ${dragging.y - 40}px)` }}
          className="fixed top-0 left-0 z-50 pointer-events-none w-20 h-20 rounded-full border-2 border-[#fde047] overflow-hidden shadow-2xl"
        >
          {isLevel5 ? (
            <GuardianRepartoBadgeSvg />
          ) : isLevel4 ? (
            <GuardianCosechaBadgeSvg />
          ) : isLevel3 ? (
            <img
              src="./assets/aistudio/detective_enigmas_badge.webp"
              alt=""
              className="w-full h-full object-cover scale-108 rounded-full"
            />
          ) : isLevel2 ? (
            <ConstructorBadgeSvg />
          ) : (
            <img
              src="./assets/aistudio/insignia_1_semillas_cbd9d846.webp"
              alt=""
              className="w-full h-full object-cover scale-108 rounded-full"
            />
          )}
        </div>
      )}
    </div>
  );
}
