/** Creates one mp3 per spoken line. Safe to re-run: existing files are kept, unused ones removed. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pieces } from '../src/content/grammar';
import { allSpeech } from '../src/content/speech';
import { audioName } from '../src/lib/audio-name';
import { mathSpeech } from '../src/math/check';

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
const english = new Set(speech.vi);
const maths = mathSpeech().filter((t) => !english.has(t));
const inPieces = new Set(maths);
/** Maths lines are played one after another, so the silence around each is cut to a short breath. */
const trim = (mp3: Buffer) => execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.09,areverse', '-ac', '1', '-ar', '24000', '-b:a', '40k', '-f', 'mp3', 'pipe:1'], { input: mp3, maxBuffer: 1 << 26 });
const jobs = [...speech.en.map((t) => ['en', t] as const), ...[...speech.vi, ...maths].map((t) => ['vi', t] as const)];
const wanted = new Set(jobs.map(([l, t]) => audioName(l, t)));
let made = 0;
const queue = jobs.values();
async function worker() {
 for (const [lang, text] of queue) {
  const file = dir + audioName(lang, text);
  if (existsSync(file)) continue;
  const parts: Buffer[] = [];
  for (const p of lang === 'en' ? [{ text, en: true }] : pieces(text)) {
    if (!/[\p{L}\p{N}]/u.test(p.text)) continue;
    for (const c of chunks(p.text)) if (/[\p{L}\p{N}]/u.test(c)) parts.push(await tts(p.en ? sayable(c) : c, p.en ? 'en-GB' : 'vi'));
  }
  const all = Buffer.concat(parts);
  writeFileSync(file, lang === 'vi' && inPieces.has(text) ? trim(all) : all);
  made++;
  await sleep(150);
}
}
await Promise.all(Array.from({ length: 4 }, worker));
for (const f of readdirSync(dir)) if (!wanted.has(f)) rmSync(dir + f);
console.log(`${wanted.size} lines, ${made} new`);
