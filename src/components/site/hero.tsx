import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "./magnetic";
import { ScrollCue } from "./scroll-cue";
import { PhotoReel } from "./photo-reel";
import { HeroBackdrop } from "./hero-backdrop";
import { HeroSocials } from "./hero-socials";
import { withBlur } from "@/lib/blur";
import { getSiteContent } from "@/lib/site-content";

/**
 * Homepage hero, to the spec in Nkrabea's brief: the photography, the logo
 * and tagline together, one plain line saying what we do and who we serve,
 * three calls to action, and one credibility marker.
 *
 * The photograph is the whole background and the words are centred on it.
 * <HeroBackdrop> supplies the layers that let cream text sit on any picture
 * at AA, and the reel behind them crossfades through three of Nkrabea's own
 * stills.
 *
 * The entrance is CSS keyframes, never GSAP, so the hero paints immediately
 * and is never blank while JavaScript loads. Everything below the fold is
 * ScrollTrigger.
 *
 * The credibility marker is the registration, because that is the strongest
 * claim currently evidenced. The GES partnership and the PWD unemployment
 * figure both sit in NEEDS_EVIDENCE until Nkrabea supplies a source.
 */
export async function Hero() {
  const { org, homeHero, text } = await getSiteContent();
  const t = text.homePage;
  const head = homeHero.headline.split(" ").filter(Boolean);
  const words = [...head, ...homeHero.highlight.split(" ").filter(Boolean)];
  const headWords = head.length;
  return (
    <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-band text-band-foreground">
      <HeroBackdrop>
        <PhotoReel photos={homeHero.reel.map(withBlur)} priority />
      </HeroBackdrop>

      <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 pb-32 pt-32 text-center sm:px-6 lg:pb-36 lg:pt-40">
        <h1 className="hero-title font-display text-hero">
          {words.map((word, i) => (
            <span key={`${word}-${i}`}>
              <span
                className={`hero-word${i >= headWords ? " text-accent" : ""}`}
                style={{ animationDelay: `${0.05 + i * 0.07}s` }}
              >
                {word}
              </span>
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>

        <p className="hero-rise hero-rise-2 mt-6 max-w-2xl text-lede text-band-foreground/90">
          {homeHero.lead}
        </p>

        <div className="hero-rise hero-rise-4 mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
          <Magnetic>
            <Button
              asChild
              size="lg"
              className="group w-full bg-accent text-accent-foreground hover:bg-accent/90 sm:w-auto"
            >
              <Link href="/partner">
                {t.s("heroPrimaryLabel")}
                <ArrowRight
                  className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Button>
          </Magnetic>

          <Magnetic>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full border-band-foreground/50 bg-transparent text-band-foreground hover:bg-band-foreground/10 hover:text-band-foreground sm:w-auto"
            >
              <Link href="/get-involved">{t.s("heroSecondaryLabel")}</Link>
            </Button>
          </Magnetic>

          <Button
            asChild
            size="lg"
            variant="ghost"
            className="w-full text-band-foreground/85 hover:bg-band-foreground/10 hover:text-band-foreground sm:w-auto"
          >
            <Link href="/programmes">{t.s("heroTertiaryLabel")}</Link>
          </Button>
        </div>

        <p className="hero-rise hero-rise-4 mt-10 max-w-xl text-sm text-band-foreground/80">
          <span>
            A registered Ghanaian NGO under the {org.registration}, operating
            nationally since {org.incorporated}.
          </span>
        </p>

        <HeroSocials className="hero-rise hero-rise-4 mt-7" />
      </div>

      <ScrollCue />

      <div
        className="woven-edge absolute inset-x-0 bottom-0 z-10"
        aria-hidden="true"
      />
    </section>
  );
}
