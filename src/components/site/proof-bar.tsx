import { getSiteContent } from "@/lib/site-content";

/**
 * Proof bar, koombei-studio-skill Part 4 section 2: credibility immediately
 * below the hero, on the accent colour.
 *
 * Deliberately four verifiable facts rather than impact numbers. Nkrabea's
 * figures are programme targets, and a target dressed as an achievement in
 * the most prominent strip on the page is exactly the failure this rebuild
 * exists to remove. Registration, incorporation, reach and governance are
 * also what a grant funder actually checks first.
 */
export async function ProofBar() {
  const { org, text } = await getSiteContent();
  // Editable on the Home page in Sanity, under Credibility strip.
  const items = text.homePage.stats("proofItems");
  if (items.length === 0) return null;
  return (
    <section
      aria-label="Registration and governance"
      className="bg-sand text-foreground"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <dl
          className={`grid grid-cols-2 ${
            items.length >= 4 ? "lg:grid-cols-4" : items.length === 3 ? "lg:grid-cols-3" : ""
          }`}
        >
          {items.map((item) => (
            <div
              key={item.label}
              className="px-2 py-6 text-center sm:px-6 lg:py-7"
            >
              <dt className="sr-only">{item.label}</dt>
              <dd>
                <span className="block font-display text-2xl leading-none tracking-tight text-foreground sm:text-3xl">
                  {item.value}
                </span>
                <span className="mt-2 block text-sm leading-snug text-muted-foreground">
                  {item.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="sr-only">
          {org.legalName} is a registered Ghanaian non-governmental
          organisation, incorporated on {org.incorporated} under the{" "}
          {org.registration}, operating nationally.
        </p>
      </div>
    </section>
  );
}
