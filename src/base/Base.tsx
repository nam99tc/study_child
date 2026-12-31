import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Backdrop } from '../art/Backdrop';
import { Boss } from '../art/Boss';
import { burst, burstCentre } from '../art/confetti';
import { Pup } from '../art/Pup';
import { Big, Glyph, Round } from '../art/Ui';
import { Icon } from '../art/WordArt';
import { VI } from '../content/speech';
import { you } from '../lib/address';
import { fx, hush, say } from '../lib/sound';
import type { Profile } from '../lib/store';
import { ITEMS, SHELVES, balance, itemOf, owns, type Item, type Shelf } from './items';

const Art = ({ i }: { i: Item }) => (i.k === 'pup' ? <Pup pup={i.pup} mood="happy" /> : i.k === 'boss' ? <Boss kind={i.boss} mood="friend" /> : <Icon name={i.icon} />);
const SHELF_ICON: Record<Shelf, string> = { 'Đồ chơi': 'soccer-ball', 'Căn cứ': 'house-with-garden', 'Bạn bè': 'paw-prints', 'Cảnh nền': 'framed-picture' };
/** Where new things land: spread out, so they do not hide each other. */
const LANDING: [number, number][] = [[30, 88], [70, 88], [18, 74], [84, 74], [50, 72], [36, 66], [66, 66], [10, 92], [92, 92]];
const clamp = (n: number, a: number, b: number) => Math.round(Math.min(b, Math.max(a, n)));

export function Base({ profile, onBack, onBuy, onPlace, onScene }: {
  profile: Profile; onBack: () => void; onBuy: (id: string, price: number) => void; onPlace: (id: string, at?: [number, number]) => void; onScene: (s: 1 | 2 | 3) => void;
}) {
  const [shelf, setShelf] = useState<Shelf>('Đồ chơi');
  const [asking, setAsking] = useState<Item | null>(null);
  const yard = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLElement>(null);
  const bones = balance(profile);
  const { put, scene } = profile.base;
  const own = `pup-${profile.pup}`;
  useEffect(() => { void say(['vi', VI.base]); return hush; }, []);

  const landing = () => LANDING.find(([x, y]) => !Object.values(put).some(([a, b]) => Math.abs(a - x) < 8 && Math.abs(b - y) < 8)) ?? [clamp(Math.random() * 80 + 10, 0, 100), clamp(Math.random() * 30 + 64, 0, 100)] as [number, number];
  const use = (i: Item) => {
    if (i.k === 'scene') { fx.right(); onScene(i.scene); return; }
    if (i.id === own) { fx.tap(); return; }
    if (put[i.id]) { fx.tap(); onPlace(i.id); } else { fx.pop(); onPlace(i.id, landing()); }
  };
  const tap = (i: Item) => {
    if (owns(profile, i)) { use(i); return; }
    fx.tap();
    setAsking(i);
    if (i.k !== 'boss' && i.price > bones) void say(['vi', VI.short]);
  };
  const buy = (i: Item) => {
    if (i.price > bones || owns(profile, i)) return;
    onBuy(i.id, i.price); use(i); setAsking(null);
    fx.win(); burstCentre(50); void say(['vi', VI.bought]);
  };
  /** True when the thing was let go over the shelves. */
  const drop = (id: string, x: number, y: number) => {
    const box = yard.current!.getBoundingClientRect();
    if (id !== own && y > tray.current!.getBoundingClientRect().top + 24) { fx.tap(); onPlace(id); return; }
    fx.pop();
    onPlace(id, [clamp(((x - box.left) / box.width) * 100, 3, 97), clamp(((y - box.top) / box.height) * 100, 12, 99)]);
  };
  const standing = Object.entries({ [own]: [50, 92] as [number, number], ...put }).flatMap(([id, at]) => { const i = itemOf(id); return i && owns(profile, i) ? [{ i, at }] : []; });

  return (
    <main className={`screen base stage-${scene}`}><Backdrop stage={scene} />
      <header className="bar"><Round i="back" label="Quay lại" onClick={onBack} /><p className="tag">Căn cứ của {profile.name}</p><span className="score bones" data-bones={bones}><Icon name="bone" />{bones}</span></header>
      <div className="yard" ref={yard}>
        {standing.map(({ i, at }) => <Thing key={i.id} id={i.id} name={i.name} size={i.size} at={at} back={i.id === own} onDrop={(x, y) => drop(i.id, x, y)}><Art i={i} /></Thing>)}
        {Object.keys(put).length === 0 && <p className="yard-tip">{you('Chọn đồ ở dưới rồi kéo tới chỗ bé thích!')}</p>}
      </div>
      <section className="tray" ref={tray}>
        <nav>{SHELVES.map((s) => <button key={s} className={s === shelf ? 'on' : ''} aria-pressed={s === shelf} onClick={() => { fx.tap(); setShelf(s); }}><Icon name={SHELF_ICON[s]} /><span>{s}</span></button>)}</nav>
        <div className="shelf-row" key={shelf}>{ITEMS[shelf].map((i) => {
          const mine = owns(profile, i);
          const out = i.k === 'scene' ? i.scene === scene : i.id === own || !!put[i.id];
          return <button key={i.id} data-item={i.id} className={`${mine ? 'mine' : i.k === 'boss' ? 'locked' : i.price > bones ? 'dear' : ''} ${out && mine ? 'out' : ''}`} aria-label={i.name} onClick={() => tap(i)}>
            <span className="shelf-art"><Art i={i} /></span><b>{i.name}</b><small>{mine ? (out ? <><Glyph i="check" /> Đang bày</> : 'Bày ra') : i.k === 'boss' ? 'Đấu trùm' : <><Icon name="bone" />{i.price}</>}</small></button>;
        })}</div>
      </section>
      {asking && (
        <div className="prize" onClick={() => setAsking(null)}><div className="bubble-box centre offer" onClick={(e) => e.stopPropagation()}>
          <span className="offer-art"><Art i={asking} /></span><h1 className="mtitle">{asking.name}</h1>
          {asking.k === 'boss' ? <p>{you('Bé thắng một trận đấu trùm ở cuối chặng thì bạn ấy sẽ về đây chơi.')}</p>
            : asking.price > bones ? <p>Còn thiếu <b>{asking.price - bones}</b> khúc xương. Học thêm trạm, làm nhiệm vụ hay luyện bí kíp đều được thêm xương.</p>
              : <p>Đổi <b>{asking.price}</b> khúc xương nhé? Đang có {bones}.</p>}
          <div className="row">{asking.k !== 'boss' && asking.price <= bones && <Big onClick={() => buy(asking)}>Đổi luôn</Big>}<Big kind="white" onClick={() => { hush(); setAsking(null); }}>{asking.k !== 'boss' && asking.price <= bones ? 'Để sau' : 'Đóng'}</Big></div>
        </div></div>
      )}
    </main>
  );
}

/** Something standing in the yard: drag it anywhere, tap it to make it hop. */
function Thing({ id, name, size, at, back, onDrop, children }: { id: string; name: string; size: number; at: [number, number]; /** Stays behind the rest: the child's own pup is big and would hide small things. */ back: boolean; onDrop: (x: number, y: number) => void; children: ReactNode }) {
  const from = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const [by, setBy] = useState<{ x: number; y: number } | null>(null);
  const [hop, setHop] = useState(0);
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (from.current || e.button) return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { x: e.clientX, y: e.clientY, dx: box.left + box.width / 2 - e.clientX, dy: box.bottom - e.clientY };
  };
  const move = (e: PointerEvent) => { if (from.current) setBy({ x: e.clientX - from.current.x, y: e.clientY - from.current.y }); };
  const up = (e: PointerEvent) => {
    const f = from.current;
    from.current = null; setBy(null);
    if (!f) return;
    if (Math.hypot(e.clientX - f.x, e.clientY - f.y) < 8) { fx.jump(); setHop((n) => n + 1); burst(e.clientX, e.clientY, 6); return; }
    onDrop(e.clientX + f.dx, e.clientY + f.dy);
  };
  return (
    <button className={`thing ${by ? 'held' : ''}`} data-thing={id} aria-label={name} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { from.current = null; setBy(null); }}
      style={{ left: `${at[0]}%`, top: `${at[1]}%`, width: `calc(${size} * var(--u))`, zIndex: by ? 200 : back ? 1 : at[1] + 1, transform: `translate(calc(-50% + ${by?.x ?? 0}px), calc(-100% + ${by?.y ?? 0}px))` }}>
      <span key={hop} className={hop ? 'hop' : ''}>{children}</span></button>
  );
}
