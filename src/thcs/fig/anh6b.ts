/** Shared by the English chapters A6.5 and A6.6: the mouth seen from the side, facing left. */
import { arrow, circ, path, poly, seg, svg, text } from './base';
import type { Svg } from '../types';

export type MouthShape = 't' | 'd' | 's' | 'sh';
const TONGUE: Record<MouthShape, string> = {
  t: 'M62 122Q44 90 47 60Q50 51 58 56Q78 80 108 70Q142 66 150 122Z',
  d: 'M62 122Q44 90 47 60Q50 51 58 56Q78 80 108 70Q142 66 150 122Z',
  s: 'M62 122Q46 92 49 68Q52 60 62 62Q84 72 110 66Q142 64 150 122Z',
  sh: 'M66 122Q60 92 66 64Q72 46 86 42Q116 46 132 72Q146 92 150 122Z',
};
/** One head: lips, teeth, the roof of the mouth, the tongue, the air, and waves at the throat when the voice is on. */
const head = (x: number, s: MouthShape) => {
  const lip = s === 'sh' ? 13 : 22; const stop = s === 't' || s === 'd';
  return `<g transform="translate(${x} 0)">${[
    path(TONGUE[s], 'l3 p3'), path('M42 48Q54 48 60 38Q78 20 108 22Q146 26 160 62V124', 'l1 thick'), poly([[33, 48], [43, 48], [38, 66]], 'l1 f0'), poly([[36, 98], [46, 98], [41, 80]], 'l1 f0'),
    circ([lip, 54], 9, 'l3 p3'), circ([lip + 2, 90], 9, 'l3 p3'), path(`M${lip} 45Q${lip - 10} 38 ${lip - 9} 30Q${lip - 2} 20 ${lip + 6} 8`, 'l1'),
    stop ? '' : s === 's' ? path('M100 50Q74 50 60 52', 'l2') + arrow([46, 73], [4, 73], 'l2') : path('M124 46Q104 32 82 34', 'l2') + arrow([54, 73], [0, 73], 'l2'),
    s === 't' ? arrow([26, 73], [0, 73], 'l2 thick', 11) : '', s === 'd' ? [0, 9, 18].map((k) => path(`M${168 + k} 92q6 6 0 12t0 12`, 'l5')).join('') : seg([170, 104], [186, 104], 'soft'),
  ].join('')}</g>`;
};
/** Two heads side by side with a line of text and example words under each. */
export const mouthPair = (alt: string, a: [MouthShape, string, string], b: [MouthShape, string, string]): Svg => svg(430, 176, alt, head(10, a[0]), head(228, b[0]), ...[a, b].flatMap(([, note, words], i) => [text([105 + i * 218, 146], note, { size: 14, cls: i ? 't2' : 't3' }), text([105 + i * 218, 167], words, { size: 14 })]));
