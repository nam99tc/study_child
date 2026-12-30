import type { PupId } from '../lib/store';
import { INK, Joint, Paw, Star, type Mood, type Paint } from './PupKit';

/** Tail, drawn from its root at (0, 0) up and to the left. */
export function Tail({ pup, p }: { pup: PupId; p: Paint }) {
  const d = {
    bim: 'M8 8C-14 10-34-8-34-34-34-46-30-54-24-58-22-44-14-26 6-14z',
    mo: 'M8 8C-6 14-22 10-26 2-38 2-42-10-36-17-44-24-42-38-32-40-30-52-14-56-6-46-12-36-8-20 8-12z',
    tia: 'M8 6C-14 6-30-10-32-40-32-46-25-47-24-41-21-20-10-8 8-8z',
    dau: 'M8 6C-4 8-16 0-17-12-17-20-8-22-4-16-2-10 2-8 8-8z',
    bo: 'M8 8L-6 12-10 5-22 6-20-3-34-6-27-14-40-24-29-28-36-42-23-40-18-52-10-38C-10-26-4-18 8-12z',
    cam: 'M8 8C-16 10-36-4-42-28-43-36-35-38-32-31-26-18-12-12 8-12z',
  }[pup];
  return <><path d={d} fill={p(pup === 'bim' || pup === 'dau' ? 'mark' : pup === 'mo' ? 'mark' : 'fur')} />
    {pup === 'tia' && <g fill={p('mark')}><path d="M-32-40C-32-46-25-47-24-41L-23-32-31-30z" /><circle cx="-20" cy="-6" r="4.500" /></g>}
    {pup === 'bim' && <path d="M-34-34C-34-46-30-54-24-58-23-50-20-40-15-32L-22-28-26-34-30-27z" fill={p('pale')} />}
    {pup === 'bo' && <path d="M-40-24L-29-28-36-42-23-40-18-52-10-38-16-28-22-32-24-22-31-24z" fill={p('pale')} />}
    <path d="M-2 0C-14-2-24-12-28-26" stroke="#fff" strokeOpacity=".3" strokeWidth="3" fill="none" strokeLinecap="round" opacity={pup === 'dau' ? 0 : 1} /></>;
}

/** Rescue backpack; (0, 0) is where it sits on the back. */
export function Pack({ pup, p }: { pup: PupId; p: Paint }) {
  const box = (fill: string) => <path d="M-24 6L-28-24C-28-32-22-36-14-36H18C26-36 30-30 30-22V12z" fill={fill} />;
  switch (pup) {
    case 'bim': return <><path d="M-20-34L-28-58" stroke="#202c66" strokeWidth="3.500" strokeLinecap="round" /><circle cx="-28" cy="-59" r="4" fill={p('gold')} />{box(p('panel'))}<path d="M-20-2L-23-22C-23-27-20-30-14-30H2V4z" fill={p('suit')} /><path d="M-18-18H-2M-17-10H-2" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" opacity=".9" /><path d="M-14-36C-14-46-8-50-2-50V-36z" fill="#ff4a4a" /><path d="M-2-50C6-50 12-46 12-36H-2z" fill="#39b6ff" /><path d="M-9-41q1-4 5-5" stroke="#fff" strokeWidth="2.500" fill="none" strokeLinecap="round" /></>;
    case 'mo': return <><path d="M-8-22C-28-40-46-44-58-40-54-26-38-10-14-8z" fill={p('panel')} /><path d="M-24-32C-36-40-48-42-58-40-56-33-50-25-41-18z" fill={p('suit')} /><path d="M-10-8C-28-14-42-14-50-8-42 2-26 6-8 4z" fill={p('trim')} />{box(p('suit'))}<circle cx="-8" cy="-14" r="12" fill={p('panel')} /><circle cx="-8" cy="-14" r="7.500" fill={p('trim')} /><path d="M-8-20v12M-14-14h12" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></>;
    case 'tia': return <><path d="M-30-20C-46-20-46 10-30 8" stroke="#171a2a" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M-30-20C-46-20-46 10-30 8" stroke="#ffe52e" strokeWidth="3.500" fill="none" strokeLinecap="round" /><rect x="-30" y="-46" width="26" height="54" rx="13" fill={p('suitL')} /><rect x="-2" y="-46" width="26" height="54" rx="13" fill={p('suitL')} /><rect x="-30" y="-24" width="54" height="9" fill={p('trimL')} /><rect x="-22" y="-53" width="10" height="9" rx="3" fill={p('steel')} /><rect x="6" y="-53" width="10" height="9" rx="3" fill={p('steel')} /><path d="M-24-36v28" stroke="#fff" strokeOpacity=".7" strokeWidth="3.500" strokeLinecap="round" /></>;
    case 'dau': return <><g transform="rotate(-24 -8 -30)"><rect x="-13" y="-62" width="9" height="40" rx="3" fill={p('steel')} /><path d="M-20-62C-24-74-16-80-13-80V-70H-4V-80C0-80 7-74 3-62z" fill={p('steel')} /></g><g transform="rotate(14 10 -30)"><rect x="6" y="-58" width="8" height="38" rx="3" fill="#b06a34" /><rect x="-3" y="-66" width="26" height="13" rx="4" fill={p('panel')} /></g>{box(p('suit'))}<path d="M-26-12L30-10V0L-25-2z" fill={p('panel')} /><path d="M-18-12l8 0-4 11-8-1zM0-11h8l-4 11-8-1zM18-10h8l-4 10-8 0z" fill="#ffcf24" /></>;
    case 'bo': return <><path d="M-14-34C-16-46-20-52-26-56M-14-34C-12-48-6-54 0-58" stroke="#1c7a34" strokeWidth="3.500" fill="none" strokeLinecap="round" /><path d="M-24-52C-40-50-44-62-42-68-30-70-22-62-24-52zM-2-55C-4-70 8-76 16-74 18-62 10-54-2-55z" fill="#a8f060" stroke="#1c7a34" strokeWidth="1.800" />{box(p('panel'))}<rect x="-30" y="-42" width="58" height="15" rx="7.500" fill={p('suit')} /><path d="M-18-42v15M14-42v15" stroke="#4a2912" strokeWidth="4" /><path d="M-19-18H4V4L-17 2z" fill={p('trim')} opacity=".95" /><path d="M-19-12C-10-6-4-6 4-12" stroke="#875430" strokeWidth="2.500" fill="none" /></>;
    case 'cam': return <><rect x="-30" y="-44" width="25" height="52" rx="12.500" fill={p('trimL')} /><rect x="-2" y="-44" width="25" height="52" rx="12.500" fill={p('trimL')} /><rect x="-33" y="-28" width="60" height="9" rx="3" fill={p('panel')} /><rect x="-33" y="-8" width="60" height="9" rx="3" fill={p('panel')} /><path d="M-18-46C-18-58 10-58 10-46" stroke="#063b5c" strokeWidth="5" fill="none" /><circle cx="-4" cy="-55" r="6" fill={p('gold')} /></>;
  }
}

/** Breed marking on the rump. */
function Rump({ pup, p }: { pup: PupId; p: Paint }) {
  if (pup === 'bim') return <path d="M31 170C29 150 46 138 72 134L92 134C80 148 64 154 52 156 40 158 34 164 31 170z" fill={p('mark')} />;
  if (pup === 'tia') return <g fill={p('mark')}><circle cx="60" cy="147" r="5" /><ellipse cx="66" cy="164" rx="3.500" ry="5" /></g>;
  if (pup === 'bo') return <path d="M31 176C28 152 46 138 72 134H90C84 152 70 152 66 162 56 158 52 168 46 166 40 166 36 170 31 176z" fill={p('mark')} />;
  if (pup === 'dau') return <path d="M34 160C40 144 56 140 72 138 74 150 62 164 50 164 42 164 36 164 34 160z" fill={p('mark')} opacity=".8" />;
  if (pup === 'mo') return <path d="M31 170C32 150 46 140 72 136 78 154 66 168 52 166 42 164 36 166 31 170z" fill={p('mark')} />;
  return null;
}

/** Chest plate artwork, clipped to the vest outline by the caller's shape. */
function Plate({ pup, p }: { pup: PupId; p: Paint }) {
  switch (pup) {
    case 'bim': return <><path d="M104 146L122 156 142 145 146 164C140 176 130 182 122 184 112 181 104 172 101 162z" fill={p('panel')} /><path d="M106 160L122 169 143 158V164L122 176 104 166z" fill={p('trim')} /></>;
    case 'mo': return <><path d="M108 142C112 160 112 178 108 196H138C142 178 144 158 142 142 132 148 118 148 108 142z" fill={p('panel')} /><path d="M124 148V196" stroke="#23c9c4" strokeWidth="3.500" /><circle cx="133" cy="168" r="3.500" fill={p('trim')} /><circle cx="133" cy="180" r="3.500" fill={p('trim')} /></>;
    case 'tia': return <><path d="M94 158C110 166 134 166 149 156V167C134 176 110 176 93 168z" fill={p('trimL')} /><path d="M94 163C110 170 134 170 149 161" stroke="#f4fbff" strokeWidth="3.500" fill="none" /><path d="M96 180C110 187 132 187 146 178V186C132 194 110 194 97 188z" fill={p('trimL')} /></>;
    case 'dau': return <><path d="M102 144L112 144 116 198 106 198zM134 144L144 142 143 194 134 197z" fill={p('panel')} /><path d="M94 176C110 184 134 184 149 174V188C134 197 110 197 95 190z" fill={p('panel')} /><rect x="116" y="178" width="17" height="15" rx="4" fill={p('steel')} /><rect x="120" y="182" width="9" height="7" rx="2" fill="#3a4158" /></>;
    case 'bo': return <><path d="M124 146V198" stroke="#0d6030" strokeWidth="3" /><path d="M94 170L114 172V190L96 188zM131 172L148 168 145 187 131 190z" fill={p('suit')} stroke="#0d6030" strokeWidth="2" /><path d="M94 170L114 172V179L94 177zM131 172L148 168V175L131 179z" fill={p('panel')} /><path d="M86 140L142 196" stroke="#875430" strokeWidth="7" /><path d="M86 140L142 196" stroke="#ffe9a6" strokeWidth="1.500" strokeDasharray="4 4" /></>;
    case 'cam': return <><path d="M92 152C110 160 134 160 150 150V161C134 170 110 170 92 163z" fill={p('panel')} /><path d="M93 172C110 180 134 180 149 170V181C134 190 110 190 95 183z" fill={p('panel')} /><rect x="113" y="154" width="20" height="13" rx="4" fill={p('trim')} /><rect x="113" y="174" width="20" height="13" rx="4" fill={p('trim')} /><path d="M118 160h10M118 180h10" stroke="#0f6f93" strokeWidth="3" strokeLinecap="round" /></>;
  }
}

function Cuff({ x, y, w, p }: { x: number; y: number; w: number; p: Paint }) {
  return <><path d={`M${x - w} ${y - 8}Q${x} ${y - 4} ${x + w} ${y - 8}L${x + w - 1} ${y + 6}Q${x} ${y + 11} ${x - w + 1} ${y + 6}z`} fill={p('suitL')} /><path d={`M${x - w} ${y - 2}Q${x} ${y + 2} ${x + w} ${y - 2}V${y + 2}Q${x} ${y + 6} ${x - w} ${y + 2}z`} fill={p('trimL')} /></>;
}

const FEET: Record<PupId, string> = { bim: 'pale', mo: 'fur', tia: 'fur', dau: 'pale', bo: 'pale', cam: 'fur' };

/** Small job emblem on the shoulder, centred on (0, 0). */
function Emblem({ pup, p }: { pup: PupId; p: Paint }) {
  const d = {
    bim: 'M-7-3L0 2 7-3V2L0 7-7 2zM-7-10L0-5 7-10V-5L0 0-7-5z',
    mo: 'M0 6C-4 6-7 3-7 0-11 1-14-2-14-6-8-7-3-5 0-1 3-5 8-7 14-6 14-2 11 1 7 0 7 3 4 6 0 6z',
    tia: 'M0-11C2-5 8-3 7 3 6 8 3 9 0 9S-7 7-7 2C-7-2-4-3-4-7-2-6 0-8 0-11zM0 0C-2 2-3 3-3 5-2 7 2 7 3 5 3 3 1 2 0 0z',
    dau: 'M-3-10H3L4-6 8-8 11-3 8 0 11 3 8 8 4 6 3 10H-3L-4 6-8 8-11 3-8 0-11-3-8-8-4-6zM-3.500 0A3.500 3.500 0 0 0 3.500 0 3.500 3.500 0 0 0-3.500 0z',
    bo: 'M-8 8C-11-4-3-11 10-10 11 2 4 10-5 6L-8 10z',
    cam: 'M-12 0C-8-8-2-9 2-5-1-5-2-2 0 0 3 3 9 1 12-2 11 6 4 8-2 7-8 7-11 4-12 0z',
  }[pup];
  return <><path d={d} transform="translate(0 1.500)" fill="#1b0b2c" opacity=".3" fillRule="evenodd" /><path d={d} fill={p(pup === 'dau' ? 'panel' : 'trim')} fillRule="evenodd" /></>;
}

/** Three-quarter standing body, chest to the right. */
export function Standing({ pup, mood, p, id }: { pup: PupId; mood: Mood; p: Paint; id: string }) {
  const paw = p(FEET[pup]), wave = mood === 'happy';
  const vest = 'M68 136C84 122 134 120 146 138 156 154 152 178 142 188 126 198 98 198 84 192 70 184 62 156 68 136z';
  return (
    <g transform="translate(0 -9)">
      <Joint x={38} y={168} cls="pp-tail"><g transform="translate(38 168)"><Tail pup={pup} p={p} /></g></Joint>
      <path d="M74 176H102L99 220H80z" fill={p('furL')} /><Paw x={91} y={219} s={0.8} fill={paw} /><path d="M74 176H102L100 208H79z" fill={p('shade')} />
      <Joint x={56} y={142} cls="pp-pack"><g transform="translate(54 142)"><Pack pup={pup} p={p} /></g></Joint>
      <path d="M30 176C28 150 44 138 70 134L120 130C146 132 152 150 148 172 146 190 130 198 112 198 90 198 80 196 62 198 42 202 31 194 30 176z" fill={p('fur')} />
      <Rump pup={pup} p={p} />
      <path d="M32 174C32 154 50 150 64 160 76 170 75 190 67 202 65 210 65 216 67 224H43C46 213 42 204 37 196 33 188 32 180 32 174z" fill={p('fur')} />
      <path d="M38 170C41 160 50 158 57 162" stroke="#fff" strokeOpacity=".5" strokeWidth="3.500" fill="none" strokeLinecap="round" /><path d="M67 165C75 175 74 190 67 202" stroke={INK} strokeOpacity=".2" strokeWidth="3" fill="none" strokeLinecap="round" />
      {pup === 'tia' && <g fill={p('mark')}><ellipse cx="45" cy="166" rx="6.500" ry="5.500" /><circle cx="60" cy="180" r="5" /><circle cx="42" cy="187" r="3.500" /></g>}
      <path d="M40 176l-2 7M46 182l-2 7M53 177l-2 7" stroke="#1b0b2c" strokeOpacity={pup === 'tia' ? 0 : 0.16} strokeWidth="2.500" strokeLinecap="round" />
      <Paw x={55} y={223} s={0.95} fill={paw} />
      {!wave && <><path d="M123 168H149L147 220H126z" fill={p('furL')} /><Paw x={137} y={221} s={0.95} fill={paw} /><Cuff x={136.500} y={203} w={12.500} p={p} /></>}
      <path d="M86 140L92 104H136L143 138z" fill={p('fur')} /><path d="M86 140L92 104H136L143 138z" fill={p('shade')} />
      <clipPath id={`${id}v`}><path d={vest} /></clipPath>
      <path d={vest} fill={p('suit')} />
      <g clipPath={`url(#${id}v)`}>
        <Plate pup={pup} p={p} /><path d="M74 176H156V204H74z" fill={p('under')} />
        <path d={vest} stroke="#e8f8ff" strokeOpacity=".6" strokeWidth="5" fill="none" pathLength="400" strokeDasharray="0 118 58 400" />
      </g>
      <path d="M82 176H113L110 222H86z" fill={p('furL')} />
      <Paw x={98} y={225} fill={paw} />
      <path d="M79 172C74 146 116 142 117 170 118 180 115 188 113 194Q98 200 84 194C81 186 79 180 79 172z" fill={p('suit')} />
      <path d="M81 184Q98 191 116 183L113 195Q98 201 84 195z" fill={p('trimL')} />
      <path d="M85 164C86 156 92 152 99 152" stroke="#fff" strokeOpacity=".75" strokeWidth="4" fill="none" strokeLinecap="round" /><g transform="translate(99 172) scale(.95)"><Emblem pup={pup} p={p} /></g><path d="M117 166C118 178 115 188 113 194" stroke="#1b0b2c" strokeOpacity=".25" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      <Cuff x={98} y={207} w={13.500} p={p} />
      <path d="M81 126C96 139 130 139 146 125L146 139C131 153 96 153 80 140z" fill={p('panel')} /><path d="M84 132C99 143 129 143 143 131" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M119 143h10v8h-10z" fill={p('steel')} /><circle cx="124" cy="159" r="12" fill={p('trim')} stroke="#1b0b2c" strokeOpacity=".35" strokeWidth="1.500" /><Star x={124} y={159} r={7.500} p={p} />
    </g>
  );
}

/** Raised paw, painted after the head so long ears never hide it. */
export function WaveArm({ pup, p }: { pup: PupId; p: Paint }) {
  const paw = p(FEET[pup]);
  return <Joint x={138} y={164} cls="pp-wave"><path d="M126 160C130 150 146 150 150 156L172 138 184 154 156 180C144 186 126 178 126 160z" fill={p('furL')} /><path d="M127 160C131 148 148 148 152 155L160 149 172 166 156 180C144 187 125 178 127 160z" fill={p('suit')} /><path d="M157 151L164 146 176 162 168 169z" fill={p('trim')} /><g transform="rotate(28 178 138)"><Paw x={178} y={136} s={0.95} fill={paw} up /></g></Joint>;
}

function RunLeg({ x, y, front, far, pup, p }: { x: number; y: number; front?: boolean; far?: boolean; pup: PupId; p: Paint }) {
  const cls = `${front ? 'pp-fore' : 'pp-hind'}${far ? ' pp-far' : ''}`;
  return (
    <Joint x={x} y={y} cls={cls} turn={front ? (far ? -66 : -48) : far ? 62 : 46}>
      <g transform={`translate(${x} ${y})`}>
        <Joint x={0} y={24} cls={front ? 'pp-shin' : 'pp-hock'} turn={front ? -6 : 14}><path d="M-9 18H10L9 46H-7z" fill={p('furL')} /><Paw x={3} y={46} s={0.76} fill={p(FEET[pup])} />{front && <Cuff x={1} y={32} w={10.500} p={p} />}</Joint>
        <path d={front ? 'M-16-6C-16 8-12 20-10 28H12C15 16 18 6 16-6 9-18-9-18-16-6z' : 'M-24-12C-27 8-16 22-11 29H11C20 18 27 2 22-16 12-30-16-28-24-12z'} fill={p(front ? 'suit' : 'fur')} />
        {!front && !far && pup === 'tia' && <g fill={p('mark')}><circle cx="-10" cy="-8" r="5" /><circle cx="8" cy="-14" r="4" /><ellipse cx="7" cy="6" rx="6" ry="5" /><circle cx="-7" cy="14" r="3.500" /></g>}
        {!front && !far && pup !== 'tia' && <path d="M-12-2l5 5M-8-10l5 5M-2-17l5 5" stroke="#1b0b2c" strokeOpacity=".16" strokeWidth="2.500" strokeLinecap="round" />}
        {front && <path d="M-11 18Q1 23 14 18L12 26Q1 31-10 26z" fill={p('trimL')} />}
        {far && <path d={front ? 'M-14-8C-14 6-12 20-10 28H12C15 16 16 4 15-8z' : 'M-20-12C-22 6-14 20-10 28H11C18 18 22 2 18-14z'} fill="#1b0b2c" opacity=".22" />}
      </g>
    </Joint>
  );
}

/** Side view gallop heading right. */
export function Running({ pup, p, id }: { pup: PupId; p: Paint; id: string }) {
  const vest = 'M62 140C80 130 120 128 136 144 146 158 140 180 126 187 108 194 84 194 70 188 58 176 56 152 62 140z';
  return (
    <g>
      <RunLeg x={122} y={172} front far pup={pup} p={p} /><RunLeg x={52} y={174} far pup={pup} p={p} />
      <Joint x={30} y={160} cls="pp-tail" turn={-6}><g transform="translate(30 160)"><Tail pup={pup} p={p} /></g></Joint>
      <Joint x={66} y={142} cls="pp-pack" turn={-6}><g transform="translate(66 146)"><Pack pup={pup} p={p} /></g></Joint>
      <path d="M22 168C20 146 40 138 66 138L122 134C144 138 150 158 138 174 126 190 104 192 84 188 66 184 56 194 42 192 28 190 23 180 22 168z" fill={p('fur')} />
      <g transform="translate(-8 0)"><Rump pup={pup} p={p} /></g>
      <clipPath id={`${id}v`}><path d={vest} /></clipPath>
      <path d={vest} fill={p('suit')} />
      <g clipPath={`url(#${id}v)`}><path d="M76 124L92 124 86 198H70z" fill={p('panel')} /><path d="M92 124H99L93 198H86z" fill={p('trim')} /><path d="M50 172H150V200H50z" fill={p('under')} /><path d="M50 128H150V150C120 142 90 140 50 146z" fill={p('shade')} opacity=".6" /></g>
            <RunLeg x={46} y={172} pup={pup} p={p} /><RunLeg x={114} y={176} front pup={pup} p={p} />
      <path d="M100 128C112 142 138 146 150 136L148 148C134 158 110 152 98 140z" fill={p('panel')} /><circle cx="136" cy="158" r="10.500" fill={p('trim')} stroke="#1b0b2c" strokeOpacity=".35" strokeWidth="1.500" /><Star x={136} y={158} r={6.500} p={p} /><g transform="translate(120 176) rotate(-14) scale(.85)"><Emblem pup={pup} p={p} /></g>
    </g>
  );
}
