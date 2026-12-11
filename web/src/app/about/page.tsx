import StaticPage, { pageMetadata, webPageSchema } from "@/components/page/StaticPage";
import { getPage } from "@/lib/content";
import { APP_URL, BRAND, PLAY_URL, SITE_URL, SOCIAL_LINKS } from "@/lib/site";

const page = getPage("about");

export const metadata = pageMetadata(page);

const ORG_ID = `${SITE_URL}/#organization`;

/** Same @id as the site-wide Organization in app/layout.tsx, so both merge into one entity. */
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: BRAND.name,
  alternateName: ["Mr.Chikoo", "Mr.Chikoo - Learn AI"],
  url: SITE_URL,
  logo: BRAND.logo,
  description: BRAND.oneLiner,
  email: BRAND.email,
  address: { "@type": "PostalAddress", addressCountry: BRAND.country },
  sameAs: SOCIAL_LINKS,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: BRAND.email,
    hoursAvailable: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "18:00",
    },
  },
  owns: {
    "@type": "MobileApplication",
    name: BRAND.appName,
    operatingSystem: "ANDROID",
    applicationCategory: "EducationalApplication",
    downloadUrl: PLAY_URL,
    installUrl: APP_URL,
  },
  // TODO(ansh): add founder (Person with name, jobTitle, sameAs LinkedIn) + foundingDate +
  // foundingLocation + legalName once confirmed. Don't invent them.
};

export default function Page() {
  return (
    <StaticPage
      page={page}
      schemas={[webPageSchema(page, "AboutPage", { about: { "@id": ORG_ID }, mainEntity: { "@id": ORG_ID } }), organizationSchema]}
    />
  );
}
