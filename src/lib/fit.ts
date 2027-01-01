/** The smallest page the screens are drawn for. A phone gets this page scaled down, so nothing is cut off or piled up. */
export const WIDE_MIN = [1000, 600] as const;
export const TALL_MIN = [620, 880] as const;

/** Page width for a device this wide, whose visible area has this shape (width / height). */
export function pageWidth(device: number, shape: number): number {
  const [w, h] = shape > 1 ? WIDE_MIN : TALL_MIN;
  return Math.round(Math.max(device, w, h * shape));
}

/** Only touch browsers obey the viewport tag; computers keep their window size. */
export function fitPhone() {
  const tag = document.querySelector<HTMLMetaElement>('meta[name=viewport]');
  if (!tag) return;
  const fit = () => {
    // Classes 6-9 have pages that scroll and wrap by themselves.
    const plain = 'width=device-width, initial-scale=1, viewport-fit=cover';
    if (document.documentElement.dataset.thcs) { if (tag.content !== plain) tag.content = plain; return; }
    // The keyboard makes the page low for a moment.
    if (document.activeElement instanceof HTMLInputElement) return;
    const [a, b] = [screen.width, screen.height];
    const wide = innerWidth > innerHeight;
    const device = wide ? Math.max(a, b) : Math.min(a, b);
    const width = pageWidth(device, innerWidth / innerHeight);
    const want = `width=${width > device ? width : 'device-width'}, ${width > device ? '' : 'initial-scale=1, '}viewport-fit=cover`;
    if (tag.content !== want) tag.content = want;
  };
  fit();
  addEventListener('resize', fit);
}
