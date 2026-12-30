import { Glyph } from '../art/Ui';

/** The "listen again" bar above every game. No speaker button when there is nothing useful to hear. */
export function Prompt({ text, vi, onRepeat, count }: { text?: string; vi?: boolean; onRepeat?: () => void; count?: [number, number] }) {
  return (
    <div className="prompt">
      {onRepeat && <button className="listen" aria-label="Nghe lại" onClick={(e) => { e.stopPropagation(); onRepeat(); }}><Glyph i="speaker" /></button>}
      {text && <p lang={vi ? 'vi' : 'en'}>{text}</p>}
      {count && <span className="dots" aria-hidden="true">{Array.from({ length: count[1] }, (_, i) => <i key={i} className={i < count[0] ? 'on' : i === count[0] ? 'now' : ''} />)}</span>}
    </div>
  );
}
