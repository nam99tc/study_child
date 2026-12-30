import { useCallback, useEffect, useRef, useState } from 'react';
import { Glyph } from '../art/Ui';
import { fx } from '../lib/sound';

/** Ignore the tail of the tap that gave the answer. */
const SAME_TAP_MS = 220;
const LONGEST_WAIT_MS = 5000;

/**
 * After a right answer the child may go on at once; otherwise the game moves on when the voice finishes.
 * Nothing ever waits on a fixed delay.
 */
export function useAdvance(go: () => void) {
  const [open, setOpen] = useState(false);
  const run = useRef({ id: 0, at: 0, live: false });
  const latest = useRef(go);
  latest.current = go;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const next = useCallback((id: number) => {
    if (!run.current.live || run.current.id !== id) return;
    run.current.live = false;
    timers.current.forEach(clearTimeout);
    setOpen(false);
    latest.current();
  }, []);
  const win = useCallback((speech: Promise<boolean>) => {
    const id = run.current.id + 1;
    run.current = { id, at: performance.now(), live: true };
    setOpen(true);
    timers.current = [setTimeout(() => next(id), LONGEST_WAIT_MS)];
    void speech.then((heard) => { if (heard) timers.current.push(setTimeout(() => next(id), 250)); });
  }, [next]);
  const skip = useCallback(() => {
    if (run.current.live && performance.now() - run.current.at > SAME_TAP_MS) next(run.current.id);
  }, [next]);
  useEffect(() => () => { run.current.live = false; timers.current.forEach(clearTimeout); }, []);
  const button = open ? <button className="round go next-now" aria-label="Tiếp" onClick={(e) => { e.stopPropagation(); fx.tap(); skip(); }}><Glyph i="next" /></button> : null;
  return { win, skip, button };
}
