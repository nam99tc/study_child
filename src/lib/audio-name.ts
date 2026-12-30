/** Stable file name for a spoken line, shared by the generator and the app. */
export function audioName(lang: 'en' | 'vi', text: string): string {
  let h = 5381;
  for (const c of text) h = ((h * 33) ^ c.codePointAt(0)!) >>> 0;
  const slug = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32);
  return `${lang}-${slug}-${h.toString(36)}.mp3`;
}
