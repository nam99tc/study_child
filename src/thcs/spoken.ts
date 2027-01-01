/** A long passage is read sentence by sentence, so that questions with changing details share their recordings. */
export function spoken(list: string[]): string[] {
  return list.flatMap((t) => {
    if (t.length < 90) return [t];
    const out: string[] = [];
    for (const m of t.match(/[^.?!]+[.?!]+["']?\s*|[^.?!]+$/g) ?? [t]) {
      const last = out[out.length - 1];
      if (last && (/\b(Mr|Mrs|Ms|Dr|St|a\.m|p\.m|a|p|No|vs|e\.g|i\.e)\.\s*$/.test(last) || !/\s$/.test(last) || !/^["'A-Z0-9]/.test(m))) out[out.length - 1] += m; else out.push(m);
    }
    return out.map((x) => x.trim()).filter(Boolean);
  });
}
