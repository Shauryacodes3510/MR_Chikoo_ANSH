// Some lessons are saved with plain string lists, but these exercises render/grade {id, text, ...}
// objects. Convert on load so options/steps are not blank and answers are graded correctly.
export const normalizeChallengeShape = (c: any) => {
  if (!c) return c;
  return shuffleChoiceOptions(normalizeShape(c));
};

// Choice questions are authored with the right answer first (World 1 and World 2), and the
// renderers show options in stored order, so "always tap A" would pass. Shuffle once per screen
// when the session is built. Grading compares option text (or c16 isCorrect flags), never the
// position, so a shuffled order grades the same.
const SHUFFLED_OPTION_TYPES = new Set([
  'c1_multiple_choice', 'c2_fill_in_blank', 'c16_eliminate_wrong', 'tap_right_answer', 'fill_in_blank',
]);

export const shuffleChoiceOptions = (c: any, random: () => number = Math.random) => {
  if (!c || !SHUFFLED_OPTION_TYPES.has(c.type) || !Array.isArray(c.options) || c.options.length < 2) return c;
  const options = [...c.options];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { ...c, options };
};

const normalizeShape = (c: any) => {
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
  if (c.type === 'c5_bucket_sort') {
    return normalizeBucketSort(c);
  }
  if (c.type === 'c3_sentence_builder') {
    return normalizeSentenceBuilder(c);
  }
  return c;
};

// c3_sentence_builder renders chipsCorrect + chipsDistractor and grades chip order against chipsCorrect.
// Some lessons were authored as `options: string[]` + `correctAnswer: "the sentence"`. Derive the chips:
// the sentence's words are the correct chips, any other option words become distractors.
export const normalizeSentenceBuilder = (c: any) => {
  if (Array.isArray(c.chipsCorrect) && c.chipsCorrect.length > 0) return c;
  const sentence = String(c.targetSentence || c.correctAnswer || '').trim();
  if (!sentence) return c;
  const chipsCorrect = sentence.split(/\s+/);
  const remaining = [...chipsCorrect];
  const chipsDistractor: string[] = [];
  for (const o of Array.isArray(c.options) ? c.options : []) {
    const idx = remaining.indexOf(String(o));
    if (idx >= 0) remaining.splice(idx, 1);
    else chipsDistractor.push(String(o));
  }
  return { ...c, targetSentence: sentence, chipsCorrect, chipsDistractor: c.chipsDistractor || chipsDistractor };
};

// c5_bucket_sort renders buckets as {id, label} and grades item.correct_bucket === bucket id.
// Content is also authored with string buckets and items carrying `correctBucket` (a bucket id or
// its label). Convert both to the renderer's shape. Items with no bucket stay ungradable (fix the data).
export const normalizeBucketSort = (c: any) => {
  if (!Array.isArray(c.buckets) || !Array.isArray(c.items)) return c;
  const buckets = c.buckets.map((b: any, i: number) =>
    typeof b === 'string'
      ? { id: b, label: b }
      : { ...b, id: b?.id || b?.label || b?.name || `bucket_${i}`, label: b?.label || b?.name || b?.title || b?.id || '' }
  );
  const key = (v: any) => String(v ?? '').trim().toLowerCase();
  const toBucketId = (v: any) => {
    const k = key(v);
    if (!k) return '';
    const hit = buckets.find((b: any) => key(b.id) === k) || buckets.find((b: any) => key(b.label) === k);
    return hit ? hit.id : String(v);
  };
  const items = c.items.map((it: any, i: number) =>
    typeof it === 'string'
      ? { id: `item_${i}`, text: it, correct_bucket: '' }
      : {
          ...it,
          id: it?.id || `item_${i}`,
          text: it?.text || it?.label || '',
          correct_bucket: toBucketId(it?.correct_bucket ?? it?.correctBucket ?? it?.bucket),
        }
  );
  return { ...c, buckets, items };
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
