import type { ReactNode } from 'react';
import type { Art } from '../content/types';
import { At } from './Icon';

const INK = '#3b2a6b';
const Page = ({ children }: { children: ReactNode }) => (
  <g><rect x="12" y="14" width="76" height="76" rx="12" fill="#fff" stroke="#d8d0ee" strokeWidth="3" /><path d="M12 36V26a12 12 0 0 1 12-12h52a12 12 0 0 1 12 12v10z" fill="#ff5d6c" />
    <path d="M32 8v14M68 8v14" stroke="#8d86a8" strokeWidth="6" strokeLinecap="round" />{children}</g>
);
const Text = ({ x = 50, y, size, fill = INK, children }: { x?: number; y: number; size: number; fill?: string; children: ReactNode }) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight="800" textAnchor="middle" fontFamily="'Baloo 2', sans-serif">{children}</text>
);
const Child = ({ x, hair, shirt, long }: { x: number; hair: string; shirt: string; long?: boolean }) => (
  <g transform={`translate(${x} 0)`}>
    {long && <path d="M-17 34Q-20 8 0 8t17 26l3 18h-40z" fill={hair} />}
    <path d={long ? 'M-11 56h22l8 26h-38z' : 'M-12 56h24v24h-24z'} fill={shirt} />
    <path d="M-6 80v12M6 80v12" stroke="#ffd9b8" strokeWidth="6" strokeLinecap="round" />
    <circle cy="36" r="17" fill="#ffe0c2" /><path d={long ? 'M-17 34q4-18 17-18t17 18q-18-2-21-9-4 8-13 9z' : 'M-17 33q0-20 17-20t17 20q-8-9-17-9t-17 9z'} fill={hair} />
    <circle cx="-6" cy="38" r="2.500" fill="#3a2a3f" /><circle cx="6" cy="38" r="2.500" fill="#3a2a3f" /><path d="M-5 44q5 5 10 0" stroke="#d6455d" strokeWidth="2.500" fill="none" strokeLinecap="round" />
  </g>
);

const Flag = ({ children }: { children: ReactNode }) => (
  <g><rect x="3" y="19" width="94" height="64" rx="6" fill="#cfc6e6" /><svg x="5" y="21" width="90" height="60" viewBox="0 0 90 60">{children}</svg></g>
);
const Star = ({ x, y, r, fill = '#ffd93b', n = 5 }: { x: number; y: number; r: number; fill?: string; n?: number }) => (
  <polygon fill={fill} points={Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n; const q = i % 2 ? r * (n > 5 ? 0.6 : 0.4) : r; return `${(x + q * Math.sin(a)).toFixed(1)},${(y - q * Math.cos(a)).toFixed(1)}`; }).join(' ')} />
);
const Union = () => (
  <g><rect width="90" height="60" fill="#1f3f94" /><path d="M0 0L90 60M90 0L0 60" stroke="#fff" strokeWidth="12" /><path d="M0 0L90 60M90 0L0 60" stroke="#d8203a" strokeWidth="4" /><path d="M45 0V60M0 30H90" stroke="#fff" strokeWidth="20" /><path d="M45 0V60M0 30H90" stroke="#d8203a" strokeWidth="12" /></g>
);
const Stripes = ({ n }: { n: number }) => <>{Array.from({ length: n }, (_, i) => <rect key={i} y={(i * 60) / n} width="90" height={60 / n + 0.3} fill={i % 2 ? '#fff' : '#d8203a'} />)}</>;
/** A classroom wall with a board, and a desk in front. */
const Room = () => (
  <g><rect x="3" y="8" width="94" height="84" rx="8" fill="#fff1cf" /><path d="M3 74h94v10a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8z" fill="#d9a066" /></g>
);
const Desk = ({ x }: { x: number }) => <g><rect x={x} y="64" width="24" height="6" rx="2" fill="#b97a3b" /><path d={`M${x + 4} 70v16M${x + 20} 70v16`} stroke="#8d5a27" strokeWidth="4" /></g>;

const Wall = () => <g><rect x="3" y="6" width="94" height="88" rx="8" fill="#fff1cf" /><path d="M3 84h94v2a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8z" fill="#d9a066" /><rect x="58" y="22" width="32" height="64" rx="3" fill="#96602b" /><rect x="63" y="28" width="22" height="24" rx="2" fill="#b97a3b" /><circle cx="64" cy="58" r="2.500" fill="#ffc93c" /></g>;
/** A man of the given height, in units of the picture, standing at the door. */
const Man = ({ h }: { h: number }) => (
  <g transform="translate(32 88)"><path d={`M-5 0V${-h * 0.42}M5 0V${-h * 0.42}`} stroke="#2b3f80" strokeWidth="8" strokeLinecap="round" /><rect x="-12" y={-h * 0.76} width="24" height={h * 0.38} rx="7" fill="#1fae5b" />
    <circle cy={-h + 11} r="11" fill="#ffe0c2" /><path transform={`translate(0 ${-h + 11})`} d="M-11-1q0-13 11-13t11 13q-6-6-11-6t-11 6z" fill="#5b3420" /><circle cx="-4" cy={-h + 12} r="1.700" fill="#3a2a3f" /><circle cx="4" cy={-h + 12} r="1.700" fill="#3a2a3f" /><path d={`M-4 ${-h + 16}q4 4 8 0`} stroke="#d6455d" strokeWidth="2" fill="none" strokeLinecap="round" /></g>
);
const Face = () => <g><circle cx="50" cy="46" r="26" fill="#ffe0c2" /><circle cx="40" cy="49" r="3.500" fill="#3a2a3f" /><circle cx="60" cy="49" r="3.500" fill="#3a2a3f" /><path d="M42 58q8 8 16 0" stroke="#d6455d" strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="33" cy="56" r="4" fill="#ff9fb0" opacity=".7" /><circle cx="67" cy="56" r="4" fill="#ff9fb0" opacity=".7" /></g>;
const Shop = ({ x, wall, roof }: { x: number; wall: string; roof: string }) => <g><rect x={x} y="24" width="28" height="42" fill={wall} /><path d={`M${x - 1} 38h30l2 9H${x - 3}z`} fill={roof} /><rect x={x + 4} y="50" width="9" height="16" fill="#6b4320" /><rect x={x + 16} y="51" width="9" height="9" fill="#bfe8ff" /><rect x={x + 9} y="28" width="10" height="7" fill="#bfe8ff" /></g>;

/** Pictures the icon set does not have, by name. */
export const DRAWN: Record<string, ReactNode> = {
  'calendar-today': <Page><At name="sun" x={27} y={38} size={46} /></Page>,
  'two-friends': <g><path d="M32 62L50 72L68 62" stroke="#ffd9b8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" /><Child x={26} hair="#5b3420" shirt="#2f7df6" /><Child x={74} hair="#a3512b" shirt="#ff6fa5" long /></g>,
  'orange-diamond': <path d="M50 4L80 50 50 96 20 50z" fill="#ff8a1f" />,
  'pink-rubber': <g transform="rotate(-16 50 50)"><rect x="8" y="32" width="84" height="38" rx="9" fill="#ff8fb8" /><rect x="42" y="30" width="52" height="42" rx="5" fill="#2f7df6" /><path d="M56 30v42M66 30v42" stroke="#fff" strokeWidth="4" /></g>,
  'pencil-case': <g><path d="M66 44L86 12l10 6-20 32z" fill="#ffc93c" /><path d="M86 12l9-8 1 14z" fill="#ffe0b8" /><path d="M92 7l3-3 .5 5z" fill="#3a2a3f" /><rect x="4" y="38" width="88" height="46" rx="16" fill="#7a5cf0" /><path d="M14 50h66" stroke="#fff" strokeWidth="5" strokeDasharray="5 3" /><rect x="78" y="45" width="12" height="10" rx="3" fill="#ffc93c" /></g>,
  goldfish: <g><path d="M26 14h48q22 16 22 40 0 34-46 36Q4 88 4 54 4 30 26 14z" fill="#e3f5ff" stroke="#9cc9e8" strokeWidth="4" /><path d="M8 42h84q8 44-42 45Q0 86 8 42z" fill="#8fd3ff" /><path d="M32 62q14-16 34 0-20 16-34 0z" fill="#ff8a1f" /><path d="M62 62l18-12v24z" fill="#ff6a00" /><path d="M46 54q4-9 12-6l-2 7z" fill="#ff6a00" /><circle cx="41" cy="60" r="2.500" fill="#3a2a3f" /></g>,
  kitten: <g><path d="M74 84q18-2 14-20" stroke="#a9a5b8" strokeWidth="8" strokeLinecap="round" fill="none" /><ellipse cx="50" cy="76" rx="22" ry="18" fill="#b9b5c8" /><ellipse cx="50" cy="80" rx="12" ry="12" fill="#eceaf3" /><path d="M20 34L22 6l22 12zM80 34L78 6 56 18z" fill="#b9b5c8" /><path d="M25 24l1-11 10 6zM75 24l-1-11-10 6z" fill="#ffb3c7" /><circle cx="50" cy="38" r="30" fill="#b9b5c8" /><circle cx="38" cy="38" r="6.500" fill="#3a2a3f" /><circle cx="62" cy="38" r="6.500" fill="#3a2a3f" /><circle cx="40" cy="36" r="2.200" fill="#fff" /><circle cx="64" cy="36" r="2.200" fill="#fff" /><path d="M47 47h6l-3 4z" fill="#ff7f9f" /><path d="M42 54q4 3 8-2 4 5 8 2" stroke="#3a2a3f" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M22 46l-14-3M22 51l-14 2M78 46l14-3M78 51l14 2" stroke="#8d86a8" strokeWidth="2" strokeLinecap="round" /><ellipse cx="42" cy="92" rx="8" ry="5" fill="#eceaf3" /><ellipse cx="58" cy="92" rx="8" ry="5" fill="#eceaf3" /></g>,
  'grass-patch': <g><ellipse cx="50" cy="80" rx="46" ry="11" fill="#4f9e3a" />{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${7 + i * 6} 82q${i % 2 ? 7 : -5} -${20 + (i % 3) * 6} ${i % 2 ? 1 : 3} -${34 + (i % 4) * 6}q5 20 4 ${34 + (i % 4) * 6}z`} fill={i % 2 ? '#6cc04a' : '#8ed96a'} />)}</g>,
  swing: <g><rect x="2" y="86" width="96" height="8" rx="4" fill="#8ed06a" /><path d="M20 10L6 90M20 10l12 80M80 10L68 90M80 10l14 80" stroke="#e8453c" strokeWidth="6" strokeLinecap="round" /><path d="M16 11h68" stroke="#e8453c" strokeWidth="7" strokeLinecap="round" /><path d="M40 12v52M60 12v52" stroke="#8d86a8" strokeWidth="3" /><rect x="35" y="62" width="30" height="8" rx="3" fill="#ffc93c" /></g>,
  pond: <g><ellipse cx="50" cy="58" rx="47" ry="30" fill="#6cc04a" /><ellipse cx="50" cy="58" rx="39" ry="23" fill="#4db5f0" /><path d="M22 52h18M52 70h22" stroke="#c6ebff" strokeWidth="4" strokeLinecap="round" /><path d="M64 50l13-5a13 7 0 1 1-6-3z" fill="#2f8f4b" /></g>,
  'bowl-of-soup': <g><path d="M34 6q-6 7 0 13t0 12M50 4q-6 7 0 13t0 12M66 6q-6 7 0 13t0 12" stroke="#c9c4d6" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M6 46h88q0 36-30 42H36Q6 82 6 46z" fill="#2f7df6" /><ellipse cx="50" cy="46" rx="44" ry="14" fill="#5fa0ff" /><ellipse cx="50" cy="47" rx="37" ry="10" fill="#ff9d2e" /><circle cx="36" cy="46" r="4" fill="#e8453c" /><circle cx="58" cy="50" r="4" fill="#4f9e3a" /><circle cx="68" cy="44" r="3.500" fill="#ffe07a" /><circle cx="48" cy="43" r="3.500" fill="#4f9e3a" /></g>,
  countryside: <g><rect x="3" y="10" width="94" height="80" rx="10" fill="#bfe8ff" /><At name="sun" x={8} y={13} size={20} /><path d="M3 50q24-18 48-4t46-6v42a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8z" fill="#8ed06a" /><path d="M3 68q40-16 94 0v14a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8z" fill="#5fb04a" /><path d="M66 60q0-24 13-24t13 24z" fill="#f2c14e" /><path d="M72 58q0-12 4-17M80 58V40M87 58q0-10-3-16" stroke="#c98f1d" strokeWidth="2" fill="none" /><At name="cow" x={14} y={46} size={42} /></g>,
  street: <g><rect x="3" y="10" width="94" height="80" rx="10" fill="#bfe8ff" /><Shop x={6} wall="#ffd6a5" roof="#e8453c" /><Shop x={36} wall="#cdb4ff" roof="#2f7df6" /><Shop x={66} wall="#ffe58a" roof="#1fae5b" /><path d="M3 66h94v16a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8z" fill="#6d6a7c" /><path d="M3 66h94v5H3z" fill="#cfcbdc" /><path d="M10 81h80" stroke="#fff" strokeWidth="3" strokeDasharray="11 8" /></g>,
  underground: <g><rect x="3" y="6" width="94" height="88" rx="10" fill="#7d5a3c" /><path d="M3 24V16A10 10 0 0 1 13 6h74a10 10 0 0 1 10 10v8z" fill="#bfe8ff" /><path d="M3 22h94v7H3z" fill="#6cc04a" /><At name="house" x={10} y={6} size={17} /><At name="deciduous-tree" x={72} y={6} size={17} /><path d="M14 90V62a36 28 0 0 1 72 0v28z" fill="#2a2338" /><rect x="30" y="44" width="40" height="42" rx="10" fill="#e8453c" /><rect x="35" y="50" width="30" height="16" rx="4" fill="#bfe8ff" /><circle cx="38" cy="76" r="4" fill="#ffe58a" /><circle cx="62" cy="76" r="4" fill="#ffe58a" /><path d="M24 90h52" stroke="#cfcbdc" strokeWidth="4" /></g>,
  'tall-man': <g><Wall /><Man h={78} /></g>,
  'short-man': <g><Wall /><Man h={46} /></g>,
  'girl-long-hair': <g><path d="M18 90V42Q18 10 50 10t32 32v48z" fill="#5b3420" /><path d="M34 90q0-18 16-18t16 18z" fill="#ff6fa5" /><Face /><path d="M23 46Q22 16 50 16t27 30q-20-2-27-14-7 12-27 14z" fill="#5b3420" /></g>,
  'girl-short-hair': <g><path d="M26 90q0-18 24-18t24 18z" fill="#ff6fa5" /><circle cx="24" cy="49" r="5" fill="#ffd0a8" /><circle cx="76" cy="49" r="5" fill="#ffd0a8" /><Face /><path d="M24 42Q22 12 50 12t26 30q-10-4-14-12-18 10-38 12z" fill="#5b3420" /><circle cx="24" cy="57" r="2.500" fill="#ffc93c" /><circle cx="76" cy="57" r="2.500" fill="#ffc93c" /></g>,
  'blue-cube': <g><path d="M50 8L88 29 50 50 12 29z" fill="#8cc4ff" /><path d="M12 29L50 50V92L12 71z" fill="#2f7df6" /><path d="M88 29L50 50V92L88 71z" fill="#1c56b5" /></g>,
  classroom: <g><Room /><rect x="18" y="16" width="64" height="34" rx="4" fill="#2f8f6b" stroke="#b97a3b" strokeWidth="4" /><path d="M28 28h26M28 37h18" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><Desk x={8} /><Desk x={38} /><Desk x={68} /></g>,
  'come-in': <g><Room /><rect x="46" y="14" width="46" height="26" rx="3" fill="#2f8f6b" stroke="#b97a3b" strokeWidth="3" /><Desk x={66} /><path d="M6 14h26v78H6z" fill="#8fd3ff" stroke="#96602b" strokeWidth="5" /><Child x={24} hair="#5b3420" shirt="#ff8a1f" /><path d="M42 54h18M53 46l9 8-9 8" stroke="#1fae5b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>,
  'go-out': <g><rect x="3" y="8" width="94" height="84" rx="8" fill="#bfe8ff" /><path d="M3 76h94v8a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8z" fill="#8ed06a" /><At name="sun" x={70} y={10} size={24} /><At name="deciduous-tree" x={64} y={42} size={36} /><path d="M3 16h30v70H3z" fill="#e8b57a" /><path d="M8 24h20v62H8z" fill="#6b4320" /><Child x={46} hair="#5b3420" shirt="#ff8a1f" /><path d="M68 34h14M76 27l8 7-8 7" stroke="#e8453c" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>,
  'glass-of-water': <g><path d="M22 10h56l-8 80H30z" fill="#eaf7ff" stroke="#9cc9e8" strokeWidth="4" strokeLinejoin="round" /><path d="M26 34h48l-5 52H31z" fill="#5fb9f5" /><ellipse cx="50" cy="34" rx="24" ry="5" fill="#a5dcff" /><path d="M36 46l3 30" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" /></g>,
  'wooden-table': <g><path d="M18 30h64l14 18H4z" fill="#d99a57" /><rect x="4" y="48" width="92" height="8" fill="#b97a3b" /><path d="M11 56v34M89 56v34M27 56v22M73 56v22" stroke="#96602b" strokeWidth="7" strokeLinecap="round" /></g>,
  cupboard: <g><rect x="6" y="14" width="88" height="70" rx="5" fill="#b97a3b" /><rect x="11" y="20" width="37" height="58" rx="3" fill="#e0a866" /><rect x="52" y="20" width="37" height="58" rx="3" fill="#e0a866" /><rect x="17" y="27" width="25" height="44" rx="2" fill="none" stroke="#b97a3b" strokeWidth="3" /><rect x="58" y="27" width="25" height="44" rx="2" fill="none" stroke="#b97a3b" strokeWidth="3" /><circle cx="45" cy="50" r="3.500" fill="#5b3420" /><circle cx="55" cy="50" r="3.500" fill="#5b3420" /><path d="M16 84v8M84 84v8" stroke="#96602b" strokeWidth="8" /></g>,
  'book-vietnamese': <g><rect x="16" y="8" width="68" height="84" rx="8" fill="#c9302c" /><rect x="24" y="8" width="60" height="78" rx="6" fill="#ff5d5d" /><rect x="32" y="26" width="44" height="30" rx="5" fill="#fff" /><Text x={54} y={48} size={19}>ĂÂĐ</Text></g>,
  'flag-viet-nam': <Flag><rect width="90" height="60" fill="#da251d" /><Star x={45} y={32} r={19} fill="#ffff00" /></Flag>,
  'flag-britain': <Flag><Union /></Flag>,
  'flag-america': <Flag><Stripes n={13} /><rect width="40" height="32.500" fill="#2b3f80" />{Array.from({ length: 12 }, (_, i) => <Star key={i} x={6 + (i % 4) * 9.300} y={6 + Math.floor(i / 4) * 10} r={3.600} fill="#fff" />)}</Flag>,
  'flag-australia': <Flag><rect width="90" height="60" fill="#1f3f94" /><svg width="45" height="30" viewBox="0 0 90 60"><Union /></svg><Star x={22} y={46} r={8} n={7} fill="#fff" /><Star x={67} y={11} r={5} n={7} fill="#fff" /><Star x={56} y={27} r={5} n={7} fill="#fff" /><Star x={79} y={24} r={5} n={7} fill="#fff" /><Star x={67} y={50} r={5} n={7} fill="#fff" /><Star x={72} y={33} r={3} fill="#fff" /></Flag>,
  'flag-japan': <Flag><rect width="90" height="60" fill="#fff" /><circle cx="45" cy="30" r="18" fill="#bc002d" /></Flag>,
  'flag-malaysia': <Flag><Stripes n={14} /><rect width="45" height="34.300" fill="#1c2f7c" /><path d="M24 5a12.500 12.500 0 1 0 0 24 10.500 10.500 0 1 1 0-24z" fill="#ffd93b" /><Star x={31} y={17} r={9} n={14} /></Flag>,
  'flag-singapore': <Flag><rect width="90" height="60" fill="#fff" /><rect width="90" height="30" fill="#ef3340" /><path d="M20 4a11.500 11.500 0 1 0 0 22 12.500 12.500 0 0 1 0-22z" fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <Star key={i} x={29 + 6.500 * Math.sin((i * 2 * Math.PI) / 5)} y={15.500 - 6.500 * Math.cos((i * 2 * Math.PI) / 5)} r={3} fill="#fff" />)}</Flag>,
  'flag-thailand': <Flag><rect width="90" height="60" fill="#a51931" /><rect y="10" width="90" height="40" fill="#fff" /><rect y="20" width="90" height="20" fill="#2d2a4a" /></Flag>,
};

/** Letters, numbers, calendar pages, clocks and flat shapes. */
export function Sign({ art }: { art: Art }) {
  switch (art.k) {
    case 'letter': return <g><rect x="4" y="4" width="92" height="92" rx="20" fill="#fff6d6" stroke="#ffc93c" strokeWidth="4" /><Text x={49} y={56} size={50}>{art.ch.toUpperCase()}{art.ch.toLowerCase()}</Text><At name={art.icon} x={33} y={60} size={32} /></g>;
    case 'number': return <g><circle cx="50" cy="50" r="45" fill="#e3f1ff" stroke="#2f7df6" strokeWidth="5" /><Text y={art.n > 99 ? 63 : 68} size={art.n > 99 ? 40 : 54}>{art.n}</Text></g>;
    case 'calendar': return <Page><Text y={72} size={30}>{art.label}</Text></Page>;
    case 'clock': {
      const hand = (turn: number, r: number) => { const a = turn * 2 * Math.PI; return `M50 50L${50 + r * Math.sin(a)} ${50 - r * Math.cos(a)}`; };
      return (
        <g><circle cx="50" cy="50" r="44" fill="#fff" stroke="#7a5cf0" strokeWidth="7" />
          {Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) / 6) * Math.PI; return <text key={i} x={50 + 33 * Math.sin(a)} y={53.500 - 33 * Math.cos(a)} fontSize="11" fontWeight="800" textAnchor="middle" fill={INK} fontFamily="'Baloo 2', sans-serif">{i + 1}</text>; })}
          <path d={hand((art.h % 12) / 12 + art.m / 720, 17)} stroke="#ff5d6c" strokeWidth="6" strokeLinecap="round" /><path d={hand(art.m / 60, 26)} stroke="#2f7df6" strokeWidth="4" strokeLinecap="round" /><circle cx="50" cy="50" r="4" fill={INK} /></g>
      );
    }
    case 'shape': return art.shape === 'oval' ? <ellipse cx="50" cy="50" rx="44" ry="28" fill={art.color} /> : <rect x="6" y="24" width="88" height="52" rx="4" fill={art.color} />;
    case 'drawn': return DRAWN[art.name];
    default: return null;
  }
}
