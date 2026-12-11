import StaticPage, { pageMetadata, webPageSchema } from "@/components/page/StaticPage";
import { getPage } from "@/lib/content";

const page = getPage("learn-ai");

export const metadata = pageMetadata(page);

export default function Page() {
  return <StaticPage page={page} schemas={[webPageSchema(page)]} />;
}
