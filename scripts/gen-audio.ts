/** Creates one mp3 per spoken line. Safe to re-run: existing files are kept, unused ones removed. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pieces } from '../src/content/grammar';
import { allSpeech } from '../src/content/speech';
import { audioName } from '../src/lib/audio-name';
import { mathSpeech } from '../src/math/check';
import { thcsSpeech } from './thcs-speech';

const dir = fileURLToPath(new URL('../public/audio/', import.meta.url));
mkdirSync(dir, { recursive: true });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The endpoint takes about 200 characters, so long Vietnamese text goes sentence by sentence. */
function chunks(text: string): string[] {
  const out: string[] = [];
  for (const part of text.match(/[^.!?]+[.!?]*\s*/g) ?? [text]) {
    const last = out[out.length - 1];
    if (last !== undefined && (last + part).length <= 180) out[out.length - 1] = last + part;
    else out.push(part);
  }
  return out.map((s) => s.trim()).filter(Boolean);
}

/** Spellings that make the British voice say the word right; screen text and file names keep the real one. */
const sayable = (text: string) => text.replace(/^Is\b(?! (th|a ))/, 'is').replace(/^I read\b(?! a )/, 'I reed').replace(/tortoise/g, 'tortuss').replace(/ebra/g, 'ebbra')
  .replace(/^-(\w+)$/, (_, end: string) => [...end.toUpperCase()].join(' '));

async function tts(text: string, lang: string): Promise<Buffer> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(text)}`;
  for (let i = 0; i < 8; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }).catch(() => null);
    if (res?.ok && res.headers.get('content-type')?.includes('audio')) return Buffer.from(await res.arrayBuffer());
    await sleep(2000 * (i + 1));
  }
  throw new Error(`no audio for: ${text}`);
}

const speech = allSpeech();
const maths = mathSpeech();
const inPieces = new Set(maths);
/** Lines of a set of their own are cut to a short rest. */
const trim = (mp3: Buffer, tail: number) => execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-af', `silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=${tail},areverse`, '-ac', '1', '-ar', '24000', '-b:a', '40k', '-f', 'mp3', 'pipe:1'], { input: mp3, maxBuffer: 1 << 26 });
const RATE = 24000;
const pcm = (mp3: Buffer) => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', String(RATE), '-f', 'f32le', 'pipe:1'], { input: mp3, maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength - (b.byteLength % 4))); };
const encode = (x: Float32Array, rate: string, tempo = 1) => execFileSync('ffmpeg', ['-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', String(RATE), '-i', 'pipe:0', ...(tempo === 1 ? [] : ['-af', `atempo=${tempo.toFixed(3)}`]), '-ac', '1', '-ar', String(RATE), '-b:a', rate, '-f', 'mp3', 'pipe:1'], { input: Buffer.from(x.buffer, x.byteOffset, x.byteLength), maxBuffer: 1 << 28 });
/** Stretches of sound, in samples; holes shorter than `hole` seconds belong to the word. */
function voiced(x: Float32Array, hole: number): [number, number][] {
  const n = 240; const out: [number, number][] = [];
  for (let i = 0; i + n <= x.length; i += n) {
    let e = 0; for (let k = i; k < i + n; k++) e += x[k] * x[k];
    if (Math.sqrt(e / n) < 0.008) continue;
    const last = out[out.length - 1];
    if (last && i - last[1] < hole * RATE) last[1] = i + n; else out.push([i, i + n]);
  }
  return out;
}
/** Every maths clip gets the same pace and loudness, so that joined ones sound like one sentence. */
function even(x: Float32Array, text: string): Buffer {
  const parts = voiced(x, 0.09); if (!parts.length) throw new Error(`silent: ${text}`);
  const len = parts.reduce((n, [a, b]) => n + b - a, 0) / RATE;
  let e = 0; for (const [a, b] of parts) for (let k = a; k < b; k++) e += x[k] * x[k];
  const cut = x.slice(Math.max(0, parts[0][0] - 360), parts[parts.length - 1][1] + 600);
  const peak = cut.reduce((m, v) => Math.max(m, Math.abs(v)), 0); const gain = Math.min(0.13 / Math.sqrt(e / (len * RATE)), 0.95 / peak);
  const beats = text.split(/[\s-]+/).filter((w) => /\p{L}/u.test(w)).length;
  return encode(cut.map((v) => v * gain), '40k', Math.min(1.35, Math.max(1, len / beats / (beats === 1 ? 0.3 : beats === 2 ? 0.27 : 0.26))));
}
/** A short clip said alone drags like the end of a sentence; the second of three has the pace of speech. */
async function inside(text: string): Promise<Float32Array> {
  if (text.split(' ').length < 4 && !/[.?!]$/.test(text)) {
    const x = pcm(await tts(`${text}, ${text}, ${text}.`, 'vi')); const parts = voiced(x, 0.17);
    if (parts.length === 3) return x.slice(Math.max(0, parts[1][0] - 360), parts[1][1] + 600);
  }
  const list: Float32Array[] = []; for (const c of chunks(text)) list.push(pcm(await tts(c, 'vi')));
  return glue(list, 0.3);
}
/** Parts one after another with a fixed rest in between. */
function glue(list: Float32Array[], rest: number): Float32Array {
  if (list.length === 1) return list[0];
  const cuts = list.map((x) => { const v = voiced(x, 9); return v.length ? x.slice(Math.max(0, v[0][0] - 360), v[v.length - 1][1] + 600) : x; }); const gap = Math.round(rest * RATE);
  const out = new Float32Array(cuts.reduce((n, x) => n + x.length + gap, 0)); let at = 0;
  for (const x of cuts) { out.set(x, at); at += x.length + gap; }
  return out.slice(0, at - gap);
}

const young = new Set(speech.en); const older = new Set((await thcsSpeech()).filter((t) => !young.has(t)));
const jobs = [...[...new Set([...speech.en, ...older])].map((t) => ['en', t] as const), ...[...new Set([...speech.vi, ...maths])].map((t) => ['vi', t] as const)];
const wanted = new Set(jobs.map(([l, t]) => audioName(l, t)));
let made = 0;
const queue = jobs.values();
async function worker() {
 for (const [lang, text] of queue) {
  const file = dir + audioName(lang, text);
  const math = lang === 'vi' && inPieces.has(text); const mixed = lang === 'vi' && !math && (pieces(text).length > 1 || chunks(text).length > 1);
  if (existsSync(file) && !(process.env.REDO && (math || mixed) && statSync(file).mtimeMs < Number(process.env.REDO))) continue;
  if (math) { writeFileSync(file, even(await inside(text), text)); made++; await sleep(150); continue; }
  const parts: Buffer[] = [];
  for (const p of lang === 'en' ? [{ text, en: true }] : pieces(text)) {
    if (!/[\p{L}\p{N}]/u.test(p.text)) continue;
    for (const c of chunks(p.text)) if (/[\p{L}\p{N}]/u.test(c)) parts.push(await tts(p.en ? sayable(c) : c, p.en ? 'en-GB' : 'vi'));
  }
  const all = Buffer.concat(parts);
  writeFileSync(file, mixed ? encode(glue(parts.map(pcm), 0.06), '48k') : lang === 'en' && older.has(text) ? trim(all, 0.32) : all);
  made++;
  await sleep(150);
}
}
await Promise.all(Array.from({ length: 4 }, worker));
for (const f of readdirSync(dir)) if (!wanted.has(f)) rmSync(dir + f);
console.log(`${wanted.size} lines, ${made} new`);
