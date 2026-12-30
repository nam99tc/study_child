import { memo } from 'react';
import type { Art, ScenePos } from '../content/types';
import { At } from './Icon';
import { Sign } from './Sign';

export { Icon } from './Icon';

const CHICKS: [number, number][][] = [
  [[28, 28]],
  [[6, 28], [50, 28]],
  [[28, 6], [6, 50], [50, 50]],
  [[6, 6], [50, 6], [6, 50], [50, 50]],
  [[2, 4], [54, 4], [28, 29], [2, 54], [54, 54]],
  [[8, 0], [50, 0], [8, 33], [50, 33], [8, 66], [50, 66]],
  // Seven to ten sit in rows of a five-frame, the way children learn to see them.
  ...[7, 8, 9, 10].map((n) => Array.from({ length: n }, (_, i): [number, number] => (i < 5 ? [i * 20 - 2, 22] : [(i - 5) * 20 - 2, 54]))),
];
const chickSize = (n: number) => (n > 6 ? 23 : n === 6 ? 34 : 44);

const Box = ({ x, y = 44, w = 46 }: { x: number; y?: number; w?: number }) => (
  <g><rect x={x} y={y} width={w} height="42" rx="3" fill="#d99a57" /><rect x={x} y={y} width={w} height="9" rx="3" fill="#b97a3b" /><rect x={x + w / 2 - 5} y={y} width="10" height="18" fill="#f3cf95" /></g>
);

function Scene({ pos }: { pos: ScenePos }) {
  const cat = (x: number, y: number, size = 38) => <At name="cat" x={x} y={y} size={size} />;
  return (
    <g>
      <rect x="0" y="82" width="100" height="10" rx="5" fill="#a5d977" />
      {pos === 'in' && <><path d="M24 48l-14-13h16zM76 48l14-13H74z" fill="#e8b57a" /><rect x="24" y="44" width="52" height="10" fill="#8d5a27" /><At name="cat-face" x={31} y={20} size={38} /><rect x="24" y="50" width="52" height="36" rx="3" fill="#d99a57" /><rect x="45" y="50" width="10" height="14" fill="#f3cf95" /></>}
      {pos === 'on' && <><Box x={27} />{cat(29, 6, 42)}</>}
      {pos === 'under' && <>{cat(32, 50, 36)}<rect x="6" y="32" width="88" height="11" rx="4" fill="#b97a3b" /><rect x="12" y="42" width="8" height="44" fill="#96602b" /><rect x="80" y="42" width="8" height="44" fill="#96602b" /></>}
      {pos === 'next to' && <><Box x={6} />{cat(54, 44, 42)}</>}
      {pos === 'behind' && <>{cat(44, 38, 48)}<Box x={8} y={34} w={54} /><rect x="8" y="70" width="54" height="16" fill="#d99a57" /></>}
      {pos === 'between' && <><Box x={0} w={32} /><Box x={68} w={32} />{cat(32, 50, 36)}</>}
    </g>
  );
}

export const WordArt = memo(function WordArt({ art, className = '' }: { art: Art; className?: string }) {
  return (
    <svg className={`art ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      {art.k === 'icon' && (art.badge
        ? <><At name={art.name} x={2} y={2} size={74} /><At name={art.badge} x={54} y={54} size={44} /></>
        : <At name={art.name} x={6} y={6} size={88} />)}
      {art.k === 'splat' && <><path d="M50 8c14 0 15 10 25 12s20 8 17 22-7 12-3 24-9 22-22 19-13 9-25 6-9-14-20-18S6 53 13 42 14 22 27 20 36 8 50 8z" fill={art.color} /><circle cx="86" cy="86" r="7" fill={art.color} /><circle cx="12" cy="82" r="5" fill={art.color} /><path d="M28 36q6-11 19-13" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".65" /></>}
      {art.k === 'count' && CHICKS[art.n - 1].map(([x, y], i) => <At key={i} name="front-facing-baby-chick" x={x} y={y} size={chickSize(art.n)} />)}
      {art.k === 'scene' && <Scene pos={art.pos} />}
      {art.k === 'doll' && (
        <g>
          <path d="M27 40Q16 6 50 6t23 34l5 22H22z" fill="#a3512b" />
          <path d="M34 66h32l14 26H20z" fill="#ff6fa5" /><path d="M20 92l4-8h52l4 8z" fill="#ffd02e" />
          <path d="M34 68L20 78M66 68l14 10" stroke="#ffd9b8" strokeWidth="8" strokeLinecap="round" />
          <circle cx="50" cy="40" r="22" fill="#ffe0c2" /><path d="M28 36q8-20 22-20t22 20q-22-2-26-10-6 9-18 10z" fill="#a3512b" />
          <circle cx="42" cy="42" r="3" fill="#3a2a3f" /><circle cx="58" cy="42" r="3" fill="#3a2a3f" /><path d="M44 50q6 6 12 0" stroke="#d6455d" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="36" cy="48" r="4" fill="#ff9fb0" opacity=".7" /><circle cx="64" cy="48" r="4" fill="#ff9fb0" opacity=".7" />
          <path d="M50 14l-13-7v14zM50 14l13-7v14z" fill="#7a5cf0" />
        </g>
      )}
      <Sign art={art} />
      {art.k === 'jump' && (
        <g>
          <ellipse cx="50" cy="92" rx="24" ry="4" fill="#000" opacity=".16" />
          <path d="M22 88v-14M50 86V74M78 88v-14" stroke="#59b8f2" strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="20" r="13" fill="#ffd9b8" /><path d="M37 19q1-16 13-16t13 16q-13-8-26 0z" fill="#5b3420" />
          <path d="M40 34h20l3 20H37z" fill="#ff8a1f" /><path d="M41 38L22 22M59 38l19-16" stroke="#ffd9b8" strokeWidth="7" strokeLinecap="round" />
          <path d="M43 54l-15 6 4 9M57 54l15 6-4 9" stroke="#2f7df6" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="46" cy="21" r="1.800" fill="#3a2a3f" /><circle cx="54" cy="21" r="1.800" fill="#3a2a3f" /><path d="M46 26q4 4 8 0" stroke="#d6455d" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
});
