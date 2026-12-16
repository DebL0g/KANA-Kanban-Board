let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.06,
  delay = 0,
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  pickup(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.09, 'sine', 0.045);
    playTone(659.25, 0.09, 'sine', 0.04, 0.04);
  },
  drop(enabled: boolean) {
    if (!enabled) return;
    playTone(587.33, 0.1, 'triangle', 0.045);
    playTone(783.99, 0.12, 'sine', 0.04, 0.05);
  },
  add(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.08, 'sine', 0.04);
    playTone(554.37, 0.09, 'sine', 0.045, 0.05);
    playTone(659.25, 0.12, 'triangle', 0.045, 0.1);
  },
  complete(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, 0.18, 'triangle', 0.055, i * 0.065));
  },
  levelUp(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, i) => playTone(n, 0.24, 'sine', 0.06, i * 0.075));
  },
  delete(enabled: boolean) {
    if (!enabled) return;
    playTone(349.23, 0.1, 'sine', 0.04);
    playTone(261.63, 0.14, 'sine', 0.035, 0.06);
  },
};
