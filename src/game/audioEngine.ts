import type { LevelId, MeadowFoodKind, SeedKind, SpeakerId } from './types';
import { resolveAssetUrl } from './assetUrl';
import {
  UNIFIED_LULA_VOICE_PROFILE,
  UNIFIED_MAX_VOICE_PROFILE,
  UNIFIED_NALA_VOICE_PROFILE,
  isVerifiedUnifiedMaxAssetUrl,
  isVerifiedUnifiedNalaAssetUrl,
  normalizeSpeechTextForFallback,
  pickBestUnifiedLulaSpeechVoice,
  pickBestUnifiedMaxSpeechVoice,
  pickBestUnifiedNalaSpeechVoice,
} from './voiceConfig';

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private activeVoice: HTMLAudioElement | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private speechResumeTimer: number | null = null;
  private speechDelayTimer: number | null = null;
  private muted = false;
  private ttsUrlCache = new Map<string, string>();
  private ttsPending = new Map<string, Promise<string | null>>();
  private ttsEndpointAvailable: boolean | null = null;
  private ttsCooldownUntil = 0;
  private ttsRecentMissUntil = new Map<string, number>();
  private voiceSeq = 0;
  private lastSpeechCancelAt = 0;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private lockedSpeechVoiceUri = new Map<SpeakerId, string>();
  private prefetchTimers: number[] = [];
  private activeSpeaker: SpeakerId | null = null;
  private voicePreparing = false;
  private pendingRetryCleanup: (() => void) | null = null;
  private queuedVoiceAfter: {
    speaker: SpeakerId;
    textOrAudio?: string;
    audioUrl?: string;
    onEnded?: () => void;
  } | null = null;
  private voiceAnalyser: AnalyserNode | null = null;
  private voiceTimeData: Uint8Array<ArrayBuffer> | null = null;
  private voiceSourceMap = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();
  private caveAmbienceRunning = false;
  private caveAmbGain: GainNode | null = null;
  private caveAmbOscs: OscillatorNode[] = [];
  private caveDropletTimer: number | null = null;
  private meadowAmbienceRunning = false;
  private meadowAmbGain: GainNode | null = null;
  private meadowAmbSource: AudioBufferSourceNode | null = null;
  private meadowBirdTimer: number | null = null;
  private musicLevel: LevelId | null = null;
  private musicRunning = false;
  private musicGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicTimer: number | null = null;
  private musicNextNoteTime = 0;
  private musicStepIdx = 0;
  private musicVolume = 0.85;
  private sfxVolume = 0.9;
  private musicMood: 'explore' | 'challenge' | 'reconstruct' | 'celebration' = 'explore';

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refresh = () => {
        try {
          this.cachedVoices = window.speechSynthesis.getVoices();
        } catch {
          // Ignore unavailable speechSynthesis
        }
      };
      refresh();
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(vol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.musicGain && this.musicRunning && !this.muted) {
      const base = this.isVoiceSpeaking() ? 0.017 : 0.055;
      this.musicGain.gain.setTargetAtTime(base * this.musicVolume, this.ctx.currentTime, 0.08);
    }
    if (this.ctx && this.meadowAmbGain && this.meadowAmbienceRunning && !this.muted) {
      this.meadowAmbGain.gain.setTargetAtTime(0.032 * this.musicVolume, this.ctx.currentTime, 0.08);
    }
    if (this.ctx && this.caveAmbGain && this.caveAmbienceRunning && !this.muted) {
      this.caveAmbGain.gain.setTargetAtTime(0.028 * this.musicVolume, this.ctx.currentTime, 0.08);
    }
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  public setMusicMood(mood: 'explore' | 'challenge' | 'reconstruct' | 'celebration'): void {
    this.musicMood = mood;
  }

  private sfxVol(base: number): number {
    return Math.max(0.0005, base * this.sfxVolume);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopVoice();
      this.stopCaveAmbience();
      this.stopMeadowAmbience();
      this.stopLevelMusic();
    }
  }

  public unlock(): void {
    this.ensureContext();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        this.cachedVoices = window.speechSynthesis.getVoices();
      } catch {
        // Ignore
      }
    }
  }

  private clearSpeechTimers(): void {
    if (this.speechResumeTimer !== null) {
      window.clearInterval(this.speechResumeTimer);
      this.speechResumeTimer = null;
    }
    if (this.speechDelayTimer !== null) {
      window.clearTimeout(this.speechDelayTimer);
      this.speechDelayTimer = null;
    }
  }

  public markTtsCooldown(durationMs = 60_000, quotaExhausted = false): void {
    this.ttsCooldownUntil = Math.max(this.ttsCooldownUntil, Date.now() + durationMs);
    if (quotaExhausted) {
      for (const k of Array.from(this.ttsUrlCache.keys())) {
        if (k.startsWith('lula:')) {
          this.ttsUrlCache.delete(k);
        }
      }
    }
  }

  public isVoiceSpeaking(): boolean {
    const audioPlaying = Boolean(
      this.activeVoice && !this.activeVoice.paused && !this.activeVoice.ended,
    );
    const speechPlaying =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending);
    return this.voicePreparing || audioPlaying || speechPlaying;
  }

  public getActiveSpeaker(): SpeakerId | null {
    return this.isVoiceSpeaking() ? this.activeSpeaker : null;
  }

  public getSpeechMouthLevel(elapsedSec: number): number {
    if (!this.isVoiceSpeaking()) return 0;
    if (this.voiceAnalyser && this.voiceTimeData && this.activeVoice && !this.activeVoice.paused) {
      try {
        this.voiceAnalyser.getByteTimeDomainData(this.voiceTimeData);
        let sumSq = 0;
        for (let i = 0; i < this.voiceTimeData.length; i++) {
          const centered = (this.voiceTimeData[i] - 128) / 128;
          sumSq += centered * centered;
        }
        const rms = Math.sqrt(sumSq / this.voiceTimeData.length);
        return Math.min(1, Math.max(0.08, rms * 5.2));
      } catch {
        // Fallback below if analyser unavailable
      }
    }
    const syll = 0.5 + 0.5 * Math.sin(elapsedSec * 16.5 + Math.sin(elapsedSec * 5.3) * 1.4);
    return 0.18 + syll * 0.72;
  }

  private attachAudioAnalyser(audio: HTMLAudioElement): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      let source = this.voiceSourceMap.get(audio);
      if (!source) {
        source = ctx.createMediaElementSource(audio);
        this.voiceSourceMap.set(audio, source);
      }
      if (!this.voiceAnalyser) {
        this.voiceAnalyser = ctx.createAnalyser();
        this.voiceAnalyser.fftSize = 128;
        this.voiceAnalyser.smoothingTimeConstant = 0.45;
        this.voiceTimeData = new Uint8Array(new ArrayBuffer(this.voiceAnalyser.fftSize));
      }
      source.disconnect();
      source.connect(this.voiceAnalyser);
      this.voiceAnalyser.connect(ctx.destination);
    } catch {
      // Safe fallback to rhythmic envelope if MediaElementSource cannot attach
    }
  }

  public disableTtsEndpoint(): void {
    this.ttsEndpointAvailable = false;
  }

  private clearRetryListeners(): void {
    if (this.pendingRetryCleanup) {
      this.pendingRetryCleanup();
      this.pendingRetryCleanup = null;
    }
  }

  public stopVoice(clearQueue = true): void {
    this.voiceSeq += 1;
    this.activeSpeaker = null;
    this.voicePreparing = false;
    if (clearQueue) {
      this.queuedVoiceAfter = null;
    }
    this.clearRetryListeners();
    this.clearSpeechTimers();
    if (this.activeUtterance) {
      this.activeUtterance.onend = null;
      this.activeUtterance.onerror = null;
      this.activeUtterance = null;
    }
    if (this.activeVoice) {
      this.activeVoice.pause();
      this.activeVoice.currentTime = 0;
      this.activeVoice = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          this.lastSpeechCancelAt = Date.now();
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore
      }
    }
  }

  private flushQueuedVoice(): void {
    const next = this.queuedVoiceAfter;
    if (!next || this.muted) {
      this.queuedVoiceAfter = null;
      return;
    }
    this.queuedVoiceAfter = null;
    this.playDialogueVoice(next.speaker, next.textOrAudio, next.audioUrl, next.onEnded);
  }

  public queueDialogueVoiceAfterCurrent(
    speaker: SpeakerId,
    textOrAudio?: string,
    audioUrl?: string,
    onEnded?: () => void,
  ): void {
    if (this.muted) return;
    if (this.isVoiceSpeaking()) {
      this.queuedVoiceAfter = { speaker, textOrAudio, audioUrl, onEnded };
      return;
    }
    this.playDialogueVoice(speaker, textOrAudio, audioUrl, onEnded);
  }

  private async fetchTtsAudioUrl(
    speaker: SpeakerId,
    text: string,
    isPrefetch = false,
  ): Promise<string | null> {
    const clean = text.trim();
    if (!clean) return null;
    const key = `${speaker}:${clean}`;
    const existing = this.ttsUrlCache.get(key);
    if (existing) return existing;
    if (this.ttsEndpointAvailable === false) return null;
    const inCooldown = Date.now() < this.ttsCooldownUntil;
    const missUntil = this.ttsRecentMissUntil.get(key) ?? 0;
    if (Date.now() < missUntil) return null;

    const inflight = this.ttsPending.get(key);
    if (inflight) return inflight;

    const task = (async (): Promise<string | null> => {
      try {
        const res = await fetch(resolveAssetUrl('/api/tts'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            speaker,
            text: clean,
            model: UNIFIED_MAX_VOICE_PROFILE.ttsModel,
            prefetch: isPrefetch,
            cacheOnly: inCooldown,
          }),
        });

        if (res.status === 404 || res.status === 405 || res.status === 503) {
          this.ttsEndpointAvailable = false;
          this.markTtsCooldown(60_000, false);
          return null;
        }
        if (!res.ok) {
          if (res.status === 429 && !isPrefetch) {
            this.ttsRecentMissUntil.set(key, Date.now() + 10_000);
            this.markTtsCooldown(10_000, false);
          }
          return null;
        }

        const data = (await res.json()) as {
          audioBase64?: string | null;
          mimeType?: string;
          rateLimited?: boolean;
          dailyQuota?: boolean;
          unavailable?: boolean;
          skippedPrefetch?: boolean;
          cacheMiss?: boolean;
        };
        if (data.skippedPrefetch || data.cacheMiss) {
          if (data.cacheMiss) {
            this.ttsRecentMissUntil.set(key, Date.now() + 30_000);
          }
          return null;
        }
        if (data.rateLimited || data.unavailable || !data.audioBase64) {
          if (!isPrefetch && (data.rateLimited || data.unavailable)) {
            const cdMs = data.dailyQuota ? 300_000 : data.rateLimited ? 15_000 : 8_000;
            this.ttsRecentMissUntil.set(key, Date.now() + cdMs);
            this.markTtsCooldown(cdMs, false);
          }
          return null;
        }

        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
        const objectUrl = URL.createObjectURL(blob);
        this.ttsEndpointAvailable = true;
        this.ttsUrlCache.set(key, objectUrl);
        return objectUrl;
      } catch {
        return null;
      } finally {
        this.ttsPending.delete(key);
      }
    })();

    this.ttsPending.set(key, task);
    return task;
  }

  private fetchTtsWithFastTimeout(
    speaker: SpeakerId,
    text: string,
    timeoutMs = 2600,
  ): Promise<string | null> {
    return new Promise((resolve) => {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      }, timeoutMs);
      void this.fetchTtsAudioUrl(speaker, text).then((url) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          resolve(url);
        }
      });
    });
  }

  public prefetchVoiceLines(lines: Array<{ speaker: SpeakerId; text: string }>): void {
    if (typeof window === 'undefined') {
      return;
    }
    this.prefetchTimers.forEach((id) => window.clearTimeout(id));
    this.prefetchTimers = [];
    lines.slice(0, 6).forEach((line, idx) => {
      const id = window.setTimeout(() => {
        if (!this.muted) {
          void this.fetchTtsAudioUrl(line.speaker, line.text, true);
        }
      }, idx * 280 + 30);
      this.prefetchTimers.push(id);
    });
  }

  private pickConsistentSpeechVoice(speaker: SpeakerId): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const liveVoices = window.speechSynthesis.getVoices();
    if (liveVoices.length > 0) {
      this.cachedVoices = liveVoices;
    }
    const all = this.cachedVoices;
    if (all.length === 0) return null;

    const roboticRx = /espeak|speech-dispatcher|festival|mbrola|flite|pico|eloquence/i;
    const lockedUri = this.lockedSpeechVoiceUri.get(speaker);
    if (lockedUri) {
      const lockedMatch = all.find(
        (v) => (v.voiceURI === lockedUri || v.name === lockedUri) && !roboticRx.test(v.name),
      );
      if (lockedMatch) return lockedMatch;
      this.lockedSpeechVoiceUri.delete(speaker);
    }

    const esVoices = all.filter(
      (v) => v.lang.toLowerCase().startsWith('es') && !roboticRx.test(v.name),
    );
    if (esVoices.length === 0) return null;

    // Prefer Natural / Neural / Online / Google voices over robotic local OS voices
    const scoreQuality = (v: SpeechSynthesisVoice) => {
      let s = 0;
      const n = v.name.toLowerCase();
      const l = v.lang.toLowerCase();
      if (/natural|neural|online|google/i.test(n)) s += 20;
      if (/es-419|es-mx|es-co|es-us|es-ar/i.test(l)) s += 8;
      else if (/es-es/i.test(l)) s += 4;
      if (!v.localService) s += 3;
      return s;
    };

    const femaleRx =
      /dalia|salom[eé]|camila|paloma|andrea|sof[ií]a|valeria|valentina|ximena|elena|paola|renata|tania|catalina|luc[ií]a|sabina|paulina|laura|helena|m[oó]nica|ang[eé]lica|isabela|mar[ií]a|carmen|esperanza|lupe|rosa|conchita|pen[eé]lope|m[ií]a|female|español/i;
    const maleRx =
      /jorge|alonso|rodrigo|tom[aá]s|emilio|gonzalo|sebasti[aá]n|ra[uú]l|diego|carlos|pablo|[aá]lvaro|luciano|mateo|juan|miguel|enrique|antonio|andr[eé]s|pedro|alejandro|sergio|fernando|male/i;

    const sorted = [...esVoices].sort((a, b) => scoreQuality(b) - scoreQuality(a));
    const maxVoice =
      pickBestUnifiedMaxSpeechVoice(all, lockedUri) || sorted[0];
    const nalaVoice =
      pickBestUnifiedNalaSpeechVoice(all, lockedUri, maxVoice.name) ||
      sorted.find((v) => femaleRx.test(v.name)) ||
      sorted[0];
    const lunaVoice =
      sorted.find((v) => femaleRx.test(v.name) && v.name !== nalaVoice.name) ||
      nalaVoice;
    // Keep Lula on a bright, bubbly, joyful Spanish female voice
    const lulaVoice =
      pickBestUnifiedLulaSpeechVoice(all, lockedUri, nalaVoice.name) ||
      sorted.find((v) => femaleRx.test(v.name)) ||
      nalaVoice;
    const hunterVoice =
      sorted.find((v) => maleRx.test(v.name) && v.name !== maxVoice.name && v.name !== nalaVoice.name) ||
      maxVoice;
    const simbaVoice =
      sorted.find(
        (v) =>
          maleRx.test(v.name) &&
          v.name !== maxVoice.name &&
          v.name !== nalaVoice.name,
      ) || hunterVoice;

    const chosen =
      speaker === 'nala'
        ? nalaVoice
        : speaker === 'luna'
          ? lunaVoice
          : speaker === 'lula'
            ? lulaVoice
            : speaker === 'hunter'
              ? hunterVoice
              : speaker === 'simba'
                ? simbaVoice
                : maxVoice;
    if (chosen) {
      this.lockedSpeechVoiceUri.set(speaker, chosen.voiceURI || chosen.name);
    }
    return chosen;
  }

  private preloadedUrls = new Set<string>();

  public preloadAudioUrls(urls: readonly string[]): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    for (const url of urls) {
      if (!url || this.preloadedUrls.has(url)) continue;
      this.preloadedUrls.add(url);
      try {
        const audio = new Audio();
        audio.preload = 'auto';
        audio.src = url;
      } catch {
        // Ignore preload failure
      }
    }
  }

  private playWebSpeech(
    speaker: SpeakerId,
    text: string,
    reqSeq: number,
    onEnded?: () => void,
    allowStandardVoice = false,
  ): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    try {
      const synth = window.speechSynthesis;
      const picked = this.pickConsistentSpeechVoice(speaker);
      if (!picked) {
        return false;
      }
      if (!allowStandardVoice && !/natural|neural|online|google/i.test(picked.name)) {
        return false;
      }
      const speakableText = normalizeSpeechTextForFallback(text);
      const utter = new SpeechSynthesisUtterance(speakableText || text);
      utter.lang = picked.lang || 'es-419';
      utter.voice = picked;

      // Keep natural, cheerful, non-robotic pitch & cadence across all levels
      utter.pitch =
        speaker === 'max'
          ? UNIFIED_MAX_VOICE_PROFILE.webSpeech.pitch
          : speaker === 'nala'
            ? UNIFIED_NALA_VOICE_PROFILE.webSpeech.pitch
            : speaker === 'lula'
              ? UNIFIED_LULA_VOICE_PROFILE.webSpeech.pitch
              : speaker === 'simba'
                ? 0.95
                : 1.0;
      utter.rate =
        speaker === 'max'
          ? UNIFIED_MAX_VOICE_PROFILE.webSpeech.rate
          : speaker === 'nala'
            ? UNIFIED_NALA_VOICE_PROFILE.webSpeech.rate
            : speaker === 'hunter'
              ? 1.0
              : speaker === 'simba'
                ? 0.99
                : speaker === 'luna'
                  ? 0.96
                  : speaker === 'lula'
                    ? UNIFIED_LULA_VOICE_PROFILE.webSpeech.rate
                    : 1.01;
      utter.volume =
        speaker === 'max'
          ? UNIFIED_MAX_VOICE_PROFILE.webSpeech.volume
          : speaker === 'nala'
            ? UNIFIED_NALA_VOICE_PROFILE.webSpeech.volume
            : speaker === 'lula'
              ? UNIFIED_LULA_VOICE_PROFILE.webSpeech.volume
              : 0.95;

      const finish = () => {
        this.clearSpeechTimers();
        this.voicePreparing = false;
        if (this.activeUtterance === utter) {
          this.activeUtterance = null;
          this.activeSpeaker = null;
        }
        if (reqSeq === this.voiceSeq) {
          onEnded?.();
          this.flushQueuedVoice();
        }
      };

      utter.onend = finish;
      utter.onerror = (ev) => {
        this.clearSpeechTimers();
        this.voicePreparing = false;
        if (this.activeUtterance === utter) {
          this.activeUtterance = null;
          this.activeSpeaker = null;
        }
        const errCode = (ev as SpeechSynthesisErrorEvent)?.error;
        if (errCode !== 'interrupted' && errCode !== 'canceled' && reqSeq === this.voiceSeq) {
          this.playCharacterChirp(speaker);
          onEnded?.();
          this.flushQueuedVoice();
        }
      };

      this.activeUtterance = utter;
      this.activeSpeaker = speaker;

      const speakNow = () => {
        if (reqSeq !== this.voiceSeq || this.muted) {
          this.voicePreparing = false;
          return;
        }
        this.voicePreparing = false;
        if (synth.paused) synth.resume();
        synth.speak(utter);
        // Guard against Chromium pausing speechSynthesis after ~14 seconds
        this.speechResumeTimer = window.setInterval(() => {
          if (reqSeq !== this.voiceSeq) {
            this.clearSpeechTimers();
            return;
          }
          try {
            if (synth.paused) synth.resume();
          } catch {
            // Ignore
          }
        }, 3500);
      };

      if (synth.speaking || synth.pending || Date.now() - this.lastSpeechCancelAt < 120) {
        if (synth.speaking || synth.pending) {
          this.lastSpeechCancelAt = Date.now();
          synth.cancel();
        }
        this.voicePreparing = true;
        this.speechDelayTimer = window.setTimeout(speakNow, 120);
      } else {
        speakNow();
      }
      return true;
    } catch {
      this.voicePreparing = false;
      return false;
    }
  }

  public playDialogueVoice(
    speaker: SpeakerId,
    textOrAudio?: string,
    audioUrl?: string,
    onEnded?: () => void,
  ): void {
    this.stopVoice(true);
    if (this.muted) return;
    const reqSeq = this.voiceSeq;
    this.activeSpeaker = speaker;

    const resolvedUrl =
      audioUrl || (textOrAudio && textOrAudio.startsWith('/') ? textOrAudio : undefined);
    const spokenText =
      textOrAudio && !textOrAudio.startsWith('/') ? textOrAudio : '';

    const bindAudioElement = (srcUrl: string, allowAutoplayRetry: boolean) => {
      this.voicePreparing = false;
      const audio = new Audio(resolveAssetUrl(srcUrl));
      audio.volume = 0.94;
      this.activeVoice = audio;
      this.attachAudioAnalyser(audio);
      audio.addEventListener(
        'ended',
        () => {
          if (this.activeVoice === audio) this.activeSpeaker = null;
          onEnded?.();
          if (reqSeq === this.voiceSeq) this.flushQueuedVoice();
        },
        { once: true },
      );
      audio.addEventListener(
        'error',
        () => {
          if (reqSeq !== this.voiceSeq) return;
          if (this.activeVoice === audio) this.activeSpeaker = null;
          this.playCharacterChirp(speaker);
          onEnded?.();
          this.flushQueuedVoice();
        },
        { once: true },
      );
      void audio.play().catch((err: unknown) => {
        if (reqSeq !== this.voiceSeq) return;
        const name = err instanceof Error ? err.name : '';
        if (allowAutoplayRetry && name === 'NotAllowedError') {
          this.clearRetryListeners();
          const retry = () => {
            this.clearRetryListeners();
            if (reqSeq !== this.voiceSeq || this.muted) return;
            void audio.play().catch(() => {});
          };
          window.addEventListener('pointerdown', retry, { once: true });
          window.addEventListener('keydown', retry, { once: true });
          this.pendingRetryCleanup = () => {
            window.removeEventListener('pointerdown', retry);
            window.removeEventListener('keydown', retry);
          };
          return;
        }
        if (name !== 'AbortError') {
          if (this.activeVoice === audio) this.activeSpeaker = null;
          this.playCharacterChirp(speaker);
          onEnded?.();
          this.flushQueuedVoice();
        }
      });
    };

    // Unify Max's voice across Levels 1, 2, 3, 4, and 5 to match public/assets/audio/l1-victory-max.wav:
    // play his verified unified WAV immediately when available, and route dynamic lines
    // through unified Gemini TTS (`Puck`) before falling back cleanly.
    if (speaker === 'max' && spokenText) {
      if (isVerifiedUnifiedMaxAssetUrl(resolvedUrl) && typeof Audio !== 'undefined') {
        bindAudioElement(resolvedUrl!, true);
        return;
      }

      const playMaxFallback = () => {
        this.voicePreparing = false;
        if (this.playWebSpeech('max', spokenText, reqSeq, onEnded, true)) {
          return;
        }
        this.activeSpeaker = null;
        this.playDogHappyBark();
        if (onEnded) window.setTimeout(onEnded, 500);
        this.flushQueuedVoice();
      };

      const cachedUrl = this.ttsUrlCache.get(`max:${spokenText.trim()}`);
      if (cachedUrl && typeof Audio !== 'undefined') {
        bindAudioElement(cachedUrl, true);
        return;
      }

      const missUntil = this.ttsRecentMissUntil.get(`max:${spokenText.trim()}`) ?? 0;
      if (Date.now() < missUntil) {
        playMaxFallback();
        return;
      }

      this.voicePreparing = true;
      void this.fetchTtsWithFastTimeout('max', spokenText).then((ttsUrl) => {
        if (reqSeq !== this.voiceSeq || this.muted) {
          this.voicePreparing = false;
          return;
        }
        if (ttsUrl && typeof Audio !== 'undefined') {
          bindAudioElement(ttsUrl, true);
          return;
        }
        playMaxFallback();
      });
      return;
    }

    // Unify Nala's voice exclusively in Level 1 to match public/assets/audio/l1-collected-all.wav (`Leda`):
    // play her verified Level 1 WAV immediately when available, or Gemini TTS (`Leda`),
    // falling back to bright cheerful Web Speech.
    if (speaker === 'nala' && spokenText) {
      if (isVerifiedUnifiedNalaAssetUrl(resolvedUrl) && typeof Audio !== 'undefined') {
        bindAudioElement(resolvedUrl!, true);
        return;
      }

      const playNalaFallback = () => {
        this.voicePreparing = false;
        if (this.playWebSpeech('nala', spokenText, reqSeq, onEnded, true)) {
          return;
        }
        this.activeSpeaker = null;
        this.playCharacterChirp('nala');
        if (onEnded) window.setTimeout(onEnded, 500);
        this.flushQueuedVoice();
      };

      const cachedUrl = this.ttsUrlCache.get(`nala:${spokenText.trim()}`);
      if (cachedUrl && typeof Audio !== 'undefined') {
        bindAudioElement(cachedUrl, true);
        return;
      }

      const missUntil = this.ttsRecentMissUntil.get(`nala:${spokenText.trim()}`) ?? 0;
      if (Date.now() < missUntil) {
        playNalaFallback();
        return;
      }

      this.voicePreparing = true;
      void this.fetchTtsWithFastTimeout('nala', spokenText).then((ttsUrl) => {
        if (reqSeq !== this.voiceSeq || this.muted) {
          this.voicePreparing = false;
          return;
        }
        if (ttsUrl && typeof Audio !== 'undefined') {
          bindAudioElement(ttsUrl, true);
          return;
        }
        playNalaFallback();
      });
      return;
    }

    if (resolvedUrl && typeof Audio !== 'undefined') {
      bindAudioElement(resolvedUrl, true);
      return;
    }

    if (spokenText) {
      const cachedUrl = this.ttsUrlCache.get(`${speaker}:${spokenText.trim()}`);
      if (cachedUrl && typeof Audio !== 'undefined') {
        bindAudioElement(cachedUrl, true);
        return;
      }

      const missUntil = this.ttsRecentMissUntil.get(`${speaker}:${spokenText.trim()}`) ?? 0;
      if (Date.now() < missUntil) {
        this.voicePreparing = false;
        if (!this.playWebSpeech(speaker, spokenText, reqSeq, onEnded, true)) {
          this.activeSpeaker = null;
          this.playCharacterChirp(speaker);
          if (onEnded) window.setTimeout(onEnded, 500);
          this.flushQueuedVoice();
        }
        return;
      }

      this.voicePreparing = true;
      void this.fetchTtsWithFastTimeout(speaker, spokenText).then((ttsUrl) => {
        if (reqSeq !== this.voiceSeq || this.muted) {
          this.voicePreparing = false;
          return;
        }
        if (ttsUrl && typeof Audio !== 'undefined') {
          bindAudioElement(ttsUrl, true);
          return;
        }
        this.voicePreparing = false;
        if (!this.playWebSpeech(speaker, spokenText, reqSeq, onEnded, true)) {
          this.activeSpeaker = null;
          this.playCharacterChirp(speaker);
          if (onEnded) window.setTimeout(onEnded, 500);
          this.flushQueuedVoice();
        }
      });
      return;
    }

    this.voicePreparing = false;
    this.activeSpeaker = null;
    this.playCharacterChirp(speaker);
    if (onEnded) window.setTimeout(onEnded, 500);
    this.flushQueuedVoice();
  }

  public playDogHappyBark(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Double cheerful puppy bark ("¡Guau, guau!")
    [0, 0.19].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      sub.type = 'triangle';
      const baseF = idx === 0 ? 310 : 350;
      osc.frequency.setValueAtTime(baseF * 0.72, now + offset);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.32, now + offset + 0.045);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.62, now + offset + 0.14);

      sub.frequency.setValueAtTime(baseF * 0.5, now + offset);
      sub.frequency.exponentialRampToValueAtTime(baseF * 0.38, now + offset + 0.14);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, now + offset);
      filter.Q.setValueAtTime(2.2, now + offset);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      sub.start(now + offset);
      osc.stop(now + offset + 0.16);
      sub.stop(now + offset + 0.16);
    });
  }

  public playCharacterChirp(speaker: SpeakerId): void {
    if (speaker === 'max') {
      this.playDogHappyBark();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs =
      speaker === 'hunter'
        ? [220, 293.66, 329.63]
        : speaker === 'simba'
          ? [261.63, 329.63, 392.0]
          : speaker === 'luna'
            ? [523.25, 440, 587.33]
            : speaker === 'lula'
              ? [587.33, 739.99, 880]
              : [680, 880, 1040];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = speaker === 'hunter' || speaker === 'luna' || speaker === 'simba' ? 'triangle' : 'sine';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, t0 + 0.05);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.09);
    });
  }

  public playLassoCast(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public playLogSplashPull(isHundred: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = isHundred ? [293.66, 392, 523.25, 659.25] : [440, 587.33];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.13, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.22);
    });
  }

  public playRopeTie(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.13, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  public playBridgeAssemble(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [130.81, 164.81, 196.0, 261.63, 392.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      const t0 = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.38);
    });
  }

  public playChuteSlide(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 440, 587.33].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.05;
      osc.frequency.setValueAtTime(freq * 0.85, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t0 + 0.09);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.12, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    });
  }

  public playWoodHammer(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Warm wooden mallet knock + bright confirmation ping
    const knock = ctx.createOscillator();
    const kGain = ctx.createGain();
    knock.type = 'triangle';
    knock.frequency.setValueAtTime(195, now);
    knock.frequency.exponentialRampToValueAtTime(82, now + 0.09);
    kGain.gain.setValueAtTime(0.22, now);
    kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    knock.connect(kGain).connect(ctx.destination);
    knock.start(now);
    knock.stop(now + 0.12);

    const ding = ctx.createOscillator();
    const dGain = ctx.createGain();
    ding.type = 'sine';
    ding.frequency.setValueAtTime(784, now + 0.04);
    ding.frequency.exponentialRampToValueAtTime(1046.5, now + 0.16);
    dGain.gain.setValueAtTime(0.001, now + 0.04);
    dGain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    ding.connect(dGain).connect(ctx.destination);
    ding.start(now + 0.04);
    ding.stop(now + 0.24);
  }

  public playFireworkBurst(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Gentle rising whistle
    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(480, now);
    whistle.frequency.exponentialRampToValueAtTime(1450, now + 0.22);
    wGain.gain.setValueAtTime(0.001, now);
    wGain.gain.linearRampToValueAtTime(0.06, now + 0.05);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    whistle.connect(wGain).connect(ctx.destination);
    whistle.start(now);
    whistle.stop(now + 0.25);

    // Sparkling noise burst at t + 0.22
    const bufLen = Math.floor(ctx.sampleRate * 0.38);
    const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.pow(1 - i / bufLen, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now + 0.22);
    filter.Q.setValueAtTime(0.9, now + 0.22);
    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.18, now + 0.22);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    src.connect(filter).connect(bGain).connect(ctx.destination);
    src.start(now + 0.22);

    // Twinkling harmonic chime
    [880, 1174.66, 1567.98].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + 0.24 + idx * 0.04;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.06, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.3);
    });
  }

  public playSniffSound(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [0, 0.16].forEach((offset) => {
      const bufferSize = Math.floor(ctx.sampleRate * 0.1);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now + offset);
      filter.Q.setValueAtTime(2.5, now + offset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);

      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(now + offset);
    });

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.55);
    g.gain.setValueAtTime(0.001, now + 0.25);
    g.gain.linearRampToValueAtTime(0.08, now + 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(g).connect(ctx.destination);
    osc.start(now + 0.25);
    osc.stop(now + 0.6);
  }

  public playSeedPickup(kind: SeedKind): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes =
      kind === 'unit'
        ? [587.33, 783.99]
        : kind === 'ten'
          ? [440, 554.37, 659.25]
          : [392, 493.88, 587.33, 783.99];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'hundred' ? 'triangle' : 'sine';
      const t0 = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.12, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playLand(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playTubeDrop(tube: 'U' | 'D' | 'C'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const base = tube === 'U' ? 660 : tube === 'D' ? 495 : 370;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.1);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playFusion(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  public playCreakWarning(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.linearRampToValueAtTime(105, now + 0.18);
    osc.frequency.linearRampToValueAtTime(125, now + 0.3);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  public playGearTurn(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.14, 0.28, 0.42].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110 + idx * 18, now + offset);
      osc.frequency.exponentialRampToValueAtTime(75, now + offset + 0.12);
      gain.gain.setValueAtTime(0.12, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.13);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.14);
    });
  }

  public playVictoryFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const melody = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.16 },
      { f: 1046.5, t: 0.38, d: 0.42 },
    ];
    melody.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.14, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  public playFlashlightPulse(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [784, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.04;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t0 + 0.12);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.09, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    });
  }

  public playLeverActivate(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.13, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.28);
    });
  }

  public playCrystalShatter(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Anvil strike + cascading high crystal chimes
    const strike = ctx.createOscillator();
    const sGain = ctx.createGain();
    strike.type = 'triangle';
    strike.frequency.setValueAtTime(320, now);
    strike.frequency.exponentialRampToValueAtTime(110, now + 0.09);
    sGain.gain.setValueAtTime(0.18, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    strike.connect(sGain).connect(ctx.destination);
    strike.start(now);
    strike.stop(now + 0.12);

    [1046.5, 1318.51, 1567.98, 1975.53].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + 0.04 + i * 0.045;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.1, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  public playFunnelExtract(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public startCaveAmbience(): void {
    if (this.muted || this.caveAmbienceRunning) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.caveAmbienceRunning = true;
    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.028, ctx.currentTime + 1.2);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, ctx.currentTime);
      filter.connect(master).connect(ctx.destination);

      const freqs = [98.0, 146.83];
      const oscs: OscillatorNode[] = [];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(idx === 0 ? 0.65 : 0.25, ctx.currentTime);
        osc.connect(subGain).connect(filter);
        osc.start();
        oscs.push(osc);
      });
      this.caveAmbGain = master;
      this.caveAmbOscs = oscs;

      const scheduleDroplet = () => {
        if (!this.caveAmbienceRunning || this.muted || !this.ctx) return;
        if (!this.isVoiceSpeaking()) {
          const c = this.ctx;
          const t = c.currentTime;
          const notes = [880, 1046.5, 1174.66, 1318.51];
          const f = notes[Math.floor(Math.random() * notes.length)];
          const drop = c.createOscillator();
          const dg = c.createGain();
          drop.type = 'sine';
          drop.frequency.setValueAtTime(f, t);
          drop.frequency.exponentialRampToValueAtTime(f * 1.18, t + 0.08);
          dg.gain.setValueAtTime(0.001, t);
          dg.gain.linearRampToValueAtTime(0.025, t + 0.012);
          dg.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
          drop.connect(dg).connect(c.destination);
          drop.start(t);
          drop.stop(t + 0.3);
        }
        this.caveDropletTimer = window.setTimeout(
          scheduleDroplet,
          2600 + Math.floor(Math.random() * 1900),
        );
      };
      this.caveDropletTimer = window.setTimeout(scheduleDroplet, 1800);
    } catch {
      this.stopCaveAmbience();
    }
  }

  public stopCaveAmbience(): void {
    this.caveAmbienceRunning = false;
    if (this.caveDropletTimer !== null) {
      window.clearTimeout(this.caveDropletTimer);
      this.caveDropletTimer = null;
    }
    this.caveAmbOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped
      }
    });
    this.caveAmbOscs = [];
    if (this.caveAmbGain) {
      try {
        this.caveAmbGain.disconnect();
      } catch {
        // Ignore
      }
      this.caveAmbGain = null;
    }
  }

  public playLightStationIgnite(stage: 1 | 2 | 3): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      stage === 1
        ? [523.25, 659.25, 783.99, 1046.5]
        : stage === 2
          ? [587.33, 739.99, 880, 1174.66]
          : [440, 554.37, 659.25, 880, 1318.51];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.38);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.4);
    });
  }

  public playSecretChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [659.25, 880, 1318.51, 1760].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.32);
    });
  }

  public isMusicPlaying(): boolean {
    return this.musicRunning;
  }

  public getMusicLevel(): LevelId | null {
    return this.musicRunning ? this.musicLevel : null;
  }

  public startLevelMusic(level: LevelId): void {
    if (this.muted) return;
    if (this.musicRunning && this.musicLevel === level) return;
    this.stopLevelMusic();

    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(
        (this.isVoiceSpeaking() ? 0.018 : 0.055) * this.musicVolume,
        ctx.currentTime + 0.5,
      );

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(level === 3 ? 2600 : 3200, ctx.currentTime);
      filter.connect(master).connect(ctx.destination);

      this.musicLevel = level;
      this.musicRunning = true;
      this.musicGain = master;
      this.musicFilter = filter;
      this.musicStepIdx = 0;
      this.musicNextNoteTime = ctx.currentTime + 0.06;

      // Cheerful, lively loops per level (notes in MIDI-like Hz, bass in Hz)
      const patterns: Record<
        LevelId,
        { stepSec: number; melody: number[]; bass: number[] }
      > = {
        1: {
          // Vivero Real: Sunny playful C-major marimba bounce (~112 BPM 8th notes)
          stepSec: 0.265,
          melody: [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 880, 783.99],
          bass: [130.81, 0, 196.0, 0, 174.61, 0, 196.0, 0, 130.81, 0, 164.81, 0, 174.61, 0, 196.0, 0],
        },
        2: {
          // El Río: Upbeat G-major energetic river adventure (~122 BPM)
          stepSec: 0.245,
          melody: [392.0, 493.88, 587.33, 783.99, 739.99, 587.33, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0, 440.0, 493.88, 587.33],
          bass: [98.0, 146.83, 98.0, 0, 130.81, 0, 146.83, 0, 110.0, 0, 146.83, 0, 98.0, 146.83, 196.0, 0],
        },
        3: {
          // La Cueva de los Enigmas: Enchanted crystal chimes & lively curiosity (~116 BPM)
          stepSec: 0.258,
          melody: [587.33, 698.46, 880.0, 1046.5, 880.0, 783.99, 698.46, 659.25, 587.33, 659.25, 698.46, 880.0, 1174.66, 1046.5, 880.0, 783.99],
          bass: [146.83, 0, 220.0, 0, 174.61, 0, 196.0, 0, 146.83, 0, 174.61, 0, 196.0, 0, 220.0, 0],
        },
        4: {
          // La Pradera: Joyful sunlit F-major pastoral adventure (~118 BPM, same marimba/woodwind lineage)
          stepSec: 0.254,
          melody: [349.23, 440.0, 523.25, 698.46, 659.25, 587.33, 523.25, 440.0, 392.0, 440.0, 523.25, 587.33, 698.46, 880.0, 783.99, 659.25],
          bass: [174.61, 0, 261.63, 0, 220.0, 0, 261.63, 0, 196.0, 0, 233.08, 0, 261.63, 0, 174.61, 0],
        },
        5: {
          // El Gran Refugio del Roble: Warm D-major carpentry & enchanted treehouse adventure (~116 BPM)
          stepSec: 0.258,
          melody: [587.33, 739.99, 880.0, 739.99, 987.77, 880.0, 739.99, 659.25, 587.33, 659.25, 739.99, 880.0, 1174.66, 987.77, 880.0, 739.99],
          bass: [146.83, 0, 220.0, 0, 196.0, 0, 220.0, 0, 146.83, 0, 185.0, 0, 196.0, 0, 220.0, 0],
        },
      };

      const scheduleStep = () => {
        if (!this.musicRunning || this.muted || !this.ctx || !this.musicFilter || !this.musicGain) {
          return;
        }
        const c = this.ctx;
        const targetGain = (this.isVoiceSpeaking() ? 0.017 : 0.055) * this.musicVolume;
        this.musicGain.gain.setTargetAtTime(targetGain, c.currentTime, 0.12);

        if (level === 5) {
          const targetFreq =
            this.musicMood === 'challenge'
              ? 2200
              : this.musicMood === 'celebration'
                ? 4200
                : this.musicMood === 'reconstruct'
                  ? 3600
                  : 3200;
          this.musicFilter.frequency.setTargetAtTime(targetFreq, c.currentTime, 0.25);
        }

        const pat = patterns[level];
        const stepDur =
          level === 5 && this.musicMood === 'celebration'
            ? pat.stepSec * 0.9
            : level === 5 && this.musicMood === 'challenge'
              ? pat.stepSec * 1.08
              : pat.stepSec;
        while (this.musicNextNoteTime < c.currentTime + 0.34) {
          const step = this.musicStepIdx % pat.melody.length;
          const t = this.musicNextNoteTime;
          const mFreq = pat.melody[step];
          const bFreq = pat.bass[step];

          if (mFreq > 0) {
            const osc = c.createOscillator();
            const ng = c.createGain();
            osc.type = level === 3 ? (step % 4 === 0 ? 'triangle' : 'sine') : 'triangle';
            osc.frequency.setValueAtTime(mFreq, t);
            ng.gain.setValueAtTime(0.001, t);
            ng.gain.linearRampToValueAtTime(level === 3 ? 0.42 : 0.38, t + 0.018);
            ng.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 0.92);
            osc.connect(ng).connect(this.musicFilter);
            osc.start(t);
            osc.stop(t + stepDur);
          }

          if (bFreq > 0) {
            const bassOsc = c.createOscillator();
            const bg = c.createGain();
            bassOsc.type = 'sine';
            bassOsc.frequency.setValueAtTime(bFreq, t);
            bg.gain.setValueAtTime(0.001, t);
            bg.gain.linearRampToValueAtTime(0.48, t + 0.02);
            bg.gain.exponentialRampToValueAtTime(0.001, t + stepDur * 1.45);
            bassOsc.connect(bg).connect(this.musicFilter);
            bassOsc.start(t);
            bassOsc.stop(t + stepDur * 1.5);
          }

          this.musicNextNoteTime += stepDur;
          this.musicStepIdx += 1;
        }
      };

      scheduleStep();
      this.musicTimer = window.setInterval(scheduleStep, 140);
    } catch {
      this.stopLevelMusic();
    }
  }

  public stopLevelMusic(): void {
    this.musicRunning = false;
    this.musicLevel = null;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicFilter) {
      try {
        this.musicFilter.disconnect();
      } catch {
        // Ignore
      }
      this.musicFilter = null;
    }
    if (this.musicGain) {
      try {
        this.musicGain.disconnect();
      } catch {
        // Ignore
      }
      this.musicGain = null;
    }
  }

  public playSafeRespawn(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.16);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playPrecisionGlovesPulse(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.04;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, t0 + 0.1);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.09, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });
  }

  public playMeadowFoodPickup(kind: MeadowFoodKind): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes =
      kind === 'carrot'
        ? [523.25, 659.25, 783.99] // crisp garden pop
        : kind === 'apple'
          ? [440, 587.33, 880] // bright orchard pluck
          : kind === 'berry'
            ? [659.25, 783.99, 987.77] // juicy chime
            : [587.33, 880, 1174.66, 1396.91]; // golden seed sparkle
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = kind === 'seed' ? 'sine' : 'triangle';
      const t0 = now + i * 0.05;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.12, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.22);
    });
  }

  public playMeadowStationComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.38);
    });
  }

  public startMeadowAmbience(): void {
    if (this.muted || this.meadowAmbienceRunning) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.meadowAmbienceRunning = true;
    try {
      // Soft filtered breeze/stream murmur
      const bufLen = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < bufLen; i++) {
        const white = Math.random() * 2 - 1;
        prev = prev * 0.96 + white * 0.04;
        data[i] = prev;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.8);

      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
      this.meadowAmbSource = src;
      this.meadowAmbGain = gain;

      const scheduleBird = () => {
        if (!this.meadowAmbienceRunning || this.muted || !this.ctx) return;
        if (!this.isVoiceSpeaking()) {
          const c = this.ctx;
          const t = c.currentTime;
          const base = 1560 + Math.random() * 680;
          [0, 0.11, 0.23].forEach((off, idx) => {
            const osc = c.createOscillator();
            const g = c.createGain();
            osc.type = 'sine';
            const f0 = base * (idx === 1 ? 1.22 : 1.0);
            osc.frequency.setValueAtTime(f0, t + off);
            osc.frequency.exponentialRampToValueAtTime(f0 * 1.28, t + off + 0.06);
            g.gain.setValueAtTime(0.001, t + off);
            g.gain.linearRampToValueAtTime(0.022, t + off + 0.014);
            g.gain.exponentialRampToValueAtTime(0.0008, t + off + 0.09);
            osc.connect(g).connect(c.destination);
            osc.start(t + off);
            osc.stop(t + off + 0.1);
          });
        }
        this.meadowBirdTimer = window.setTimeout(
          scheduleBird,
          2900 + Math.floor(Math.random() * 2400),
        );
      };
      this.meadowBirdTimer = window.setTimeout(scheduleBird, 1400);
    } catch {
      this.stopMeadowAmbience();
    }
  }

  public stopMeadowAmbience(): void {
    this.meadowAmbienceRunning = false;
    if (this.meadowBirdTimer !== null) {
      window.clearTimeout(this.meadowBirdTimer);
      this.meadowBirdTimer = null;
    }
    if (this.meadowAmbSource) {
      try {
        this.meadowAmbSource.stop();
        this.meadowAmbSource.disconnect();
      } catch {
        // Ignore
      }
      this.meadowAmbSource = null;
    }
    if (this.meadowAmbGain) {
      try {
        this.meadowAmbGain.disconnect();
      } catch {
        // Ignore
      }
      this.meadowAmbGain = null;
    }
  }

  public playOakBasketCrystal(green: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = green ? [587.33, 739.99, 880, 1174.66] : [392.0, 349.23];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = green ? 'triangle' : 'sine';
      const t0 = now + idx * 0.065;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(this.sfxVol(green ? 0.14 : 0.11), t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + (green ? 0.34 : 0.24));
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + (green ? 0.36 : 0.26));
    });
  }

  public playMarkTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(this.sfxVol(0.1), now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playSawCut(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Rhythmic back-and-forth friendly saw zip + emerald magic chime
    [0, 0.11, 0.22].forEach((off) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, now + off);
      osc.frequency.setValueAtTime(280, now + off);
      osc.frequency.linearRampToValueAtTime(420, now + off + 0.08);
      g.gain.setValueAtTime(0.001, now + off);
      g.gain.linearRampToValueAtTime(this.sfxVol(0.085), now + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.1);
      osc.connect(filter).connect(g).connect(ctx.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.11);
    });
    const sparkle = ctx.createOscillator();
    const sg = ctx.createGain();
    sparkle.type = 'sine';
    sparkle.frequency.setValueAtTime(1046.5, now + 0.16);
    sparkle.frequency.exponentialRampToValueAtTime(1567.98, now + 0.34);
    sg.gain.setValueAtTime(0.001, now + 0.16);
    sg.gain.linearRampToValueAtTime(this.sfxVol(0.11), now + 0.19);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    sparkle.connect(sg).connect(ctx.destination);
    sparkle.start(now + 0.16);
    sparkle.stop(now + 0.4);
  }

  public playWoodSplit(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [240, 320, 440].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.045;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, t0 + 0.08);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(this.sfxVol(0.14), t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.12);
    });
  }

  public playWoodInstall(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(210, now);
    thud.frequency.exponentialRampToValueAtTime(95, now + 0.09);
    tg.gain.setValueAtTime(this.sfxVol(0.2), now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    thud.connect(tg).connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.12);

    [587.33, 880, 1174.66].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + 0.05 + idx * 0.05;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(this.sfxVol(0.11), t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  public playPantryChest(open: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = open ? [392, 493.88, 587.33, 783.99] : [587.33, 493.88, 392];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.06;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(this.sfxVol(0.12), t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.22);
    });
  }

  public playMontacargasMove(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 277.18, 329.63].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + idx * 0.075;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 1.18, t0 + 0.14);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(this.sfxVol(0.09), t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.24);
    });
  }

  public playOakStairGrow(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const t0 = now + idx * 0.09;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(this.sfxVol(0.13), t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }
}

export const audioEngine = new GameAudioEngine();
