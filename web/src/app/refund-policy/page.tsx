import StaticPage, { pageMetadata, webPageSchema } from "@/components/page/StaticPage";
import { getPage } from "@/lib/content";

const page = getPage("refund-policy");

export const metadata = pageMetadata(page);

export default function Page() {
  return <StaticPage page={page} schemas={[webPageSchema(page)]} />;
}
