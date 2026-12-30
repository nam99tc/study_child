import { memo, useId } from 'react';
import type { PupId } from '../lib/store';
import { Running, Standing, WaveArm } from './PupBody';
import { Head } from './PupHead';
import { Defs, LOOKS, type Mood } from './PupKit';
import './pup.css';

export type { Mood };

export const PUPS: Record<PupId, { name: string; job: string }> = {
  bim: { name: 'Bim', job: 'Cảnh sát' },
  mo: { name: 'Mơ', job: 'Phi công' },
  tia: { name: 'Tia', job: 'Lính cứu hỏa' },
  dau: { name: 'Đậu', job: 'Thợ xây' },
  bo: { name: 'Bơ', job: 'Kiểm lâm' },
  cam: { name: 'Cam', job: 'Cứu hộ biển' },
};

/** Per-breed build: body stretch around the feet, then head position and size. */
const BUILD: Record<PupId, { body: [number, number]; head: [x: number, y: number, s: number] }> = {
  bim: { body: [1, 1.040], head: [113, 68, 0.94] },
  mo: { body: [0.88, 0.92], head: [111, 82, 0.95] },
  tia: { body: [0.94, 1], head: [111, 74, 0.94] },
  dau: { body: [1.120, 0.89], head: [111, 86, 0.97] },
  bo: { body: [0.98, 0.95], head: [111, 77, 0.94] },
  cam: { body: [1.020, 0.98], head: [111, 74, 0.95] },
};

export const Pup = memo(function Pup({ pup, mood = 'idle', className = '' }: { pup: PupId; mood?: Mood; className?: string }) {
  const id = `p${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const p = (name: string) => `url(#${id}${name})`;
  const { body: [sx, sy], head: [hx, hy, hs] } = BUILD[pup];
  const run = mood === 'run';
  return (
    <svg className={`pup pup-${mood} ${className}`} viewBox="0 -14 200 246" aria-hidden="true">
      <Defs id={id} look={LOOKS[pup]} />
      <ellipse className="pp-shadow" cx="100" cy="225" rx={run ? 66 : 74} ry="6.500" fill="#1b0b2c" opacity=".2" />
      <g className="pp-all">
        <g transform={`translate(${100 - 100 * sx} ${226 - 226 * sy}) scale(${sx} ${sy})`}>
          {run ? <g transform="translate(2 8)"><Running pup={pup} p={p} id={id} /></g> : <Standing pup={pup} mood={mood} p={p} id={id} />}
        </g>
        <g transform={run ? `translate(${hx + 19} ${hy + 20}) rotate(4) scale(${hs * 0.88})` : `translate(${hx} ${hy}) scale(${hs})`}>
          <g transform="translate(0 40)"><g className="pp-head"><g transform="translate(0 -40)"><Head pup={pup} mood={mood} p={p} id={id} /></g></g></g>
        </g>
        {mood === 'happy' && <g transform={`translate(${105 - 100 * sx} ${217 - 226 * sy}) scale(${sx} ${sy})`}><WaveArm pup={pup} p={p} /></g>}
      </g>
    </svg>
  );
});
