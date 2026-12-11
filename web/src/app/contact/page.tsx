import StaticPage, { pageMetadata, webPageSchema } from "@/components/page/StaticPage";
import { getPage } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

const page = getPage("contact");

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <StaticPage
      page={page}
      schemas={[webPageSchema(page, "ContactPage", { about: { "@id": `${SITE_URL}/#organization` } })]}
    />
  );
}
