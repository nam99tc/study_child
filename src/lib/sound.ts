import { audioName } from './audio-name';

/** The third part is the speed; left out, a line plays as recorded. */
export type Say = readonly ['en' | 'vi', string, number?];

/** iPad Safari unlocks audio per element, so every line plays through this one. */
const voice = typeof Audio === 'undefined' ? null : new Audio();
if (voice) Object.assign(voice, { preservesPitch: true, webkitPreservesPitch: true });
/** Lines already downloaded, so they start the moment they are asked for. */
const ready = new Map<string, string>();
const pathOf = ([lang, text]: Say) => `/audio/${audioName(lang, text)}`;

export async function preload(lines: Say[]) {
  const todo = [...new Set(lines.map(pathOf))].filter((p) => !ready.has(p));
  const worker = async () => {
    for (let p = todo.shift(); p; p = todo.shift()) {
      try {
        const res = await fetch(p);
        if (res.ok) ready.set(p, URL.createObjectURL(await res.blob()));
      } catch { /* say() falls back to the network path */ }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

let turn = 0;
let finishLine: (() => void) | null = null;

export function hush() {
  turn++;
  voice?.pause();
  finishLine?.();
}

/** Speaks lines in order. A newer call replaces the current one. Resolves true if it was heard to the end. */
export async function say(...lines: Say[]): Promise<boolean> {
  hush();
  const mine = turn;
  for (const [lang, text, speed = 1] of lines) {
    if (!voice || mine !== turn) return false;
    await new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(guard);
        voice.onended = voice.onerror = null;
        finishLine = null;
        resolve();
      };
      // A stalled network must not leave a child waiting.
      const guard = setTimeout(done, 20000);
      finishLine = done;
      voice.onended = voice.onerror = done;
      const path = pathOf([lang, text]);
      // Loading a new source puts the speed back to the default one.
      voice.defaultPlaybackRate = speed;
      voice.src = ready.get(path) ?? path;
      voice.playbackRate = speed;
      voice.play().catch(done);
    });
  }
  return mine === turn;
}

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  try {
    const w = window as unknown as { webkitAudioContext?: typeof AudioContext };
    const Ctor = window.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state !== 'running') void ctx.resume();
    return ctx;
  } catch { return null; }
}

function note(freq: number, at: number, len: number, vol: number, type: OscillatorType = 'sine', slideTo?: number) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}

export const fx = {
  tap: () => note(520, 0, 0.09, 0.12, 'triangle', 760),
  pop: () => note(420, 0, 0.13, 0.25, 'sine', 1300),
  jump: () => note(260, 0, 0.28, 0.14, 'square', 720),
  wrong: () => { note(300, 0, 0.16, 0.14, 'triangle', 230); note(230, 0.15, 0.22, 0.14, 'triangle', 180); },
  right: () => [659, 784, 1047].forEach((f, i) => note(f, i * 0.08, 0.3, 0.16, 'triangle')),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.13, 0.42, 0.17, 'triangle')),
};

const TUNE = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 587, 659, 0, 587, 440, 0, 523, 0, 659, 784, 0, 880, 784, 0, 659, 587, 523, 0, 587, 0, 523, 0];
const BASS = [131, 196, 110, 147];
let timer: ReturnType<typeof setInterval> | null = null;
let beat = 0;
export function setMusic(on: boolean) {
  if (timer) clearInterval(timer);
  timer = null;
  if (!on) return;
  timer = setInterval(() => {
    if (document.hidden || !ctx || ctx.state !== 'running') return;
    const f = TUNE[beat % TUNE.length];
    if (f) note(f, 0, 0.3, 0.016, 'triangle');
    if (beat % 4 === 0) note(BASS[Math.floor(beat / 8) % 4], 0, 0.6, 0.026);
    beat++;
  }, 230);
}

/** Call from the first tap: browsers keep sound off until then. */
export const wakeAudio = () => { audio(); };
