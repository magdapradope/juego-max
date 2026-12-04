import { Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface FarewellVideoModalProps {
  src: string;
  title: string;
  subtitle?: string;
  footerText: string;
  continueLabel: string;
  videoTestId?: string;
  initialMuted?: boolean;
  onComplete: () => void;
}

export function FarewellVideoModal({
  src,
  title,
  subtitle,
  footerText,
  continueLabel,
  videoTestId = 'farewell-video',
  initialMuted = false,
  onComplete,
}: FarewellVideoModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const userPausedRef = useRef(false);
  const autoAttemptedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsUserPlay, setNeedsUserPlay] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState(false);

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  const attemptAutoplay = useCallback(async () => {
    const video = videoRef.current;
    if (!video || userPausedRef.current) return;
    try {
      video.muted = initialMuted;
      await video.play();
      setIsMuted(video.muted);
      setIsPlaying(true);
      setNeedsUserPlay(false);
    } catch {
      try {
        video.muted = true;
        await video.play();
        setIsMuted(true);
        setIsPlaying(true);
        setNeedsUserPlay(false);
      } catch {
        setIsPlaying(false);
        setNeedsUserPlay(true);
      }
    }
  }, [initialMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    userPausedRef.current = false;
    autoAttemptedRef.current = false;
    setHasError(false);
    setProgress(0);
    void attemptAutoplay();

    return () => {
      video.pause();
    };
  }, [attemptAutoplay, src]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        finishOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishOnce]);

  const handleTogglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      userPausedRef.current = false;
      setHasError(false);
      if (needsUserPlay && !initialMuted) {
        video.muted = false;
        setIsMuted(false);
      }
      try {
        await video.play();
        setIsPlaying(true);
        setNeedsUserPlay(false);
      } catch {
        try {
          video.muted = true;
          await video.play();
          setIsMuted(true);
          setIsPlaying(true);
          setNeedsUserPlay(false);
        } catch {
          setNeedsUserPlay(true);
        }
      }
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  }, [initialMuted, needsUserPlay]);

  const handleToggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setIsMuted(next);
    if (video.paused && !userPausedRef.current) {
      void video.play().catch(() => {});
    }
  }, []);

  const handleReplay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    userPausedRef.current = false;
    const wasErrored = hasError;
    setHasError(false);
    setProgress(0);
    if (wasErrored) {
      video.load();
    } else {
      video.currentTime = 0;
    }
    void video.play().catch(() => {
      setNeedsUserPlay(true);
    });
  }, [hasError]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#070a0f]/92">
      <div
        role="dialog"
        aria-label={title}
        data-testid="farewell-video-dialog"
        className="w-full max-w-4xl rounded-3xl bg-[#14110b] border-2 border-[#d4a359]/80 shadow-2xl overflow-hidden text-[#faf4e6]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#1d1810] border-b border-[#d4a359]/25">
          <div className="min-w-0">
            {subtitle && (
              <span className="block text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#38bdf8]">
                {subtitle}
              </span>
            )}
            <h2 className="font-display text-base sm:text-xl font-bold text-[#fde047] truncate">
              {title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="video-play-toggle-btn"
              onClick={() => void handleTogglePlay()}
              aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2e261b] hover:bg-[#3d3224] text-xs font-semibold text-[#f4e7cb] cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pausar' : 'Reproducir'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Activar sonido del video' : 'Silenciar video'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                isMuted
                  ? 'bg-[#38bdf8] text-[#081520] hover:bg-[#7dd3fc]'
                  : 'bg-[#2e261b] text-[#f4e7cb] hover:bg-[#3d3224]'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isMuted ? 'Activar sonido' : 'Sonido'}</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="Repetir video"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2e261b] hover:bg-[#3d3224] text-xs font-semibold text-[#f4e7cb] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Repetir</span>
            </button>
          </div>
        </div>

        <div className="relative bg-black aspect-video w-full flex items-center justify-center">
          {hasError ? (
            <div className="p-6 text-center space-y-3 text-sm text-[#e8dec9]">
              <p>No se pudo cargar el video. Pulsa Reintentar o {continueLabel} para seguir.</p>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#081520] font-bold text-xs cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reintentar video</span>
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                src={src}
                data-testid={videoTestId}
                controls
                autoPlay
                playsInline
                preload="auto"
                muted={isMuted}
                onCanPlay={() => {
                  const v = videoRef.current;
                  if (v && v.paused && !userPausedRef.current && !autoAttemptedRef.current) {
                    autoAttemptedRef.current = true;
                    void attemptAutoplay();
                  }
                }}
                onPlay={() => {
                  setIsPlaying(true);
                  setNeedsUserPlay(false);
                }}
                onPause={() => {
                  setIsPlaying(false);
                }}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (v.duration > 0) {
                    setProgress(Math.min(100, (v.currentTime / v.duration) * 100));
                  }
                }}
                onEnded={finishOnce}
                onError={() => setHasError(true)}
                className="w-full h-full object-contain"
              />
              {needsUserPlay && !isPlaying && (
                <button
                  type="button"
                  data-testid="video-center-play-btn"
                  onClick={() => void handleTogglePlay()}
                  className="absolute inset-0 flex items-center justify-center bg-black/45 cursor-pointer"
                  aria-label="Reproducir video"
                >
                  <span className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-extrabold text-base shadow-2xl">
                    <Play className="w-5 h-5 fill-current" />
                    <span>Reproducir video</span>
                  </span>
                </button>
              )}
            </>
          )}
        </div>

        <div className="h-1.5 w-full bg-[#241d14]">
          <div
            className="h-full bg-[#fbbf24] transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#1d1810] border-t border-[#d4a359]/25">
          <p className="text-xs sm:text-sm text-[#e8dec9]">
            {footerText}
          </p>
          <button
            type="button"
            data-testid="farewell-video-continue-btn"
            onClick={finishOnce}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#d98a2b] hover:bg-[#e59b3c] text-[#181209] font-bold text-sm shadow-lg cursor-pointer"
          >
            <span>{continueLabel}</span>
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
