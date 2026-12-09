import Image from "next/image";
import type { ReactNode } from "react";

/** TL;DR box — the 40–60 word direct answer answer engines quote. */
export function TLDR({ children, label = "TL;DR" }: { children: ReactNode; label?: string }) {
  return (
    <div className="my-8 rounded-3xl border-2 border-blue-100 bg-blue-50/70 p-6 md:p-7">
      <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-blue-600">{label}</p>
      <div className="text-lg leading-relaxed text-slate-800 [&>p]:m-0">{children}</div>
    </div>
  );
}

/** Wrap a markdown bullet list (leave a blank line after the opening tag). */
export function KeyTakeaways({ children, title = "Key takeaways" }: { children: ReactNode; title?: string }) {
  return (
    <div className="my-8 rounded-3xl border border-slate-200 bg-white p-6 md:p-7 shadow-sm">
      <p className="mb-3 font-heading text-lg font-extrabold text-slate-900">{title}</p>
      <div className="text-slate-700 [&_ul]:my-0 [&_ul]:space-y-2">{children}</div>
    </div>
  );
}

/** "Chikoo analogy" card. */
export function Analogy({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="my-8 rounded-3xl border border-amber-200 bg-amber-50 p-6 md:p-7">
      <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-amber-700">
        Chikoo analogy{title ? ` · ${title}` : ""}
      </p>
      <div className="text-slate-800 leading-relaxed [&>p:last-child]:mb-0">{children}</div>
    </div>
  );
}

/**
 * Wrap a markdown table. `checkedOn` (YYYY-MM-DD or text) + `source` show when
 * competitor facts were last checked and where they came from.
 */
export function ComparisonTable({
  children,
  caption,
  checkedOn,
  source,
}: {
  children: ReactNode;
  caption?: string;
  checkedOn?: string;
  source?: string;
}) {
  return (
    <figure className="my-8">
      {caption && <figcaption className="mb-3 font-heading font-extrabold text-slate-900">{caption}</figcaption>}
      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm [&_table]:my-0 [&_table]:border-0">
        {children}
      </div>
      {(checkedOn || source) && (
        <p className="mt-2 text-xs text-slate-500">
          {checkedOn && <>Checked on {checkedOn}. </>}
          {source && (
            <>
              Source:{" "}
              {/^https?:\/\//.test(source) ? (
                <a href={source} rel="nofollow noopener" target="_blank" className="underline">
                  {source}
                </a>
              ) : (
                source
              )}
            </>
          )}
        </p>
      )}
    </figure>
  );
}

/** Mascot callout in Chikoo's voice. */
export function ChikooSays({ children }: { children: ReactNode }) {
  return (
    <div className="my-8 flex items-start gap-4">
      <Image
        src="/assets/mascot-mini.webp"
        alt="Mr Chikoo mascot"
        width={56}
        height={56}
        className="h-14 w-14 shrink-0 rounded-full bg-blue-50 object-contain p-1"
      />
      <div className="relative rounded-3xl rounded-tl-md border border-blue-100 bg-white p-5 shadow-sm">
        <p className="mb-1 text-xs font-extrabold uppercase tracking-widest text-blue-600">Chikoo says</p>
        <div className="text-slate-800 leading-relaxed [&>p:last-child]:mb-0">{children}</div>
      </div>
    </div>
  );
}
