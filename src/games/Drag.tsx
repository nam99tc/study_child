import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

/** Drag onto a [data-zone] element, or simply tap; both call onPlace. */
export function Drag({ id, onPlace, className = '', style, label, children }: {
  id: string; onPlace: () => void; className?: string; style?: CSSProperties; label?: string; children: ReactNode;
}) {
  const from = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const [d, setD] = useState<[number, number] | null>(null);
  const end = (e: PointerEvent, cancelled: boolean) => {
    const f = from.current;
    if (!f || f.pointer !== e.pointerId) return;
    from.current = null;
    setD(null);
    if (cancelled) return;
    const tapped = Math.hypot(e.clientX - f.x, e.clientY - f.y) < 12;
    if (tapped || document.elementsFromPoint(e.clientX, e.clientY).some((el) => el.closest('[data-zone]'))) onPlace();
  };
  return (
    <button
      className={`drag ${className} ${d ? 'dragging' : ''}`} data-opt={id} aria-label={label}
      style={{ ...style, ...(d && { transform: `translate(${d[0]}px, ${d[1]}px) scale(1.08)` }) }}
      onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const f = from.current; if (f && f.pointer === e.pointerId) setD([e.clientX - f.x, e.clientY - f.y]); }}
      onPointerUp={(e) => end(e, false)}
      onPointerCancel={(e) => end(e, true)}
      onClick={(e) => { if (e.detail === 0) onPlace(); }}
    >{children}</button>
  );
}
