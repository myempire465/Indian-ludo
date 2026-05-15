// useSound — thin Howler.js wrapper.
// All sounds are generated as AudioContext tones (no external files needed).
// Replace with real .ogg files in /public/sounds/ when available.
import { useCallback, useRef } from 'react';

type SoundName = 'roll' | 'move' | 'capture' | 'mane' | 'win' | 'bonus';

function playTone(
  freq: number, duration: number, type: OscillatorType = 'sine',
  gain = 0.18, fadeOut = true
) {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    vol.gain.setValueAtTime(gain, ctx.currentTime);
    if (fadeOut) vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => ctx.close();
  } catch { /* AudioContext not available (SSR / test env) */ }
}

const SOUNDS: Record<SoundName, () => void> = {
  roll:    () => { playTone(220, 0.12, 'triangle', 0.15); playTone(330, 0.1, 'triangle', 0.1); },
  move:    () => playTone(440, 0.08, 'sine', 0.12),
  capture: () => { playTone(200, 0.15, 'sawtooth', 0.2); setTimeout(() => playTone(150, 0.2, 'sawtooth', 0.18), 120); },
  mane:    () => { [523,659,784,1047].forEach((f,i) => setTimeout(() => playTone(f, 0.18, 'sine', 0.2), i*80)); },
  win:     () => { [523,659,784,1047,1319].forEach((f,i) => setTimeout(() => playTone(f, 0.25, 'sine', 0.22), i*100)); },
  bonus:   () => { playTone(660, 0.1, 'sine', 0.15); setTimeout(() => playTone(880, 0.12, 'sine', 0.18), 100); },
};

export function useSound() {
  const muted = useRef(false);
  const play = useCallback((name: SoundName) => {
    if (muted.current) return;
    SOUNDS[name]?.();
  }, []);
  const toggleMute = useCallback(() => { muted.current = !muted.current; }, []);
  return { play, toggleMute, isMuted: () => muted.current };
}
