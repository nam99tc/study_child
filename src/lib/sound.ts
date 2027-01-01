import { audioName } from './audio-name';

/** The third part is the speed; left out, a line plays as recorded. Lines with a fourth part, the rest after them in seconds, are joined into one sound. */
export type Say = readonly ['en' | 'vi', string, number?, number?];

/** iPad Safari unlocks audio per element, so every line plays through this one. */
const voice = typeof Audio === 'undefined' ? null : new Audio();
if (voice) Object.assign(voice, { preservesPitch: true, webkitPreservesPitch: true });
/** Lines already downloaded, so they start the moment they are asked for. */
const ready = new Map<string, string>();
const blobs = new Map<string, Blob>();
const pathOf = ([lang, text]: Say) => `/audio/${audioName(lang, text)}`;

export async function preload(lines: Say[]) {
  const todo = [...new Set(lines.map(pathOf))].filter((p) => !ready.has(p));
  const worker = async () => {
    for (let p = todo.shift(); p; p = todo.shift()) {
      try {
        const res = await fetch(p);
        if (res.ok) { const b = await res.blob(); blobs.set(p, b); ready.set(p, URL.createObjectURL(b)); }
      } catch { /* say() falls back to the network path */ }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

const RATE = 44100;
const waves = new Map<string, Promise<Float32Array>>();
/** One clip as samples, without the silence around it. */
function wave(path: string): Promise<Float32Array> {
  let w = waves.get(path);
  if (!w) {
    w = (async () => {
      const Ctor = window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
      const x = (await new Ctor(1, 1, RATE).decodeAudioData(await blobs.get(path)!.arrayBuffer())).getChannelData(0);
      let [a, b] = [0, x.length];
      while (a < b && Math.abs(x[a]) < 0.004) a++;
      while (b > a && Math.abs(x[b - 1]) < 0.004) b--;
      return x.slice(Math.max(0, a - 440), Math.min(x.length, b + 440));
    })();
    waves.set(path, w);
    w.catch(() => waves.delete(path));
  }
  return w;
}

/** The mouth closes for a moment before these sounds; without that they blur into the word before. */
const closed = (t: string) => /^(c|k|t|p|q|b|đ)/i.test(t);
/** One unbroken sound from many clips: loading them one by one leaves a hole at every join. */
async function joined(run: Say[]): Promise<string> {
  await preload(run);
  const parts = await Promise.all(run.map((l) => wave(pathOf(l))));
  const fade = Math.round(RATE * 0.012);
  const at: number[] = [];
  let size = 0;
  parts.forEach((x, i) => { at.push(size); size += x.length + (run[i][3] ? Math.round(run[i][3]! * RATE) : i + 1 < run.length && closed(run[i + 1][1]) ? Math.round(RATE * (/(c|ch|t|p)$/i.test(run[i][1]) ? 0.075 : 0.035)) : -fade); });
  const all = new Float32Array(size + fade);
  parts.forEach((x, i) => { for (let k = 0; k < x.length; k++) all[at[i] + k] += x[k] * Math.min(1, (k + 1) / fade, (x.length - k) / fade); });
  const view = new DataView(new ArrayBuffer(44 + all.length * 2));
  const word = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  word(0, 'RIFF'); view.setUint32(4, 36 + all.length * 2, true); word(8, 'WAVEfmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); word(36, 'data'); view.setUint32(40, all.length * 2, true);
  all.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return URL.createObjectURL(new Blob([view], { type: 'audio/wav' }));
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
  for (let i = 0; i < lines.length; i++) {
    const [lang, text, speed = 1] = lines[i];
    if (!voice || mine !== turn) return false;
    let n = i;
    while (n < lines.length && lines[n][3] !== undefined) n++;
    const whole = n - i > 1 ? await joined(lines.slice(i, n)).catch(() => null) : null;
    if (mine !== turn) { if (whole) URL.revokeObjectURL(whole); return false; }
    if (whole) i = n - 1;
    await new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(guard);
        voice.onended = voice.onerror = null;
        finishLine = null;
        resolve();
      };
      // A stalled network must not leave a child waiting.
      const guard = setTimeout(done, whole ? 90000 : 20000);
      finishLine = done;
      voice.onended = voice.onerror = done;
      const path = pathOf([lang, text]);
      // Loading a new source puts the speed back to the default one.
      voice.defaultPlaybackRate = speed;
      voice.src = whole ?? ready.get(path) ?? path;
      voice.playbackRate = speed;
      voice.play().catch(done);
    });
    if (whole) URL.revokeObjectURL(whole);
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
