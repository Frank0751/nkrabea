/**
 * The layers that turn a photograph into a hero background that can carry
 * cream text anywhere on it.
 *
 * Bottom to top:
 *   the photograph (passed in, so the homepage can use the reel)
 *   .hero-wash   ink at 35% in multiply, which tints the picture towards
 *                the band without flattening it
 *   .hero-veil   a flat ink scrim at 60%, so cream text holds at AA on any
 *                photograph (5.5:1 over pure white)
 */
export function HeroBackdrop({ children }: { children?: React.ReactNode }) {
  return (
    <>
      {children && <div className="absolute inset-0 -z-10">{children}</div>}
      <div className="hero-wash absolute inset-0 -z-10" aria-hidden="true" />
      <div className="hero-veil absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="grain-overlay absolute inset-0 -z-10 opacity-50"
        aria-hidden="true"
      />
    </>
  );
}
