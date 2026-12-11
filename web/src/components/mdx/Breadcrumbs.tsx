import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbSchema, type Crumb } from "./schema";

/**
 * Visible breadcrumb trail + BreadcrumbList JSON-LD.
 * "Home" is added automatically; the last crumb is the current page (no path needed).
 */
export default function Breadcrumbs({
  items,
  currentPath,
}: {
  items: Crumb[];
  currentPath: string;
}) {
  const all: Crumb[] = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((c, i) => {
            const last = i === all.length - 1;
            return (
              <li key={`${c.name}-${i}`} className="flex items-center gap-1.5">
                {c.path && !last ? (
                  <Link href={c.path} className="hover:text-blue-600 hover:underline">
                    {c.name}
                  </Link>
                ) : (
                  <span aria-current={last ? "page" : undefined} className="text-slate-700 font-medium line-clamp-1">
                    {c.name}
                  </span>
                )}
                {!last && <span aria-hidden="true" className="text-slate-300">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(items, currentPath)} />
    </>
  );
}
