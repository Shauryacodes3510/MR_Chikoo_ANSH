import Link from "next/link";
import { formatDate, getAuthor, type ContentMeta, type Heading, type Source } from "@/lib/content";
import { BRAND } from "@/lib/site";

/** Visible "Last updated" + reading time (+ reviewer) line. */
export function ArticleMeta({ entry, label = "Last updated" }: { entry: ContentMeta; label?: string }) {
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
      <span>
        {label} <time dateTime={entry.updated} className="font-semibold text-slate-700">{formatDate(entry.updated)}</time>
      </span>
      <span aria-hidden="true">·</span>
      <span>{entry.readingMinutes} min read</span>
      {entry.reviewedBy && (
        <>
          <span aria-hidden="true">·</span>
          <span>Reviewed by {entry.reviewedBy}</span>
        </>
      )}
    </p>
  );
}

export function AuthorBox({ authorKey }: { authorKey: string }) {
  const a = getAuthor(authorKey);
  // Until content/authors.json is filled in (TODO(ansh)), show the team instead of placeholder text.
  const name = a.isComplete ? a.name : `${BRAND.name} Team`;
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="my-8 flex items-start gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 font-extrabold text-white">
        {initials}
      </div>
      <div className="text-sm">
        <p className="text-slate-500">Written by</p>
        <p className="font-bold text-slate-900">
          <Link href="/about#team" className="hover:text-blue-600">{name}</Link>
          {a.isComplete && a.role && <span className="font-normal text-slate-500"> · {a.role}</span>}
        </p>
        {a.isComplete && a.bio && <p className="mt-1 leading-relaxed text-slate-600">{a.bio}</p>}
        {a.isComplete && a.links.length > 0 && (
          <p className="mt-2 flex gap-3">
            {a.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener me" className="font-semibold text-blue-600 hover:underline">
                {l.label}
              </a>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}

export function TableOfContents({ headings, hasFaq }: { headings: Heading[]; hasFaq?: boolean }) {
  if (headings.length < 2 && !hasFaq) return null;
  return (
    <nav aria-label="Table of contents" className="my-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="mb-3 font-heading font-extrabold text-slate-900">In this article</p>
      <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-600 marker:text-blue-600">
        {headings.map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`} className="hover:text-blue-600 hover:underline">{h.text}</a>
          </li>
        ))}
        {hasFaq && (
          <li>
            <a href="#faq" className="hover:text-blue-600 hover:underline">Frequently asked questions</a>
          </li>
        )}
      </ol>
    </nav>
  );
}

export function Sources({ sources }: { sources: Source[] }) {
  if (!sources.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-heading mb-3 text-xl font-extrabold text-slate-900">Sources</h2>
      <ul className="list-disc space-y-1.5 pl-6 text-sm text-slate-600">
        {sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener" className="text-blue-600 hover:underline">{s.title}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ContentCard({ entry, eyebrow }: { entry: ContentMeta; eyebrow?: string }) {
  return (
    <Link
      href={entry.path}
      className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
    >
      {eyebrow && <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-blue-600">{eyebrow}</p>}
      <h3 className="font-heading text-lg font-extrabold text-slate-900 group-hover:text-blue-700">{entry.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{entry.description}</p>
      <p className="mt-4 text-xs text-slate-500">
        Updated <time dateTime={entry.updated}>{formatDate(entry.updated)}</time>
        {entry.draft && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-800">DRAFT</span>}
      </p>
    </Link>
  );
}

export function RelatedList({ title, entries }: { title: string; entries: ContentMeta[] }) {
  if (!entries.length) return null;
  return (
    <section className="mt-14">
      <h2 className="font-heading mb-5 text-2xl font-extrabold text-slate-900">{title}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {entries.map((e) => (
          <ContentCard key={e.path} entry={e} />
        ))}
      </div>
    </section>
  );
}

export function DraftBanner({ draft }: { draft: boolean }) {
  if (!draft) return null;
  return (
    <p className="mb-6 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-bold text-amber-900">
      DRAFT — visible in dev only. Not built or listed in production until `draft: true` is removed.
    </p>
  );
}

/** Page container + header block used by hub pages. */
export function HubHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <header className="mb-10 mt-6">
      <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">{intro}</p>
    </header>
  );
}
