import type { ReactNode } from 'react';
import type { PupId } from '../lib/store';

export type Mood = 'idle' | 'happy' | 'oops' | 'run';
type Ramp = [light: string, mid: string, dark: string];
export type Look = Record<'fur' | 'mark' | 'pale' | 'suit' | 'panel' | 'trim' | 'iris', Ramp>;

export const INK = '#2a1a26';

export const LOOKS: Record<PupId, Look> = {
  bim: { fur: ['#f6c078', '#d18a3f', '#8e5320'], mark: ['#8a5a3a', '#5a3620', '#351d10'], pale: ['#fff6e2', '#fbdfb2', '#d29d62'], suit: ['#64adff', '#1d63e8', '#0a2d92'], panel: ['#46589e', '#202c66', '#0d1438'], trim: ['#ffffff', '#e8effb', '#9fb2d8'], iris: ['#ffcf6b', '#c0700f', '#5a2b04'] },
  mo: { fur: ['#fffdf8', '#fdebd8', '#dfb18d'], mark: ['#ffd49a', '#f0a05a', '#b9642c'], pale: ['#ffffff', '#fff7ee', '#e8c8b0'], suit: ['#ff9ad6', '#f03d9f', '#a0156c'], panel: ['#ffffff', '#f4ecfb', '#b9a6d6'], trim: ['#9df7ee', '#23c9c4', '#0b7a86'], iris: ['#d3adff', '#8344e6', '#3a1382'] },
  tia: { fur: ['#ffffff', '#f5f1f3', '#b5adc2'], mark: ['#66525a', '#3b2b33', '#1c1218'], pale: ['#ffffff', '#fdf8f8', '#cfc5d2'], suit: ['#ff8064', '#e52525', '#8c0b1c'], panel: ['#656b85', '#33384e', '#171a2a'], trim: ['#fdffa8', '#ffe52e', '#d79a00'], iris: ['#8fe0ff', '#1e86de', '#0b3278'] },
  dau: { fur: ['#fbbd78', '#dd873c', '#95501d'], mark: ['#8a5540', '#5f3524', '#371a10'], pale: ['#fffdf5', '#fdebcf', '#d3a87a'], suit: ['#fff08a', '#ffc61a', '#d07c00'], panel: ['#6a7390', '#3a4158', '#1b1f30'], trim: ['#ffb566', '#ff7a14', '#b64000'], iris: ['#c9e86f', '#739a1f', '#324a06'] },
  bo: { fur: ['#d3dae4', '#98a3b4', '#566074'], mark: ['#7c8799', '#535d70', '#2e3546'], pale: ['#ffffff', '#f6f8fb', '#b6c0d0'], suit: ['#98ee72', '#33ad46', '#0d6030'], panel: ['#c98f5c', '#875430', '#4a2912'], trim: ['#fffbdc', '#ffe9a6', '#d2a544'], iris: ['#ffb873', '#b9561a', '#561d05'] },
  cam: { fur: ['#ffe9b4', '#f5c163', '#bd7a24'], mark: ['#f5bd62', '#d2872b', '#8b4c10'], pale: ['#fffdf0', '#fff0cc', '#dfb67a'], suit: ['#ffac62', '#ff6812', '#b43700'], panel: ['#37b7cf', '#0f6f93', '#063b5c'], trim: ['#f2fdff', '#c3f1fc', '#58b4d2'], iris: ['#7eeec0', '#1c9a72', '#07503f'] },
};

export type Paint = (name: string) => string;

export function Defs({ id, look }: { id: string; look: Look }) {
  const u = (n: string) => `${id}${n}`;
  return (
    <defs>
      {(Object.keys(look) as (keyof Look)[]).map((k) => {
        const [a, b, c] = look[k];
        if (k === 'iris') return <radialGradient key={k} id={u(k)} cx=".5" cy=".78" r=".75"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>;
        return [
          <radialGradient key={k} id={u(k)} cx=".36" cy=".2" r=".95"><stop offset="0" stopColor={a} /><stop offset=".5" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>,
          <linearGradient key={`${k}L`} id={u(`${k}L`)}><stop offset="0" stopColor={b} /><stop offset=".32" stopColor={a} /><stop offset=".62" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>,
        ];
      })}
      <linearGradient id={u('gloss')} x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <linearGradient id={u('shade')} x2="0" y2="1"><stop offset="0" stopColor="#1b0b2c" stopOpacity=".55" /><stop offset="1" stopColor="#1b0b2c" stopOpacity="0" /></linearGradient>
      <linearGradient id={u('under')} x2="0" y2="1"><stop offset="0" stopColor="#1b0b2c" stopOpacity="0" /><stop offset="1" stopColor="#1b0b2c" stopOpacity=".42" /></linearGradient>
      <radialGradient id={u('gold')} cx=".35" cy=".25" r=".9"><stop offset="0" stopColor="#fffbd0" /><stop offset=".45" stopColor="#ffd12e" /><stop offset="1" stopColor="#c97a00" /></radialGradient>
      <linearGradient id={u('steel')}><stop offset="0" stopColor="#8794ae" /><stop offset=".3" stopColor="#ffffff" /><stop offset=".65" stopColor="#b7c2d6" /><stop offset="1" stopColor="#5e6a85" /></linearGradient>
      <linearGradient id={u('glass')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dffcff" /><stop offset=".45" stopColor="#5fd3f2" /><stop offset="1" stopColor="#1571b8" /></linearGradient>
      <radialGradient id={u('nose')} cx=".4" cy=".15" r=".9"><stop offset="0" stopColor="#7c6673" /><stop offset=".4" stopColor="#33222d" /><stop offset="1" stopColor="#140a12" /></radialGradient>
      <radialGradient id={u('blush')}><stop offset="0" stopColor="#ff6f7f" stopOpacity=".5" /><stop offset="1" stopColor="#ff6f7f" stopOpacity="0" /></radialGradient>
    </defs>
  );
}

/** Animated group turning around (x, y); nested translates avoid transform-origin quirks in old Safari. */
export function Joint({ x, y, cls, turn = 0, children }: { x: number; y: number; cls: string; turn?: number; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn})`}><g className={cls}><g transform={`translate(${-x} ${-y})`}>{children}</g></g></g>;
}

export function starPath(cx: number, cy: number, r: number) {
  return `M${Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? r * 0.52 : r;
    return `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`;
  }).join('L')}z`;
}

export function Star({ x, y, r, p }: { x: number; y: number; r: number; p: Paint }) {
  return <><path d={starPath(x, y + r * 0.1, r * 1.12)} fill="#8a4b00" stroke="#8a4b00" strokeWidth={r * 0.3} strokeLinejoin="round" /><path d={starPath(x, y, r)} fill={p('gold')} stroke="#ffe98a" strokeWidth={r * 0.18} strokeLinejoin="round" /></>;
}

export function Paw({ x, y, s = 1, fill, up = false }: { x: number; y: number; s?: number; fill: string; up?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {up ? (
        <><path d="M-15 8C-20-2-17-13-9-14-5-19 5-19 9-14 17-13 20-2 15 8 10 16-10 16-15 8z" fill={fill} />
          <path d="M-7 5C-8-2 8-2 7 5 6 11-6 11-7 5z" fill="#ff93a4" /><circle cx="-10" cy="-4" r="3.200" fill="#ff93a4" /><circle cx="-3.500" cy="-9" r="3.300" fill="#ff93a4" /><circle cx="4" cy="-9" r="3.300" fill="#ff93a4" /><circle cx="10.500" cy="-4" r="3.200" fill="#ff93a4" /></>
      ) : (
        <><path d="M-18 5C-20-7-10-13 1-13 13-13 21-6 20 5 19 11 13 12 1 12-11 12-17 11-18 5z" fill={fill} />
          <path d="M-5 11C-7 6-6 2-4 0M7 11C9 6 8 2 6 0" stroke={INK} strokeOpacity=".5" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M-14-3C-10-10-2-11 4-10" stroke="#fff" strokeOpacity=".55" strokeWidth="2.500" fill="none" strokeLinecap="round" /></>
      )}
    </g>
  );
}
