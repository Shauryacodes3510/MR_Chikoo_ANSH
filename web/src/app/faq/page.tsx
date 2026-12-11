import GroupedFaq from "@/components/page/GroupedFaq";
import StaticPage, { pageMetadata, webPageSchema } from "@/components/page/StaticPage";
import { getFaqHubGroups } from "@/components/page/faqGroups";
import { getPage } from "@/lib/content";

const page = getPage("faq");

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <StaticPage
      page={page}
      faqs={[]}
      afterBody={<GroupedFaq groups={getFaqHubGroups()} />}
      schemas={[webPageSchema(page)]}
    />
  );
}
