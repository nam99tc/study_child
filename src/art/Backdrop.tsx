import { memo } from 'react';
import type { StageId } from '../content/types';

const Cloud = ({ y, s, d }: { y: number; s: number; d: number }) => (
  <g className="cloud" style={{ animationDuration: `${d}s`, animationDelay: `${-d * s * 0.6}s` }}>
    <g transform={`translate(0 ${y}) scale(${s})`} fill="#fff" opacity=".92"><ellipse cx="60" cy="40" rx="60" ry="24" /><circle cx="42" cy="26" r="24" /><circle cx="76" cy="20" r="30" /></g>
  </g>
);
const Flower = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g transform={`translate(${x} ${y})`}><path d="M0 0v22" stroke="#3c9b45" strokeWidth="4" />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx="0" cy="-8" r="6" fill={c} transform={`rotate(${a})`} />)}<circle r="5" fill="#ffd02e" /></g>
);

function Meadow() {
  return (
    <>
      <rect width="1200" height="800" fill="url(#sky1)" />
      <g className="sun"><circle cx="1060" cy="120" r="88" fill="#fff3a8" opacity=".5" /><circle cx="1060" cy="120" r="62" fill="#ffd94a" /></g>
      <Cloud y={70} s={1.1} d={90} /><Cloud y={190} s={0.8} d={70} /><Cloud y={40} s={0.65} d={120} />
      <path d="M0 520q220-150 460-20t420-40 320 10v330H0z" fill="#a6e07a" />
      <g transform="translate(130 408)"><rect y="42" width="112" height="78" fill="#ef5b5b" /><path d="M-10 46L56-6l66 52z" fill="#b93b45" /><rect x="38" y="66" width="38" height="54" fill="#fff" /><path d="M38 66l38 54M76 66l-38 54" stroke="#ef5b5b" strokeWidth="5" /></g>
      <path d="M0 610q300-110 620-20t580-30v240H0z" fill="#7fd05c" />
      <path d="M0 710q340-80 680-14t520-26v130H0z" fill="#5dbb48" />
      {[[70, 700, '#ff7fc0'], [250, 740, '#fff'], [520, 735, '#ff8a1f'], [820, 745, '#ff7fc0'], [1010, 715, '#fff'], [1140, 745, '#b08cff']].map(([x, y, c]) => <Flower key={x} x={x as number} y={y as number} c={c as string} />)}
    </>
  );
}
function Beach() {
  return (
    <>
      <rect width="1200" height="800" fill="url(#sky2)" />
      <g className="sun"><circle cx="180" cy="130" r="86" fill="#fff" opacity=".4" /><circle cx="180" cy="130" r="58" fill="#ffe27a" /></g>
      <Cloud y={60} s={1} d={100} /><Cloud y={170} s={0.7} d={75} />
      <rect y="400" width="1200" height="240" fill="#2ab3d9" />
      <g className="boat"><path d="M760 430h130l-22 34h-86z" fill="#ff6f61" /><path d="M822 426v-104l58 90z" fill="#fff" /><path d="M814 426v-84l-42 72z" fill="#ffd94a" /></g>
      <g className="wave"><path d="M-80 470q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0v200H-80z" fill="#4cc9e8" /></g>
      <g className="wave slow"><path d="M-80 530q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0v200H-80z" fill="#86e0ef" /></g>
      <path d="M0 610q320-70 640-10t560-20v220H0z" fill="#ffe3a3" /><path d="M0 710q340-50 680-4t520-24v118H0z" fill="#fbd285" />
      <g transform="translate(1070 330)"><path d="M10 330q-30-170 20-310" stroke="#a8713a" strokeWidth="26" fill="none" />{[-150, -110, -60, -15, 25].map((a) => <path key={a} d="M0 0q70-46 130 14-70-22-130-14z" fill="#38b26a" transform={`translate(28 22) rotate(${a})`} />)}</g>
      <g transform="translate(110 690)"><path d="M0 0l12-26 12 26 28 2-22 18 8 28-26-16-26 16 8-28-22-18z" fill="#ff8f6b" /></g>
    </>
  );
}
const STARS = Array.from({ length: 60 }, (_, i) => [(i * 397) % 1200, (i * 211) % 560, 1.5 + (i % 4)]);
function Space() {
  return (
    <>
      <rect width="1200" height="800" fill="url(#sky3)" />
      {STARS.map(([x, y, r], i) => <circle key={i} className={i % 3 ? '' : 'twinkle'} style={{ animationDelay: `${i * 0.13}s` }} cx={x} cy={y} r={r} fill="#fff" />)}
      <g><circle cx="1010" cy="170" r="84" fill="#ffb457" /><path d="M930 146q80 34 160 4M928 190q84 34 164 2" stroke="#f28b3c" strokeWidth="14" fill="none" /><ellipse cx="1010" cy="172" rx="136" ry="26" fill="none" stroke="#ffe0a8" strokeWidth="13" transform="rotate(-16 1010 172)" /><path d="M932 140a84 84 0 0 1 156 0q-70 34-156 0z" fill="#ffc678" /></g>
      <circle cx="170" cy="150" r="48" fill="#7ee3d3" /><circle cx="154" cy="136" r="11" fill="#58c7b8" /><circle cx="188" cy="166" r="8" fill="#58c7b8" />
      <g className="rocket"><path d="M560 210q34-66 68 0v62h-68z" fill="#fff" /><path d="M570 190q24-46 48 0z" fill="#ff5d73" /><circle cx="594" cy="222" r="13" fill="#59b8f2" /><path d="M560 240l-24 40h24zM628 240l24 40h-24z" fill="#ff5d73" /><path className="flame" d="M574 274h40l-20 48z" fill="#ffd02e" /></g>
      <path d="M0 600q300-90 620-14t580-34v248H0z" fill="#8e7be8" /><path d="M0 700q340-66 680-10t520-22v132H0z" fill="#6f5ccf" />
      <g fill="#5b49b8"><ellipse cx="220" cy="668" rx="58" ry="13" /><ellipse cx="760" cy="650" rx="76" ry="15" /><ellipse cx="1050" cy="730" rx="54" ry="12" /><ellipse cx="450" cy="752" rx="64" ry="13" /></g>
    </>
  );
}

export const Backdrop = memo(function Backdrop({ stage }: { stage: StageId }) {
  return (
    <svg className="backdrop" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky1" x2="0" y2="1"><stop stopColor="#4fbdff" /><stop offset=".7" stopColor="#c9f0ff" /></linearGradient>
        <linearGradient id="sky2" x2="0" y2="1"><stop stopColor="#45c4f5" /><stop offset=".55" stopColor="#ffe9c9" /></linearGradient>
        <linearGradient id="sky3" x2="0" y2="1"><stop stopColor="#1c1550" /><stop offset=".8" stopColor="#5a3fae" /></linearGradient>
      </defs>
      {stage === 1 ? <Meadow /> : stage === 2 ? <Beach /> : <Space />}
    </svg>
  );
});
