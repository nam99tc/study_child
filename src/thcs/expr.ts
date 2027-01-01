/** Reads what a student types: 3,5  -7/2  2x^2-3x  √5  3.10^5  2√3/3  (x-1)(x+2)  x² . */
export type Node =
  | { t: 'n'; v: number } | { t: 'v'; name: string }
  | { t: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node } | { t: 'neg'; a: Node } | { t: 'sqrt' | 'cbrt' | 'abs' | 'sin' | 'cos' | 'tan' | 'cot'; a: Node };

const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
const FN = ['sqrt', 'cbrt', 'abs', 'sin', 'cos', 'tan', 'cot'] as const;

export function clean(s: string): string {
  return s.replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/¾/g, '(3/4)').replace(/\[/g, '(').replace(/\]/g, ')').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => SUP[c]).join('')})`)
    .replace(/[−–—]/g, '-').replace(/[×·∙⋅]/g, '*').replace(/[:÷]/g, '/').replace(/√|căn/g, 'sqrt').replace(/∛/g, 'cbrt').replace(/π/g, 'pi')
    // "3.10^5" is a product in Vietnamese; every other full stop between digits is a decimal point.
    .replace(/(\d)\s*\.\s*10\s*\^/g, '$1*10^').replace(/%(?=\s*[a-zA-Z(])/g, '/100*').replace(/([\da-zA-Z)])\s*\.\s*(?=[(a-zA-Z])/g, '$1*').replace(/\)\s*\.\s*(?=\d)/g, ')*').replace(/(^|[^\d.,\s])(\s*)(\d+)\s+(\d{1,2})\s*\/\s*(\d+)/g, '$1$2($3+$4/$5)').replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\s+(?=\d{3}(\D|$))/g, '$1');
}

/** null when it is not an expression. */
export function parse(input: string): Node | null {
  const s = clean(input).replace(/\s+/g, ' ').trim();
  let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  const eat = (c: string) => { ws(); if (s.startsWith(c, i)) { i += c.length; return true; } return false; };
  const fail = () => { throw new Error('parse'); };
  const sum = (): Node => {
    let a = product();
    for (;;) { if (eat('+')) a = { t: '+', a, b: product() }; else if (eat('-')) a = { t: '-', a, b: product() }; else return a; }
  };
  const starts = () => { ws(); return i < s.length && /[\d(a-zA-Z|]/.test(s[i]) && !(s[i] === '|' && inAbs); };
  let inAbs = false;
  const product = (): Node => {
    let a = unary();
    for (;;) {
      if (eat('*')) a = { t: '*', a, b: unary() }; else if (eat('/')) a = { t: '/', a, b: unary() };
      else if (starts()) a = { t: '*', a, b: power() };
      else return a;
    }
  };
  const unary = (): Node => { if (eat('-')) return { t: 'neg', a: unary() }; if (eat('+')) return unary(); return power(); };
  const power = (): Node => { const a = atom(); if (eat('^')) return { t: '^', a, b: unary() }; return a; };
  const atom = (): Node => {
    ws();
    const num = /^\d+(\.\d+)?/.exec(s.slice(i));
    if (num) { i += num[0].length; return { t: 'n', v: Number(num[0]) }; }
    if (eat('(')) { const was = inAbs; inAbs = false; const a = sum(); inAbs = was; if (!eat(')')) fail(); return a; }
    if (eat('|')) { inAbs = true; const a = sum(); inAbs = false; if (!eat('|')) fail(); return { t: 'abs', a }; }
    for (const f of FN) if (s.startsWith(f, i)) { i += f.length; return { t: f, a: power() }; }
    if (s.startsWith('pi', i)) { i += 2; return { t: 'n', v: Math.PI }; }
    const letter = /^[a-zA-Z]/.exec(s.slice(i));
    if (letter) { i++; return { t: 'v', name: letter[0] }; }
    return fail() as never;
  };
  try { const n = sum(); ws(); return i === s.length && s ? n : null; } catch { return null; }
}

export function value(n: Node, at: Record<string, number> = {}): number {
  switch (n.t) {
    case 'n': return n.v;
    case 'v': return at[n.name] ?? NaN;
    case 'neg': return -value(n.a, at);
    case 'sqrt': return Math.sqrt(value(n.a, at));
    case 'cbrt': return Math.cbrt(value(n.a, at));
    case 'abs': return Math.abs(value(n.a, at));
    case 'sin': return Math.sin((value(n.a, at) * Math.PI) / 180);
    case 'cos': return Math.cos((value(n.a, at) * Math.PI) / 180);
    case 'tan': return Math.tan((value(n.a, at) * Math.PI) / 180);
    case 'cot': return 1 / Math.tan((value(n.a, at) * Math.PI) / 180);
    default: { const [a, b] = [value(n.a, at), value(n.b, at)]; return n.t === '+' ? a + b : n.t === '-' ? a - b : n.t === '*' ? a * b : n.t === '/' ? a / b : a ** b; }
  }
}
export function names(n: Node, into = new Set<string>()): Set<string> {
  if (n.t === 'v') into.add(n.name);
  if ('a' in n) names(n.a, into);
  if ('b' in n) names(n.b, into);
  return into;
}
export const near = (a: number, b: number, tol = 0) => Number.isFinite(a) && Math.abs(a - b) <= Math.max(tol, 1e-9 * Math.max(1, Math.abs(b))) + 1e-12;

/** Same value wherever both exist. */
export function equal(a: Node, b: Node): boolean {
  const vars = [...new Set([...names(a), ...names(b)])];
  if (!vars.length) return near(value(a), value(b));
  let seen = 0;
  for (let k = 0; k < 60 && seen < 12; k++) {
    // Half of the points are positive, so that roots exist.
    const at = Object.fromEntries(vars.map((v, j) => [v, (k % 2 ? 1 : -1) * (0.37 + ((k * 7 + j * 13) % 29) * 0.413) + (k % 2 ? 0 : 0.11 * j)]));
    const [x, y] = [value(a, at), value(b, at)];
    if (!Number.isFinite(x) && !Number.isFinite(y)) continue;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (Math.abs(x - y) > 1e-7 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
    seen++;
  }
  return seen >= 4;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const whole = (n: Node): number | null => (n.t === 'n' && Number.isInteger(n.v) ? n.v : n.t === 'neg' ? (whole(n.a) === null ? null : -whole(n.a)!) : null);
/** A top-level product of at least two factors that hold a letter, or a power of one; a number in front is fine. */
const factors = (n: Node): Node[] => (n.t === '*' ? [...factors(n.a), ...factors(n.b)] : n.t === 'neg' ? factors(n.a) : n.t === '/' && !names(n.b).size ? factors(n.a) : [n]);
/** How many factors with letters, x³ counted as three. */
export const pieces = (n: Node): number => factors(n).filter((x) => names(x).size).reduce((k, x) => k + (x.t === '^' && x.b.t === 'n' && Number.isInteger(x.b.v) && x.b.v > 0 ? x.b.v * Math.max(1, pieces(x.a)) : 1), 0);
const isSum = (n: Node): boolean => n.t === '+' || n.t === '-' || (n.t === 'neg' && isSum(n.a));
export function hasForm(n: Node, form: 'lowest' | 'product' | 'expanded'): boolean {
  if (form === 'lowest') {
    const f = n.t === 'neg' ? n.a : n;
    if (f.t !== '/') return true;
    const [p, q] = [whole(f.a), whole(f.b)];
    return p === null || q === null || (gcd(p, q) === 1 && Math.abs(q) !== 1);
  }
  if (form === 'product') { const l = factors(n); return !isSum(n) && (l.filter((x) => names(x).size).length > 1 || l.some((x) => x.t === '^' && names(x).size > 0)); }
  return !open(n);
}
/** Brackets that can still be multiplied out. */
function open(x: Node): boolean { return (x.t === '*' && (isSum(x.a) || isSum(x.b))) || (x.t === '^' && isSum(x.a)) || ('a' in x && open(x.a)) || ('b' in x && open(x.b)); }
export const terms = (n: Node): number => (n.t === '+' || n.t === '-' ? terms(n.a) + terms(n.b) : n.t === 'neg' ? terms(n.a) : 1);
const overLetters = (n: Node): boolean => (n.t === '/' && names(n.b).size > 0) || ('a' in n && overLetters(n.a)) || ('b' in n && overLetters(n.b));
const size = (n: Node): number => 1 + ('a' in n ? size(n.a) : 0) + ('b' in n ? size(n.b) : 0);
/** An answer with letters below the line that is far longer than it has to be is the question written once more. */
export const copied = (got: Node, want: Node) => overLetters(want) && size(got) > 1.7 * size(want) + 4;
/** Right in value, but like terms are not put together yet (for example the question copied as it is). */
export const loose = (got: Node, want: Node) => names(want).size > 0 && !open(want) && !overLetters(want) && (terms(got) > terms(want) || (open(got) && terms(got) + 1 > terms(want) && got.t !== '*' && got.t !== '^'));
