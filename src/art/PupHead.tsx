import type { ReactNode } from 'react';
import type { PupId } from '../lib/store';
import { INK, Joint, LOOKS, Star, type Mood, type Paint } from './PupKit';

/* Everything here is drawn around (0, 0) = middle of the skull, looking slightly to the right. */

const SKULL: Record<PupId, string> = {
  bim: 'M-46-10C-48-44-22-54 3-54 30-54 52-42 50-10 50 0 52 6 56 12L47 15 50 24 40 25C32 42 18 52 4 52-14 52-28 42-37 27L-48 27-44 17-54 14C-48 6-46 0-46-10z',
  mo: 'M-47-8C-48-42-22-52 3-52 30-52 51-40 50-8 50 10 46 24 36 34 27 44 16 49 4 49-12 49-26 44-35 34-44 24-47 10-47-8z',
  tia: 'M-45-10C-46-44-22-54 3-54 30-54 49-42 48-10 48 8 45 20 36 31 28 44 16 51 4 51-12 51-24 44-33 31-42 20-45 8-45-10z',
  dau: 'M-50-10C-50-42-24-50 3-50 32-50 55-40 54-10 60 2 60 22 51 34 42 46 22 50 4 50-18 50-38 46-47 34-55 22-55 2-50-10z',
  bo: 'M-46-10C-48-44-22-54 3-54 30-54 51-42 49-10L58-4 51 3 60 12 50 16 55 27 44 28 44 38 34 38C26 48 16 53 4 53L-3 58-9 51-18 54-22 45-33 46-32 36-46 36-42 25-54 21-46 13-57 4-46 1-54-8z',
  cam: 'M-48-10C-50-46-24-58 3-58 32-58 53-44 51-10 51 10 47 24 37 35 28 45 16 50 4 50-12 50-26 45-35 35-45 24-48 10-48-10z',
};

function Ears({ pup, p }: { pup: PupId; p: Paint }) {
  const L = (c: ReactNode) => <Joint x={-38} y={-28} cls="pp-ear pp-ear-l">{c}</Joint>;
  const R = (c: ReactNode) => <Joint x={42} y={-28} cls="pp-ear pp-ear-r">{c}</Joint>;
  switch (pup) {
    case 'bim': return <>{L(<><path d="M-22-46C-38-62-58-84-68-88-78-70-70-30-46-12z" fill={p('mark')} /><path d="M-34-44C-44-58-56-70-63-75-68-60-62-36-46-20z" fill="#f0a58a" /><path d="M-38-42C-46-54-54-62-59-65-60-52-56-38-46-26z" fill="#c96f5c" /></>)}
      {R(<><path d="M28-46C44-62 62-82 72-86 81-68 74-28 50-12z" fill={p('mark')} /><path d="M40-44C50-56 60-68 67-73 71-58 66-36 51-20z" fill="#f0a58a" /><path d="M44-42C52-52 58-60 63-63 64-50 60-38 51-26z" fill="#c96f5c" /></>)}</>;
    default: return null;
  }
}

function FloppyEars({ pup, p }: { pup: PupId; p: Paint }) {
  const L = (c: ReactNode) => <Joint x={-40} y={-28} cls="pp-ear pp-ear-l">{c}</Joint>;
  const R = (c: ReactNode) => <Joint x={46} y={-28} cls="pp-ear pp-ear-r">{c}</Joint>;
  switch (pup) {
    case 'mo': return <>
      {L(<><path d="M-34-32C-56-36-70-18-72 6-84 14-82 28-76 33-84 42-78 55-68 54-66 64-52 66-47 57-38 58-33 48-37 41-30 34-32 24-38 20-32 4-34-14-34-32z" fill={p('mark')} /><path d="M-60-10C-66 6-66 22-62 34M-50-4C-54 12-54 30-52 46M-70 20C-70 30-70 38-68 44" stroke="#fff" strokeOpacity=".42" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M-42 6C-46 22-44 36-42 48" stroke="#8a3f12" strokeOpacity=".4" strokeWidth="3" fill="none" strokeLinecap="round" /></>)}
      {R(<><path d="M42-32C62-36 74-18 75 6 86 14 84 28 78 33 86 42 80 54 71 53 69 63 56 65 51 56 43 56 38 47 42 40 36 33 38 24 44 20 40 4 42-14 42-32z" fill={p('mark')} /><path d="M66-8C70 8 70 22 68 34M56-2C60 14 60 30 58 46" stroke="#fff" strokeOpacity=".34" strokeWidth="3" fill="none" strokeLinecap="round" /></>)}</>;
    case 'tia': return <>
      {L(<><path d="M-32-34C-50-44-66-34-68-14-70 4-64 18-54 19-44 18-38 4-36-10z" fill={p('mark')} /><path d="M-56-28C-62-20-63-8-61 4" stroke="#fff" strokeOpacity=".4" strokeWidth="3.500" fill="none" strokeLinecap="round" /></>)}
      {R(<><path d="M38-34C56-44 69-34 71-14 73 4 67 18 58 19 49 18 42 4 41-10z" fill={p('fur')} /><path d="M58-32C68-28 70-16 66-10 58-8 52-20 58-32zM56 18C50 14 48 6 52 2 60 0 66 8 62 17z" fill={p('mark')} /></>)}</>;
    case 'dau': return <>
      {L(<><path d="M-34-34C-50-46-68-38-72-20-72-8-62-2-54-6-46-10-42-18-38-22z" fill={p('mark')} /><path d="M-60-32C-66-26-67-20-65-14" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" /></>)}
      {R(<path d="M40-34C56-46 73-38 77-20 77-8 67-2 59-6 51-10 47-18 43-22z" fill={p('mark')} />)}</>;
    case 'bo': return <>
      {L(<><path d="M-30-38C-44-52-62-50-74-40L-68-34-80-26-70-20-78-8-66-8C-56-4-46-12-38-20z" fill={p('mark')} /><path d="M-46-38C-56-40-62-36-66-30" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" /></>)}
      {R(<><path d="M38-38C52-52 66-50 78-42L73-35 84-28 75-21 82-10 70-8C60-4 52-12 45-20z" fill={p('mark')} /></>)}</>;
    case 'cam': return <>
      {L(<><path d="M-30-46C-54-52-70-34-71-8-72 14-64 34-52 35-40 34-35 16-37-4z" fill={p('mark')} /><path d="M-56-32C-64-20-65-2-62 14" stroke="#fff" strokeOpacity=".5" strokeWidth="4" fill="none" strokeLinecap="round" /></>)}
      {R(<path d="M38-46C60-52 73-34 75-8 76 14 68 34 57 35 46 34 41 16 42-4z" fill={p('mark')} />)}</>;
    default: return null;
  }
}

function Marks({ pup, p }: { pup: PupId; p: Paint }) {
  switch (pup) {
    case 'bim': return <><path d="M-60-60H64V-16C52-26 40-28 28-22 18-17 14-8 11 4H1C-2-8-8-17-18-22-30-28-44-24-56-10z" fill={p('mark')} /><path d="M-60 0C-38 10-36 28-18 46L-40 62-72 40zM66 0C46 10 44 28 30 46L46 62 76 40z" fill={p('pale')} opacity=".85" /></>;
    case 'mo': return <path d="M-64-60H-2C-4-30-2-20-4-4-10 16-26 22-40 18-50 16-60 4-64-10zM66-60H12C14-30 14-20 16-4 22 16 34 20 46 16 56 12 64 4 66-10z" fill={p('mark')} opacity=".92" />;
    case 'tia': return <><path d="M12-46C36-52 54-34 50-6 46 16 32 24 20 20 6 14 4-34 12-46z" fill={p('mark')} /><ellipse cx="-38" cy="14" rx="5.500" ry="7" fill={p('mark')} /><ellipse cx="-28" cy="30" rx="4" ry="4.500" fill={p('mark')} /><circle cx="-16" cy="-28" r="4" fill={p('mark')} /><circle cx="40" cy="30" r="4" fill={p('mark')} /></>;
    case 'dau': return <><path d="M-8-60H16C12-30 14-10 24 6L44 60H-32L-10 6C0-10-4-30-8-60z" fill={p('pale')} /><path d="M-60-30C-40-40-18-34-10-16-4 4-14 22-32 22-50 22-60 10-60-30z" fill={p('mark')} /></>;
    case 'bo': return <><path d="M-10-60H16C10-34 12-14 20 0L64 24V64H-60V24L-14 0C-4-14-4-34-10-60z" fill={p('pale')} /><path d="M54-30C40-42 22-36 14-18 10 2 20 18 34 18 48 18 56 6 54-30z" fill={p('mark')} opacity=".85" /></>;
    case 'cam': return <><path d="M-6-60H14C10-34 12-20 18-6L40 60H-28L-10-6C-2-20-2-34-6-60z" fill={p('pale')} opacity=".75" /></>;
  }
}

const MUZZLE: Record<PupId, [d: string, noseY: number]> = {
  bim: ['M-22 27C-22 12-10 4 8 4 26 4 38 12 38 27 37 41 24 44 8 44-8 44-21 41-22 27z', 8],
  mo: ['M-17 28C-17 15-6 9 8 9 22 9 33 15 33 28 32 40 20 42 8 42-4 42-16 40-17 28z', 11],
  tia: ['M-21 27C-21 13-9 5 8 5 25 5 37 13 37 27 36 41 23 43 8 43-7 43-20 41-21 27z', 8],
  dau: ['M-34 30C-34 14-14 7 8 7 30 7 50 14 50 30 50 47 34 50 24 44 16 41 0 41-8 44-18 50-34 47-34 30z', 6],
  bo: ['M-20 24C-16 10-6 6 8 6 22 6 32 10 36 24L46 32 37 34 42 44 30 41 28 50 18 43 8 47-2 43-12 50-14 41-26 44-21 34-30 32z', 8],
  cam: ['M-24 28C-24 12-10 3 8 3 26 3 40 12 40 28 39 42 24 45 8 45-8 45-23 42-24 28z', 7],
};

function Eye({ id, x, y, rx, ry, mood, lid, p, inner, lash }: { lash: boolean; id: string; x: number; y: number; rx: number; ry: number; mood: Mood; lid: string; p: Paint; inner: 1 | -1 }) {
  const sad = mood === 'oops', glad = mood === 'happy';
  const ix = x + (sad ? -2 : mood === 'run' ? 3.500 : 1.500) + inner * 1.200, iy = y + (sad ? -1.500 : 1), r = ry * (sad ? 0.6 : 0.74);
  const top = y - ry, out = x - inner * (rx + 3), inn = x + inner * (rx + 3);
  const lidY = sad ? [top + 12, top + 1] : glad ? [top, top] : [top + 4, top + 5.500];
  const arc = `M${x - rx} ${y - 1}C${x - rx} ${y - ry * 0.75} ${x - rx * 0.55} ${top} ${x} ${top}S${x + rx} ${y - ry * 0.75} ${x + rx} ${y - 1}`;
  return (
    <g>
      <ellipse cx={x} cy={y + 0.500} rx={rx + 1} ry={ry + 1} fill={INK} opacity=".6" />
      <clipPath id={id}><ellipse cx={x} cy={y} rx={rx} ry={ry} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" />
        <circle cx={ix} cy={iy} r={r + 1.200} fill={INK} /><circle cx={ix} cy={iy} r={r} fill={p('iris')} /><circle cx={ix} cy={iy} r={r * 0.56} fill="#160a14" />
        <ellipse cx={x} cy={top + 1} rx={rx * 1.100} ry={ry * 0.62} fill={p('shade')} />
        <path d={`M${out} ${top - 4}H${inn}V${lidY[1]}Q${x} ${Math.min(lidY[0], lidY[1]) - 3} ${out} ${lidY[0]}z`} fill={lid} stroke={INK} strokeWidth="3" />
        {glad && <ellipse cx={x} cy={y + ry * 1.420} rx={rx * 1.300} ry={ry * 0.66} fill={lid} stroke={INK} strokeWidth="1.500" />}
        <ellipse cx={ix - r * 0.38} cy={iy - r * 0.42} rx={r * 0.36} ry={r * 0.4} fill="#fff" /><circle cx={ix + r * 0.42} cy={iy + r * 0.36} r={r * 0.17} fill="#fff" opacity=".9" />
      </g>
      <path d={arc} stroke={INK} strokeWidth={glad || sad ? 3 : 2} strokeOpacity={glad || sad ? 1 : 0.45} fill="none" strokeLinecap="round" />
      {lash && <path d={`M${out + inner * 3} ${y - 5}l${-inner * 5}-4M${out + inner * 5} ${y - 10}l${-inner * 4}-5`} stroke={INK} strokeWidth="2.800" strokeLinecap="round" />}
    </g>
  );
}

function Face({ pup, mood, p, id }: { pup: PupId; mood: Mood; p: Paint; id: string }) {
  const [muzzle, ny] = MUZZLE[pup], look = LOOKS[pup];
  const open = mood === 'happy' || mood === 'run', sad = mood === 'oops';
  const near = { bim: look.mark[1], mo: look.mark[1], tia: look.fur[1], dau: look.mark[1], bo: look.fur[1], cam: look.fur[1] }[pup];
  const far = { bim: look.mark[1], mo: look.mark[1], tia: look.mark[1], dau: look.fur[1], bo: look.mark[1], cam: look.fur[1] }[pup];
  const wide = pup === 'dau' ? 3 : 0, mw = pup === 'mo' ? 0.86 : pup === 'dau' ? 1.200 : 1;
  const eyes = [[-20 - wide, 16.500, 1], [28 + wide, 14.500, -1]] as const;
  const browFill = { bim: '#f3bd77', mo: look.mark[2], tia: look.mark[1], dau: '#4a2415', bo: '#ffffff', cam: look.mark[2] }[pup];
  return (
    <g>
      {eyes.map(([x, rx, inner], i) => <Eye key={i} id={`${id}e${i}`} x={x} y={0} rx={rx} ry={17} mood={mood} lid={i ? far : near} p={p} inner={inner} lash={pup === 'mo'} />)}
      {!open && !sad && <g className="pp-blink">{eyes.map(([x, rx], i) => <g key={i}><ellipse cx={x} cy="0" rx={rx + 2} ry="19" fill={i ? far : near} /><path d={`M${x - rx} 3Q${x} 12 ${x + rx} 3`} stroke={INK} strokeWidth="3.200" fill="none" strokeLinecap="round" /></g>)}</g>}
      <g className="pp-brow">
        {eyes.map(([x, , inner], i) => {
          const y = open ? -26 : -23, tilt = (sad ? -20 : open ? -13 : -2) * inner;
          return <path key={i} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${inner} 1)`} d={pup === 'bo' ? 'M-15 3L-17-4-9-4-7-9 0-5 5-8 7-3 14 0 9 5 0 2-8 5z' : 'M-12 2C-9-5 2-7 11-1 13 2 11 4 8 3 1 0-5 1-9 4-12 5-13 4-12 2z'} fill={i && pup === 'tia' ? '#fff' : i && pup === 'dau' ? '#8a4a1c' : browFill} />;
        })}
      </g>
      {open && <g transform={`translate(8 34) scale(${mw * 1.040} 1.120)`}><path d="M-25-4C-26 16-14 27 0 27S25 16 24-5z" fill={p('pale')} /><path d="M-21-4C-21 13-11 22 0 22S21 13 20-5z" fill="#6d1026" /><path d="M-13 13C-8 5 8 5 13 13 8 20 4 22 0 22S-8 20-13 13z" fill="#ff6f87" /><path d="M0 9V17" stroke="#d8405f" strokeWidth="2" strokeLinecap="round" /></g>}
      <path d={muzzle} fill={p('pale')} />
      {pup === 'dau' && open && <path d="M-9 41l4-9 5 8zM17 40l5-8 4 9z" fill="#fff" stroke="#d8c6b0" strokeWidth="1" strokeLinejoin="round" />}
      <g transform={`translate(8.500 ${ny + 5})`}>
        <path d={sad ? 'M0 8V13M-13 24C-9 15-3 15 0 18 4 14 9 16 13 22' : pup === 'dau' ? 'M0 8V16M-28 20C-22 27-8 27 0 16 8 27 24 27 30 19' : 'M0 8V15M-22 14C-18 22-6 23 0 15 6 23 18 21 22 12'} transform={pup === 'mo' ? 'scale(.84 .9)' : undefined} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-12-1C-12-8-6-10 0-10S13-8 13-1C13 5 5 9 .5 9S-12 5-12-1z" fill={p('nose')} /><ellipse cx="-3.500" cy="-6" rx="5" ry="2.300" fill="#fff" opacity=".75" /><path d="M-7 2q2-3 4 0M4 2q2-3 4 0" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
      {pup === 'dau' && !open && !sad && <path d="M-15 32l3-8 5 7z" fill="#fff" stroke="#d8c6b0" strokeWidth="1" strokeLinejoin="round" />}
      {pup === 'cam' && <g fill="#b87a30" opacity=".6"><circle cx="-13" cy="27" r="1.300" /><circle cx="-9" cy="32" r="1.300" /><circle cx="29" cy="27" r="1.300" /><circle cx="25" cy="32" r="1.300" /></g>}
    </g>
  );
}

function Hat({ pup, p }: { pup: PupId; p: Paint }) {
  switch (pup) {
    case 'bim': return <>
      <path d="M-49-36C-66-50-58-74-34-82-12-90 24-90 42-81 66-72 71-50 55-36z" fill={p('suit')} />
      <path d="M-14-86C-22-74-24-60-22-46H28C31-60 28-74 20-87 8-89-4-89-14-86z" fill={p('trim')} />
      <path d="M-46-74C-34-82-26-84-20-85" stroke="#fff" strokeOpacity=".7" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M-50-49C-22-40 30-40 56-49L55-34C30-26-22-26-49-34z" fill={p('panel')} />
      <g fill="#ffd12e"><path d="M-46-46l8 2v5l-8-2zM-30-42l8 1v5l-8-1zM29-41l8-1v5l-8 1zM45-44l7-2v5l-7 2z" /><path d="M-38-39l8 2v5l-8-2zM37-37l8-2v5l-8 2z" /></g>
      <path d="M-46-33C-24-27 32-27 54-34 58-26 50-21 40-21 18-25-8-25-32-20-42-20-50-26-46-33z" fill={p('nose')} /><path d="M-34-26C-14-29 16-29 34-27" stroke="#fff" strokeOpacity=".5" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      <Star x={4} y={-55} r={13} p={p} />
    </>;
    case 'mo': return <>
      <g><path d="M0-86h7v-12H0z" fill={p('steel')} /><g className="pp-rotor-wrap" transform="translate(3.500 -98)"><g className="pp-rotor"><ellipse cx="-20" cy="0" rx="20" ry="4.500" fill={p('trim')} /><ellipse cx="20" cy="0" rx="20" ry="4.500" fill={p('trim')} /></g><circle r="5" fill={p('gold')} /></g></g>
      <path d="M-52-18C-60-64-32-86 4-86S66-64 57-18C52-10 46-14 44-24 24-34-18-34-38-24-40-14-46-10-52-18z" fill={p('suit')} />
      <path d="M-10-85C-16-70-17-50-15-31 0-33 10-33 22-31 24-50 22-70 17-85 8-87-2-87-10-85z" fill={p('panel')} />
      <path d="M-46-52C-42-68-30-77-20-80" stroke="#fff" strokeOpacity=".75" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-41-46C-42-60-20-66 4-66S51-60 49-46C48-35 28-39 4-39S-40-35-41-46z" fill={p('nose')} /><path d="M-36-47C-36-57-18-61 4-61S46-57 44-47C42-40 26-43 4-43S-35-40-36-47z" fill={p('glass')} /><path d="M-26-46l10-14h9l-10 15zM-10-45l9-15h4l-9 15z" fill="#fff" opacity=".7" />
      <circle cx="-48" cy="-14" r="12" fill={p('panel')} /><circle cx="-48" cy="-14" r="7" fill={p('trim')} /><ellipse cx="53" cy="-14" rx="8" ry="12" fill={p('panel')} /><ellipse cx="54" cy="-14" rx="4.500" ry="7" fill={p('trim')} />
    </>;
    case 'tia': return <>
      <path d="M-44-36C-48-70-24-86 4-86S56-70 51-36z" fill={p('suit')} />
      <path d="M-6-90C-16-76-18-56-16-36H24C26-56 24-76 14-90 8-95 0-95-6-90z" fill={p('suit')} /><path d="M-3-92C-7-80-8-60-7-36H15C16-60 15-80 11-92 6-95 2-95-3-92z" fill={p('trim')} />
      <path d="M-38-56C-34-70-26-77-18-81" stroke="#fff" strokeOpacity=".7" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-45-48C-20-40 28-40 52-48L52-37C28-30-20-30-45-37z" fill={p('panel')} /><path d="M-45-44C-20-36 28-36 52-44" stroke="#e9f6ff" strokeWidth="3" fill="none" />
      <path d="M-45-41C-20-33 28-33 52-41 66-38 76-30 72-25 50-31 28-24 4-24S-42-31-65-24C-69-30-58-38-45-41z" fill={p('suit')} /><path d="M-60-29C-44-35-22-29 4-29" stroke="#fff" strokeOpacity=".55" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      <path d="M5-80C9-70 24-66 24-51 24-40 15-35 4-35S-16-40-16-51C-16-59-11-62-10-70-4-67 2-72 5-80z" fill={p('panel')} stroke="#ffd94a" strokeWidth="2.500" strokeLinejoin="round" /><Star x={4} y={-51} r={11} p={p} />
    </>;
    case 'dau': return <>
      <path d="M-50-32C-56-66-28-80 4-80S66-66 58-32z" fill={p('suit')} />
      <path d="M-10-82C-14-66-14-48-13-32H22C23-48 22-66 18-82 10-86-2-86-10-82z" fill={p('suit')} stroke="#d68a00" strokeWidth="2" /><path d="M-3-80C-5-66-5-52-5-42" stroke="#fff" strokeOpacity=".8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-42-50C-38-62-30-69-21-73" stroke="#fff" strokeOpacity=".8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-52-42C-24-34 32-34 60-42L60-30C32-22-24-22-52-30z" fill={p('panel')} /><g fill="#ffcf24"><path d="M-46-40l9 2-4 11-9-2zM-28-37l9 1-3 11-9-1zM27-36l9-1 3 11-9 1zM45-38l9-2 4 11-9 2z" /></g>
      <path d="M-56-31C-26-22 34-22 64-31 68-25 62-20 54-20 30-25-22-25-46-20-54-20-60-25-56-31z" fill={p('suit')} />
      <rect x="-11" y="-50" width="30" height="24" rx="8" fill={p('panel')} /><circle cx="4" cy="-38" r="9.500" fill={p('steel')} /><circle cx="4" cy="-38" r="7" fill="#fff7c2" /><circle cx="2" cy="-40" r="3" fill="#fff" />
    </>;
    case 'bo': return <>
      <path d="M-40-38C-44-62-34-86-16-86-8-86-2-80 4-80S16-87 26-85C42-82 50-62 47-38z" fill={p('suit')} />
      <path d="M-4-80C-4-70 0-62 4-58 8-62 12-70 12-80 8-79 0-79-4-80z" fill="#0d6030" opacity=".55" /><path d="M-32-56C-31-68-26-76-20-79" stroke="#fff" strokeOpacity=".7" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-42-50C-18-42 26-42 49-50L49-37C26-30-18-30-42-37z" fill={p('panel')} /><path d="M-42-46C-18-38 26-38 49-46" stroke="#ffe9a6" strokeWidth="1.800" strokeDasharray="4 3" fill="none" />
      <path d="M-42-41C-18-33 26-33 49-41 66-44 82-42 82-34 80-24 54-27 34-25 14-23-8-23-28-25-50-27-74-24-76-34-76-42-60-44-42-41z" fill={p('suit')} /><path d="M-70-35C-50-38-30-30 2-29" stroke="#fff" strokeOpacity=".6" strokeWidth="2.800" fill="none" strokeLinecap="round" />
      <g transform="rotate(18 40 -56)"><path d="M34-40C26-58 32-78 48-86 58-70 54-50 40-40z" fill="#d8ff7a" stroke="#1c7a34" strokeWidth="2" /><path d="M37-42L46-76M40-54l8-6M41-60l-6-8" stroke="#1c7a34" strokeWidth="2" fill="none" strokeLinecap="round" /></g>
      <Star x={4} y={-46} r={10} p={p} />
    </>;
    case 'cam': return <>
      <path d="M-50-26C-52-34-51-40-49-46-24-32 32-32 53-46 55-40 55-34 54-27 30-20-24-20-50-26z" fill={p('panel')} />
      <path d="M-42-52C-42-66-22-69 4-69S52-66 51-52C52-34 40-24 26-25 14-26 14-34 4-34S-6-26-18-25C-32-24-43-34-42-52z" fill={p('suit')} /><path d="M-36-51C-36-61-20-64 3-64S46-61 45-51C45-37 36-30 26-31 17-32 14-40 4-40S-8-32-18-31C-28-30-36-37-36-51z" fill={p('glass')} />
      <path d="M-28-40l13-22h12l-14 27zM18-38l10-23h6l-9 25z" fill="#fff" opacity=".6" /><path d="M-34-60C-24-66-8-66 4-66" stroke="#fff" strokeOpacity=".8" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      <path d="M57-10V-72C57-84 72-84 72-74" stroke={'#b43700'} strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M57-10V-72C57-84 72-84 72-74" stroke="#ff8a2e" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M55-14V-70" stroke="#ffe0bd" strokeWidth="2" strokeLinecap="round" /><rect x="51" y="-46" width="13" height="10" rx="3" fill={p('panel')} />
    </>;
  }
}

export function Head({ pup, mood, p, id }: { pup: PupId; mood: Mood; p: Paint; id: string }) {
  const turn = mood === 'run' ? (pup === 'mo' ? 1 : 6) : 0;
  return (
    <g>
      <Ears pup={pup} p={p} />
      <clipPath id={`${id}h`}><path d={SKULL[pup]} /></clipPath>
      {pup !== 'mo' && <FloppyEars pup={pup} p={p} />}
      <path d={SKULL[pup]} fill={p('fur')} />
      <g clipPath={`url(#${id}h)`}>
        <Marks pup={pup} p={p} />
        <path d="M-60 22C-30 60 40 60 64 18V64H-60z" fill={p('under')} opacity=".7" />
        <path d="M-60-40H64V-14C30-20-24-20-60-14z" fill={p('shade')} />
        <ellipse cx="-34" cy="23" rx="13" ry="9" fill={p('blush')} /><ellipse cx="45" cy="23" rx="10" ry="9" fill={p('blush')} />
        <path d="M-41 8l-3 7M-37 16l-4 7M-30 24l-5 6M47 10l3 6M44 18l4 6" stroke={LOOKS[pup].fur[2]} strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform={`translate(${turn} 0)`}><Face pup={pup} mood={mood} p={p} id={id} /></g>
      {pup === 'mo' && <FloppyEars pup={pup} p={p} />}
      <g transform="translate(0 -4)"><Hat pup={pup} p={p} /></g>
      {mood === 'oops' && <path className="pp-sweat" d="M-56-28C-64-16-64-8-56-7S-48-16-56-28z" fill="#7fd8ff" stroke="#fff" strokeWidth="2" />}
    </g>
  );
}
