import { memo } from 'react';

export type BossMood = 'idle' | 'hit' | 'sleepy' | 'friend';
interface Look { name: string; body: string; dark: string; belly: string; shape: string; hat: React.ReactNode }

/** Silly rather than scary: each one spoils things because of one bad habit. One for each place in a class. */
export const BOSSES: Look[] = [
  { name: 'Trùm Ngáp', body: '#8f7bf0', dark: '#6a55cf', belly: '#c9bfff', shape: 'M100 34c52 0 74 38 74 84 0 44-26 62-74 62s-74-18-74-62c0-46 22-84 74-84z',
    hat: <><path d="M56 48Q86-8 158 22q-24 4-28 26-34-18-74 0z" fill="#ffd02e" stroke="#d79b00" strokeWidth="4" strokeLinejoin="round" /><circle cx="160" cy="24" r="11" fill="#fff" /></> },
  { name: 'Trùm Bừa Bộn', body: '#59c36a', dark: '#38964a', belly: '#bdf0b8', shape: 'M40 52q14-14 28-6 10-16 32-12 22-6 34 10 20-4 28 14 16 14 8 36 14 24-4 44-4 26-30 28-16 18-36 10-20 10-36-4-26 0-32-26-18-20-6-44-10-28 14-50z',
    hat: <><path d="M74 44q-8-24 4-34 4 18 18 16-2-18 12-24 0 18 14 20 8-8 16-4-10 12-8 26z" fill="#38964a" /><path d="M150 66l22-16 8 14-24 12z" fill="#ff7fc0" /></> },
  { name: 'Trùm Quên Quên', body: '#ff9d4d', dark: '#d9701c', belly: '#ffd9ae', shape: 'M100 28c34 0 44 30 50 60 8 36 24 50 14 72-8 20-36 22-64 22s-56-2-64-22c-10-22 6-36 14-72 6-30 16-60 50-60z',
    hat: <><path d="M58 50q42-34 84 0l-4 10q-38-20-76 0z" fill="#2f7df6" /><path d="M118 18q0-16 14-16t14 13q0 9-10 13v7" fill="none" stroke="#7a5cf0" strokeWidth="8" strokeLinecap="round" /><circle cx="136" cy="46" r="5" fill="#7a5cf0" /></> },
  { name: 'Trùm Lắc Đầu', body: '#4db8ea', dark: '#2488ba', belly: '#c3ecff', shape: 'M46 46q54-20 108 0 22 10 22 40v60q0 34-34 36H58q-34-2-34-36V86q0-30 22-40z',
    hat: <><path d="M52 48L34 12l36 20zM148 48l18-36-36 20z" fill="#fff3c4" stroke="#d7b45a" strokeWidth="4" strokeLinejoin="round" /></> },
  { name: 'Trùm Rối Bời', body: '#f47fb4', dark: '#c94d86', belly: '#ffd3e6', shape: 'M100 32q20-10 34 8 24 0 26 24 22 12 14 36 14 22-6 38-2 26-28 28-18 20-40 12-22 8-40-12-26-2-28-28-20-16-6-38-8-24 14-36 2-24 26-24 14-18 34-8z',
    hat: <><path d="M66 38q10-30 30-10 16-30 30-4 22-10 14 16" fill="none" stroke="#7a3fae" strokeWidth="9" strokeLinecap="round" /></> },
];

const EYES: Record<BossMood, React.ReactNode> = {
  idle: <><circle cx="74" cy="92" r="17" fill="#fff" /><circle cx="126" cy="92" r="17" fill="#fff" /><circle cx="78" cy="94" r="8" fill="#33264d" /><circle cx="122" cy="94" r="8" fill="#33264d" /><path d="M54 74l30 8M146 74l-30 8" strokeWidth="7" /></>,
  hit: <><path d="M62 82l22 10-22 10M138 82l-22 10 22 10" strokeWidth="7" fill="none" /></>,
  sleepy: <><path d="M58 94q16 12 32 0M110 94q16 12 32 0" strokeWidth="7" fill="none" /></>,
  friend: <><circle cx="74" cy="92" r="18" fill="#fff" /><circle cx="126" cy="92" r="18" fill="#fff" /><circle cx="75" cy="92" r="11" fill="#33264d" /><circle cx="125" cy="92" r="11" fill="#33264d" /><circle cx="79" cy="87" r="4" fill="#fff" /><circle cx="129" cy="87" r="4" fill="#fff" /><path d="M48 112h14M138 112h14" stroke="#ff7fa8" strokeWidth="9" /></>,
};
const MOUTH: Record<BossMood, React.ReactNode> = {
  idle: <><path d="M74 128q26 14 52 0" strokeWidth="7" fill="none" /><path d="M86 132v10h9v-8" fill="#fff" strokeWidth="3" /></>,
  hit: <ellipse cx="100" cy="132" rx="12" ry="14" fill="#7a2145" strokeWidth="5" />,
  sleepy: <><ellipse cx="100" cy="134" rx="17" ry="20" fill="#7a2145" strokeWidth="5" /><path d="M88 146q12-10 24 0" fill="#ff8fa8" stroke="none" /></>,
  friend: <path d="M70 122q30 38 60 0z" fill="#7a2145" strokeWidth="6" strokeLinejoin="round" />,
};

export const Boss = memo(function Boss({ kind, mood = 'idle', className = '' }: { kind: number; mood?: BossMood; className?: string }) {
  const b = BOSSES[kind % BOSSES.length];
  return (
    <svg className={`boss boss-${mood} ${className}`} viewBox="0 -8 200 212" aria-hidden="true">
      <ellipse cx="100" cy="194" rx="66" ry="7" fill="#1b0b2c" opacity=".2" />
      <g className="boss-all">
        <path d="M66 176v14M134 176v14" stroke={b.dark} strokeWidth="24" strokeLinecap="round" />
        <path className="boss-arm" d={mood === 'friend' ? 'M30 120Q4 100 10 70M170 120q26-20 20-50' : 'M32 122Q8 130 12 152M168 122q24 8 20 30'} stroke={b.dark} strokeWidth="19" strokeLinecap="round" fill="none" />
        <path d={b.shape} fill={b.body} stroke={b.dark} strokeWidth="6" strokeLinejoin="round" />
        <ellipse cx="100" cy="152" rx="40" ry="24" fill={b.belly} opacity=".7" />
        {b.hat}
        <g stroke="#33264d" strokeLinecap="round">{EYES[mood]}{MOUTH[mood]}</g>
      </g>
      {mood === 'sleepy' && <text x="150" y="40" fontSize="34" fontWeight="800" fill="#fff" stroke="#6a55cf" strokeWidth="2">Zz</text>}
    </svg>
  );
});
