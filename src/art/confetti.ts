const COLORS = ['#ef3e4a', '#ffd02e', '#35b64a', '#2f7df6', '#ff7fc0', '#7a5cf0', '#ff8a1f'];

/** Bursts confetti from a point (viewport pixels). Removes itself. */
export function burst(x: number, y: number, count = 26) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    const a = Math.random() * Math.PI * 2;
    const d = 90 + Math.random() * 190;
    p.style.background = COLORS[i % COLORS.length];
    p.style.borderRadius = i % 3 ? '3px' : '50%';
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * d - 90}px`);
    p.style.setProperty('--spin', `${Math.random() * 900 - 450}deg`);
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1500);
}
export const burstCentre = (count = 60) => burst(window.innerWidth / 2, window.innerHeight * 0.45, count);
