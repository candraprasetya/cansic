import { create } from 'zustand';
import { getAudio } from '@/state/player';

const KARAOKE_KEY = 'cansic:karaoke';
const PITCH_KEY = 'cansic:pitch';

export const MIN_PITCH = -6;
export const MAX_PITCH = 6;

interface KaraokeState {
  enabled: boolean;
  semitones: number;
  setEnabled: (enabled: boolean) => void;
  setSemitones: (semitones: number) => void;
  toggle: () => void;
  resetPitch: () => void;
}

function readEnabled(): boolean {
  return localStorage.getItem(KARAOKE_KEY) === '1';
}

function readPitch(): number {
  const n = Number(localStorage.getItem(PITCH_KEY));
  return Number.isFinite(n) ? Math.max(MIN_PITCH, Math.min(MAX_PITCH, Math.round(n))) : 0;
}

// Per-element Web Audio graph for real-time Mid/Side vocal cancellation.
interface KaraokeNodes {
  ctx: AudioContext;
  dryGain: GainNode;
  wetGain: GainNode;
}

const wiredElements = new WeakMap<HTMLAudioElement, KaraokeNodes>();

function ensureGraph(audio: HTMLAudioElement): KaraokeNodes | null {
  const existing = wiredElements.get(audio);
  if (existing) return existing;
  try {
    const ctx = new AudioContext();
    const source = ctx.createMediaElementSource(audio);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 1;
    source.connect(dryGain);
    dryGain.connect(ctx.destination);

    // Wet path: Mid/Side cancellation (L - R) removes center-panned vocals,
    // plus a tight 110 Hz lowpass bypass for kick/bass and vocal-presence
    // notch dips to attenuate residual reverb/double-tracked vocals.
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0;

    const splitter = ctx.createChannelSplitter(2);
    const invertR = ctx.createGain();
    invertR.gain.value = -1;
    const midSideSum = ctx.createGain();
    midSideSum.gain.value = 1.0;

    const vocalDip1 = ctx.createBiquadFilter();
    vocalDip1.type = 'peaking';
    vocalDip1.frequency.value = 1200;
    vocalDip1.Q.value = 1.2;
    vocalDip1.gain.value = -8;

    const vocalDip2 = ctx.createBiquadFilter();
    vocalDip2.type = 'peaking';
    vocalDip2.frequency.value = 2800;
    vocalDip2.Q.value = 1.4;
    vocalDip2.gain.value = -6;

    source.connect(splitter);
    splitter.connect(midSideSum, 0);
    splitter.connect(invertR, 1);
    invertR.connect(midSideSum);
    midSideSum.connect(vocalDip1);
    vocalDip1.connect(vocalDip2);
    vocalDip2.connect(wetGain);

    const bassKeep = ctx.createBiquadFilter();
    bassKeep.type = 'lowpass';
    bassKeep.frequency.value = 110;
    const bassGain = ctx.createGain();
    bassGain.gain.value = 0.9;
    source.connect(bassKeep);
    bassKeep.connect(bassGain);
    bassGain.connect(wetGain);

    wetGain.connect(ctx.destination);

    const nodes = { ctx, dryGain, wetGain };
    wiredElements.set(audio, nodes);
    return nodes;
  } catch {
    return null;
  }
}

export function applyKaraokeToAudio(enabled: boolean, semitones: number): void {
  const audio = getAudio();
  if (!audio) return;

  // Pitch / key shift via playbackRate with preservesPitch disabled when shifted.
  const clamped = Math.max(MIN_PITCH, Math.min(MAX_PITCH, Math.round(semitones)));
  if (clamped === 0) {
    audio.preservesPitch = true;
    audio.playbackRate = 1;
  } else {
    audio.preservesPitch = false;
    audio.playbackRate = Math.pow(2, clamped / 12);
  }

  // Only create AudioContext when the user actually enables Karaoke mode.
  const nodes = enabled ? ensureGraph(audio) : wiredElements.get(audio) ?? null;
  if (!nodes) return;
  if (nodes.ctx.state === 'suspended') {
    void nodes.ctx.resume().catch(() => {});
  }
  const now = nodes.ctx.currentTime;
  nodes.dryGain.gain.setTargetAtTime(enabled ? 0 : 1, now, 0.04);
  nodes.wetGain.gain.setTargetAtTime(enabled ? 1 : 0, now, 0.04);
}

export const useKaraoke = create<KaraokeState>()((set, get) => ({
  enabled: readEnabled(),
  semitones: readPitch(),
  setEnabled: (enabled) => {
    if (enabled) localStorage.setItem(KARAOKE_KEY, '1');
    else localStorage.removeItem(KARAOKE_KEY);
    set({ enabled });
    applyKaraokeToAudio(enabled, get().semitones);
  },
  setSemitones: (semitones) => {
    const clamped = Math.max(MIN_PITCH, Math.min(MAX_PITCH, Math.round(semitones)));
    if (clamped === 0) localStorage.removeItem(PITCH_KEY);
    else localStorage.setItem(PITCH_KEY, String(clamped));
    set({ semitones: clamped });
    applyKaraokeToAudio(get().enabled, clamped);
  },
  toggle: () => {
    const next = !get().enabled;
    get().setEnabled(next);
  },
  resetPitch: () => get().setSemitones(0),
}));

export function pitchLabel(semitones: number): string {
  if (semitones === 0) return 'Original (0)';
  return semitones > 0 ? `+${semitones} st` : `${semitones} st`;
}
