import { HOME_FAQS } from "@/data/faqs";
import { getPage } from "@/lib/content";
import type { FaqGroup } from "./GroupedFaq";

/**
 * Groups shown on /faq (and in llms-full.txt): the home page FAQ first
 * (web/src/data/faqs.ts), then the grouped FAQs from content/pages/faq.mdx.
 * Questions are de-duplicated by text, so the FAQPage schema has no repeats.
 */
export function getFaqHubGroups(): FaqGroup[] {
  const seen = new Set<string>();
  const key = (q: string) => q.trim().toLowerCase();
  const groups: FaqGroup[] = [];
  const push = (title: string, q: string, a: string) => {
    if (seen.has(key(q))) return;
    seen.add(key(q));
    let g = groups.find((x) => x.title === title);
    if (!g) groups.push((g = { title, items: [] }));
    g.items.push({ q, a });
  };
  for (const f of HOME_FAQS) push("Quick answers", f.q, f.a);
  for (const f of getPage("faq").faqs) push(f.group ?? "More questions", f.q, f.a);
  return groups;
}
