import type { ReactNode } from 'react';
import { fx } from '../lib/sound';

const PATHS = {
  speaker: <><path d="M4 9v6h4l5 5V4L8 9z" fill="currentColor" /><path d="M16 8q3 4 0 8M18.500 5q6 7 0 14" /></>,
  back: <path d="M15 4l-8 8 8 8" />,
  erase: <path d="M9 5h12v14H9l-6-7zM12 9l6 6M18 9l-6 6" />,
  next: <path d="M9 4l8 8-8 8" />,
  music: <><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" fill="currentColor" /><circle cx="17" cy="16" r="3" fill="currentColor" /></>,
  mute: <><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" fill="currentColor" /><path d="M3 3l18 18" /></>,
  lock: <><rect x="4" y="11" width="16" height="10" rx="3" fill="currentColor" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  plus: <path d="M12 4v16M4 12h16" />,
  star: <path d="M12 2.500l2.900 6.100 6.600.9-4.800 4.600 1.200 6.700L12 17.600l-5.900 3.200 1.200-6.700L2.500 9.500l6.600-.9z" fill="currentColor" />,
  check: <path d="M4 13l5 5L20 6" />,
  cross: <path d="M5 5l14 14M19 5L5 19" />,
  book: <path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14" />,
  gear: <><circle cx="12" cy="12" r="8" strokeWidth="4" strokeDasharray="3.200 3.083" strokeLinecap="butt" /><circle cx="12" cy="12" r="5" /></>,
};
export type UiIcon = keyof typeof PATHS;
export const Glyph = ({ i }: { i: UiIcon }) => (
  <svg className="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[i]}</svg>
);

export function Round({ i, label, onClick, kind = '' }: { i: UiIcon; label: string; onClick: () => void; kind?: string }) {
  return <button className={`round ${kind}`} aria-label={label} onClick={() => { fx.tap(); onClick(); }}><Glyph i={i} /></button>;
}
export function Big({ children, onClick, disabled, kind = '' }: { children: ReactNode; onClick: () => void; disabled?: boolean; kind?: string }) {
  return <button className={`big ${kind}`} disabled={disabled} onClick={() => { fx.tap(); onClick(); }}>{children}</button>;
}
export const Stars = ({ n }: { n: number }) => (
  <span className="stars" aria-label={`${n} sao`}>{[1, 2, 3].map((i) => <span key={i} className={i <= n ? 'on' : ''}><Glyph i="star" /></span>)}</span>
);
