// Some lessons are saved with plain string lists, but these exercises render/grade {id, text, ...}
// objects. Convert on load so options/steps are not blank and answers are graded correctly.
export const normalizeChallengeShape = (c: any) => {
  if (!c) return c;
  if (c.type === 'c16_eliminate_wrong' && Array.isArray(c.options) && c.options.some((o: any) => typeof o === 'string')) {
    const answer = String(c.correctAnswer ?? '').trim().toLowerCase();
    return {
      ...c,
      options: c.options.map((o: any, i: number) =>
        typeof o === 'string'
          ? { id: `opt_${i}`, text: o, isCorrect: o.trim().toLowerCase() === answer }
          : o
      )
    };
  }
  if (c.type === 'c7_sequence_builder' && Array.isArray(c.steps) && c.steps.some((st: any) => typeof st === 'string')) {
    return { ...c, steps: c.steps.map((st: any) => (typeof st === 'string' ? { id: st, text: st } : st)) };
  }
  if (c.type === 'c6_timeline_sort') {
    return normalizeTimelineSort(c);
  }
  return c;
};

// c6_timeline_sort is authored as `items: string[]` + `correctOrder: number[]` (indexes into items),
// but SortSequence renders `steps` and grading compares step ids with `correctOrder`. Build id'd steps,
// map the order to those ids, and shuffle so the list doesn't start already solved.
export const normalizeTimelineSort = (c: any) => {
  const source: any[] = Array.isArray(c.steps) && c.steps.length > 0 ? c.steps : Array.isArray(c.items) ? c.items : [];
  if (source.length === 0) return c;
  const steps = source.map((st: any, i: number) =>
    typeof st === 'string'
      ? { id: `step_${i}`, text: st }
      : { id: st?.id || `step_${i}`, text: st?.text || st?.title || String(st ?? '') }
  );
  const rawOrder: any[] = Array.isArray(c.correctOrder) && c.correctOrder.length === steps.length
    ? c.correctOrder
    : steps.map((_, i) => i);
  const correctOrder = rawOrder.map((v: any) => {
    if (typeof v === 'number') return steps[v]?.id;
    const byId = steps.find(st => st.id === v);
    if (byId) return byId.id;
    const byText = steps.find(st => st.text === v);
    return byText ? byText.id : String(v);
  });
  const shuffled = [...steps];
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.length < 2 || shuffled.some((st, i) => st.id !== correctOrder[i])) break;
  }
  return { ...c, steps: shuffled, correctOrder };
};
