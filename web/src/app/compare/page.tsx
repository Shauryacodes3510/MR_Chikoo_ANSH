import SiteChrome from "@/components/mdx/SiteChrome";
import Breadcrumbs from "@/components/mdx/Breadcrumbs";
import { ContentCard, HubHeader } from "@/components/mdx/ArticleParts";
import { getAllContent } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Mr Chikoo vs Other AI Learning Apps: Fair Comparisons",
  description:
    "Honest, side-by-side comparisons of Mr Chikoo with other AI and coding platforms for students: format, price, certificate and who each one suits best.",
  path: "/compare",
});

export default function CompareIndex() {
  const pages = getAllContent("compare");
  return (
    <SiteChrome campaign="compare">
      <div className="mx-auto max-w-6xl px-5 pt-8 md:px-8">
        <Breadcrumbs items={[{ name: "Compare" }]} currentPath="/compare" />
        <HubHeader
          title="Compare Mr Chikoo"
          intro="Fair comparisons with other ways to learn AI. We make Mr Chikoo, so we only use facts from each platform's own website, show the date we checked, and say when the other option is the better pick."
        />
        {pages.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {pages.map((p) => (
              <ContentCard key={p.slug} entry={p} />
            ))}
          </div>
        ) : (
          <p className="text-slate-600">Comparisons are being fact-checked and will be published soon.</p>
        )}
      </div>
    </SiteChrome>
  );
}
