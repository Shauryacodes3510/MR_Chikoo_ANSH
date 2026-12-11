/**
 * Server component that prints JSON-LD structured data.
 * Pass one schema object or an array of them.
 * Never add AggregateRating / Review unless real reviews are shown on the page.
 */
type JsonLdObject = Record<string, unknown>;

export default function JsonLd({ data }: { data: JsonLdObject | JsonLdObject[] }) {
  // Escape "<" so a value can never close the script tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
