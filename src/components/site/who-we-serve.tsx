import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal, RevealGroup } from "./reveal";
import { PhotoFigure } from "./photo";
import { getSiteContent } from "@/lib/site-content";

/**
 * Who we serve: Nkrabea's brief names four audiences and asks that the site
 * visibly serve each rather than reading as one generic NGO homepage.
 *
 * On a wide screen the four photographs sit side by side as an image
 * accordion. The panel under the pointer, or holding keyboard focus, widens
 * and opens its words; the title stays on a solid ink panel so it reads on
 * any picture. On a phone or tablet each audience is an ordinary stacked
 * entry with everything showing, so nothing depends on hover.
 *
 * Editable on the Home page in Sanity, under Who we serve. The same list
 * appears on the Partner page.
 */
export async function WhoWeServe() {
  const { text } = await getSiteContent();
  const t = text.homePage;
  const groups = t.cards("audiences");
  if (groups.length === 0) return null;

  return (
    <section data-rhythm-node className="bg-sand py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-section text-foreground">
            {t.s("audiencesTitle")}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            {t.s("audiencesIntro")}
          </p>
        </Reveal>

        <RevealGroup className="mt-12 grid gap-10 sm:grid-cols-2 lg:flex lg:h-[34rem] lg:gap-4">
          {groups.map((group, i) => (
            <article
              key={`${group.title}-${i}`}
              className="group/panel relative flex h-full flex-col lg:flex-1 lg:basis-0 lg:overflow-hidden lg:rounded-lg lg:transition-[flex-grow] lg:duration-300 lg:ease-out lg:hover:flex-[2.4] lg:focus-within:flex-[2.4]"
            >
              {group.photo && (
                <div className="overflow-hidden rounded-lg lg:absolute lg:inset-0 lg:rounded-none">
                  <PhotoFigure
                    photo={group.photo}
                    ratio="4/3"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw"
                    bare
                    className="lg:h-full lg:[&>div]:h-full lg:[&>div]:!aspect-auto"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col pt-5 lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex-none lg:bg-band lg:px-6 lg:pb-6 lg:pt-5 lg:text-band-foreground">
                <h3 className="font-display text-lg leading-snug text-foreground lg:text-band-foreground">
                  {group.title}
                </h3>
                <div className="mt-3 flex flex-1 flex-col lg:mt-0 lg:grid lg:grid-rows-[0fr] lg:opacity-0 lg:transition-[grid-template-rows,opacity] lg:duration-300 lg:ease-out lg:group-hover/panel:grid-rows-[1fr] lg:group-hover/panel:opacity-100 lg:group-focus-within/panel:grid-rows-[1fr] lg:group-focus-within/panel:opacity-100">
                  <div className="flex flex-1 flex-col lg:overflow-hidden">
                    <p className="text-sm leading-relaxed text-muted-foreground lg:mt-3 lg:text-band-foreground/85">
                      {group.body}
                    </p>
                    {group.link && group.linkLabel && (
                      <Link
                        href={group.link}
                        className="group mt-auto inline-flex items-center pb-1 pt-6 text-sm font-semibold text-primary underline-offset-4 hover:underline lg:text-accent"
                      >
                        {group.linkLabel}
                        <ArrowRight
                          className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
