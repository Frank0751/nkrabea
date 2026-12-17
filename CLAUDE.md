# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Official website for **Nkrabea Culture and Arts Ensemble LBG**, a registered
Ghanaian NGO (Companies Act 2019, Act 992; incorporated 14 May 2021) based in
Adentan Municipal, Greater Accra. The organisation uses culture and the
creative arts as tools for socio-economic development, with a particular
commitment to Ghana's most marginalised communities.

It is **not** a performance-booking company. An earlier prototype framed it as
a dance and drumming ensemble selling performances, founded 1995. Nkrabea's own
organisational profile does not support that framing. See "Content rules" below.

Next.js 16 App Router + TypeScript + Tailwind CSS 4 + shadcn/ui + GSAP 3.

## Essential commands

```bash
npm install           # install deps (bun is not used; there is no bun.lock)
cp .env.example .env  # every variable is optional; see .env.example
npm run dev           # dev server on :3000
npm run check         # lint, typecheck and WCAG contrast
npm run check:contrast # palette contrast only
npm run images:blur   # regenerate inline placeholders after adding photographs
npm run images:warm   # pre-generate every Cloudinary size
npm run cms:import    # copy content.ts into Sanity (never overwrites; needs SANITY_API_WRITE_TOKEN)
cd studio && npm run dev     # the Sanity Studio on :3333
cd studio && npm run deploy  # publish the Studio to https://nkrabea.sanity.studio
```

## Content management (Sanity)

Nkrabea edit the site in **Sanity Studio**, hosted free at
https://nkrabea.sanity.studio (project `31l59nsi`, dataset `production`,
public). The Studio is a separate app in `studio/` with its own
`package.json`; the website never imports from it, and it is excluded from
the website's typecheck and lint.

- **Pages read `getSiteContent()`** (`src/lib/site-content.ts`), never the
  content constants directly, for anything editable. One GROQ query, cached by
  React per request and by Next for 60 seconds; every page exports
  `revalidate = 60`, so an edit is live within about a minute.
- **Client components** (header, forms) read contact details and programmes
  through `useOrg()` / `useProgrammes()` from `site-content-context.tsx`,
  filled by the root layout.
- **`content.ts` is the fallback and the import source.** The site shows it
  until the `siteSettings` document exists, and whenever Sanity cannot be
  reached. Once Sanity has content it is the source of truth for every list:
  an empty list in Sanity renders empty, it is not refilled from content.ts.
- `npm run cms:import` copies content.ts into Sanity. It never overwrites:
  singletons use createIfNotExists and collections are skipped once Sanity has
  any document of that type.
- **Editable:** site settings (contact, social accounts, footer sentence),
  every page banner, every section's words, photos, cards, steps, chart values
  and closing call to action, plus programmes (photos, flyer, video, button),
  stories, events (flyer, time, button), press, testimonials and FAQs.
  **Not editable, by design:** the order and layout of sections, the logo,
  and `NEEDS_EVIDENCE`.
- **Page section slots.** `studio/page-text.json` lists every editable slot,
  page by page and section by section, with its kind (toggle, string, text,
  photo, photos, lines, cta, stats, values, steps, cards). The Studio builds
  each page's tabs from it (`studio/schemaTypes/pages.ts`) and the site reads
  it through `PageText` (`src/lib/page-text.ts`): `t.s()`, `t.photo()`,
  `t.cards()` and so on. `src/lib/page-text-defaults.ts` holds the original
  value of every slot. **An empty slot shows its original**, which is how an
  editor reverts; a toggle switches a whole optional section off. To add a
  slot: add it to the JSON, add its default, read it in the page. The build
  throws if any of the three disagree.
- `scripts/sanity-upgrade.ts` fills empty slots in Sanity with the defaults
  (setIfMissing, never overwrites). Run it after adding slots so editors see
  the current words rather than blank fields.
- Videos are links, never uploads: YouTube (played from youtube-nocookie.com
  after a click, `<VideoEmbed>`) or a direct .mp4. Flyers are photos shown
  whole (`fit: "contain"`) by `<FlyerCard>`.
- The Studio uses only Free-plan features. On Free the only roles are
  Administrator and Viewer, so **invite editors as Administrators**; Editors
  are turned into Viewers when the trial ends.
- Photos: uploads come from `cdn.sanity.io` and are sized by the image loader;
  imported photos keep their Cloudinary link in the photo's `url` field. The
  editor's hotspot becomes `Photo.position`. Video never goes into Sanity:
  a story's video is a Cloudinary link in its "In the news" fields.
- Schema rules carry the honesty rules: every figure must have a kind and a
  source, and every photo a description.

## Content rules

**`src/lib/content.ts` is the default content**, and it is organised
around a hard rule: nothing reaches the site that Nkrabea cannot evidence.

- The `CONFIRMED` section comes verbatim from Nkrabea's own organisational
  profile. Edit it only against that document.
- `FIGURES` entries each carry a `kind` of `target`, `achieved` or `fact`, and
  a `source`. A programme target must never be rendered as an accomplishment.
- `NEEDS_EVIDENCE` holds claims that are **not rendered anywhere**: the 1995
  founding date, "40+ dance and drum forms", "12 countries", the GES
  partnership, the PWD unemployment statistic, the press strip, and the
  Adowa/Kete programme detail. Moving an item out of this array requires
  written evidence from Nkrabea, not a judgement call.
- `EVENTS` and `TESTIMONIALS` are intentionally empty; `PRESS` and `STORIES`
  hold only the evidenced Ayawaso North training. Components render honest
  empty states. Do not populate any of them with placeholders.
- `SOCIALS` holds Nkrabea's confirmed accounts. `<SocialLinks>` draws each
  platform's own logo (Simple Icons, CC0, in `social-icons-data.ts`) in its
  own brand colour, in the footer, the mobile menu and on Contact.

## Photography

Photographs come from Nkrabea's own Cloudinary library: cloud `dmyrmlj5z`,
folder `Nkrabea`. `src/lib/cloudinary.ts` builds a delivery URL from the path
that follows `/upload/`, version included, and the custom image loader only
rewrites that one cloud's URLs.

- Delivery is public, so **no Cloudinary key or secret belongs in the repo, in
  Vercel or in the build**. The API key used to list the library lives only in
  the developer's `.env`, which git ignores.
- **Cloudinary serves every size itself.** `next.config.ts` points next/image
  at `src/lib/cloudinary-loader.ts`, which rewrites each request to
  `f_auto,q_auto,c_limit,w_{width}`. Vercel's image optimiser is not in the
  path. After adding a photograph run `npm run images:blur` (regenerates the
  inline placeholders in `src/lib/blur-data.json`, commit it) and
  `npm run images:warm` (generates every derived size once so no visitor pays
  for a cold transformation). `withBlur()` attaches a placeholder in a server
  component; never import the JSON from a client component.
- `HERO_PHOTOS` in `content.ts` holds one photograph per page with its alt
  text attached, so a hero cannot end up carrying someone else's description.
  `<PageHero>` takes a single `photo` prop. Every page currently has one.
- **Never write alt text for a photograph you have not opened.** The first
  version of this file described drummers who were not in the picture.
- No caption carries an event name, place or date, and no person is named,
  until Nkrabea supplies them. Sarah Serwaa Asamoah's portrait on the
  leadership page is the one photograph identified so far.
- Around seventeen of the photographs show identifiable children, published on
  the client's instruction. If Nkrabea withdraws consent for any of them,
  delete the entry rather than reword the caption.

## Architecture conventions

- **Nine routes**, matching the structure Nkrabea asked for: `/`, `/about`,
  `/leadership`, `/programmes`, `/impact`, `/partner`, `/get-involved`,
  `/news`, `/contact`.
- **Shared chrome in the root layout**: header, footer, rhythm line, kente
  strip, back-to-top, WhatsApp float, Clarity, skip link and the motion
  provider.
- **Heroes are full-background and centred.** The photograph fills the
  section and the words sit centred on it. `<HeroBackdrop>` supplies the
  layers (a multiply wash and one flat 60% ink scrim) that keep cream
  text at AA on any picture: 5.5:1 against pure white, the worst case. `<PageHero>` takes an optional
  `photo`; without one it renders the same composition on the band alone.
- **`<PhotoReel>`** is the homepage's movement: a crossfade through three
  stills with a slow push. It never advances to a frame whose image has not
  loaded, and it stops dead under reduced motion.
- **Section titles stand alone and are centred.** No small label above a
  heading, anywhere: not in heroes, sections, data bands or stories (removed
  at the client's request, November 2026). A section header is a centred
  `<Reveal className="mx-auto max-w-2xl text-center">` with the `h2` and an
  optional lede. In a two-column section the title sits centred above both
  columns, never inside one. Story and programme names beside their photos
  stay left-aligned with their text. The home hero carries no logo; the
  header already has it.
- **Scroll animation**: `<Reveal>` and `<RevealGroup>`.
- **Signature effects (December 2026, chosen with the client).** `<WhoWeServe>` is an image accordion at 1024px and up (the hovered or focused panel widens; below that it is a plain stack, so nothing depends on hover). The home headline rises word by word once (`.hero-word`). `<FormSent>` and `<SuccessCheck>` (`success-check.tsx`) replace the contact, partnership and newsletter forms after a confirmed send, with a tick that draws once and focus moved to the message; the donation receipt uses the same tick. `<Tilt>` (`tilt.tsx`) tilts flyers a few degrees for mouse users only. Each has a still fallback in both motion guard blocks in `globals.css`.
- **CTA bands**: `<CtaBand>` at the bottom of a page.
- **Rhythm line nodes**: put `data-rhythm-node` on each top-level `<section>`
  inside `<main>`. The rhythm line measures those and strikes a node as the
  scroll fill reaches each one.

## Motion

- All motion goes through `src/lib/motion.ts` and `<MotionProvider>`.
- One input decides whether motion runs: the OS `prefers-reduced-motion`
  setting. The header toggle that let a visitor override it was removed at
  the client's request in September 2026. `MotionProvider` still mirrors the
  result onto `<html data-motion>` so CSS can follow, and still honours a
  stored choice if one exists, so the CSS guards for both states stay.
- Never gate an animation on the media query alone. Use `useReducedMotion()`
  or `useMotion()`, and mirror any new CSS animation in both guard blocks in
  `globals.css`.
- **Never set `scroll-behavior: smooth` on `html`.** GSAP ScrollTrigger cannot
  track a natively smooth-scrolling root; triggers evaluate once and freeze,
  leaving reveals stuck invisible.
- Hidden-before-reveal states are set in JS, never in CSS, so that content is
  visible rather than invisible if JavaScript fails.

## Typography

- **Ubuntu** for everything (300, 400, 500, 700): headings, body and
  interface. **Ubuntu Mono** for the few small technical labels
  (`.label-mono`: dates, captions, badges). Both are openly licensed and
  load through `next/font/google` in `layout.tsx`, served from our domain.
  Bespoke Serif, Satoshi and JetBrains Mono are gone, and so is the Fontshare
  font check.
- The share card (`og-card.tsx`) fetches Ubuntu WOFF from a pinned
  Fontsource release on jsDelivr, because the renderer cannot read WOFF2.
- `.font-display` sets weight 700 in `@layer base`, so a `font-medium` or
  `font-normal` utility still overrides it. Synthesis stays off.
- Hero titles carry `.hero-title` (balanced wrap, soft shadow so they read
  sharp on photographs).
- Use the scale, do not invent sizes: `text-hero`, `text-section`, `text-sub`,
  `text-lede`. Line height and tracking travel with each one.

## Styling rules

- Tokens are OKLCH in `src/app/globals.css`. The brand constants, badge
  black `#14181a`, warm cream `#f4f1ea`, Akan gold `#c9a227`, badge green
  `#1f6f5c` and clay `#b4402f`, are a considered reading of the red, yellow,
  green and black in Nkrabea's logo, not samples of it: the logo's own values
  are pure flag primaries that fail contrast as text and fight photography.
- The five slots: `--band` is forest ink `#103028` (hero, CTA bands, footer,
  every data band), `--background` is warm cream for long reading, `--sand` is
  the second light plane so a section is built from a surface rather than a
  1px border, `--sand-deep` is for pattern bands and frames, and `--accent` is
  gold.
- **`--sand-deep` is not a text surface.** Gold text on it is 4.06:1.
- Gold carries a three-step ramp because brand gold on cream is 2.20:1:
  `--accent` (fills, and text on the band), `--gold-edge` (non-text UI on
  light), `--gold-ink` (gold as text on light). Never use `--accent` as text on
  a light surface.
- **`--band` / `--band-foreground` do not invert between themes**, and the dark
  theme is the band's own family rather than a neutral black, so switching
  themes does not switch identity. Do not use `bg-foreground` for a dark band.
- `--chart-1/2/3` are **not** the brand tokens. They were validated with the
  data-viz palette checker against the forest ink band and are only legal
  there: on sand, brand gold measures 1.87:1 and badge green falls under the
  chroma floor. Every chart therefore lives inside `<DataBand>`.
- The focus ring is `currentColor`, so it inherits a colour that already
  clears 4.5:1 against whatever the element sits on and cannot fail contrast.
- After changing any colour token, run `npm run check:contrast`. It fails the
  build on any pairing below WCAG 2.2 AA.
- **Flat colour only (December 2026).** Hero and card scrims are one flat band-colour layer (60%, which holds cream text at 5.5:1 over pure white). No gradient scrims, glow blobs, cursor spotlights or endless loops. `.label-mono` is sentence case at 0.875rem, never small uppercase. No thick left borders on cards or quotes. The Instagram logo gradient and the share card are the only exceptions.
- **Home page and cards (December 2026).** No icon rows, no pills (programme status is plain coloured text), no boxed or bordered cards on photo-led grids, and no divider lines inside the credibility strip. Gold is for the main action, not for whole bands.
- No em dashes in copy. Mobile-first: test at 390px, 768px and 1280px.
- One H1 per page, in the hero.

## Pattern language

Two motifs, both taken from cloth in Nkrabea's own photographs rather than
invented, and all four are decorative so they carry `aria-hidden`:

- The loom-grid texture (`.kente-field`) was removed at the client's request in
  November 2026. Ink bands are plain; do not add grid lines back.
- `.woven-edge` the triangle weave from the cloth on the high table, used
  where a band meets a light surface instead of a hairline. `--flip` inverts it.
- `.weave-band` a thicker colour-block rule for major transitions.
- `.section-mark` the short gold rule under a section label.

If Nkrabea ask for specific Adinkra symbols, get the names from them and draw
those. Do not approximate a symbol and label it.

## Figures and data visuals

`src/components/site/figures.tsx`, consuming `PROGRAMME_FIGURES`.

- `<DataBand>` carries the ink surface the chart palette was validated
  against. Charts go inside it, nowhere else.
- Every mark has a permanent direct label, so identity is never colour alone,
  and each visual is a definition list underneath: a screen reader gets name
  and value pairs without a chart library.
- Every caption states that the number is a target. A target drawn as a bar
  reads as an achievement.
- **Draw nothing Nkrabea has not published.** The soap programme covers four
  regions with no published per-region split, so `<RegionChips>` names them
  and says why there is no chart. Four invented bars of 125 would be
  fabrication in the most persuasive form this site has.

## Logo and icons

`LOGO` in `content.ts` holds three Cloudinary cuts of Nkrabea's own logo file,
with crop geometry measured from it (see the comment there): `badge` for the
header, hero and footer, `emblem` for anything small, `schema` for search
engines. `src/app/favicon.ico`, `icon.png` and `apple-icon.jpg` were generated
from `emblem`; regenerate them if Nkrabea supply a new logo file.

`src/app/opengraph-image.tsx` and `twitter-image.tsx` render the share card
through `src/lib/og-card.tsx` at build. Every fetch in it degrades rather than
failing the deploy.

## Forms

The partnership, contact and newsletter forms post to Web3Forms directly
from the browser through `src/lib/web3forms.ts`. There are no API routes and
no database.

- **Each submission is emailed to the address the access key was created
  with.** The site cannot choose the recipient. To change it, generate a new
  key with the new address and set `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY`.
- The key is public by design (Web3Forms requires a free key to be used from
  the browser) and ships in the page's JavaScript, so it is written in the
  code rather than hidden in an environment variable.
- If the key is ever blank, `FORMS_ENABLED` is false: each form shows
  `<FormUnavailable>` and disables its button. Keep that state.
- `<Honeypot>` is a hidden checkbox; only a ticked one is sent. Keep it in
  every form.
- The prototype's Prisma and SQLite layer was removed in September 2026. A
  searchable record of enquiries, if Nkrabea want one, is hosted Postgres
  alongside Web3Forms, not instead of it.

## Donations

Paystack's inline checkout, opened from `<DonateForm>` on `/get-involved`
(section id `give`; the "Make a donation" buttons elsewhere link to
`/get-involved#give`). Settings live in `src/lib/paystack.ts`; the package
has no types, so `src/types/paystack-inline.d.ts` declares the parts used.

- **Public key only.** `DONATIONS_ENABLED` is true only for a valid `pk_live_`
  or `pk_test_` key. Without one the form does not render and the page keeps
  the "card giving is being set up" card. A `pk_test_` key shows a visible
  "test mode" note on the form.
- **Never a secret key.** `next.config.ts` fails the build if an `sk_live_` or
  `sk_test_` key appears in any `NEXT_PUBLIC_` variable or any file under
  `src/`. Do not weaken that check; do not write an example secret key in a
  comment, which would trip it.
- Import `@paystack/inline-js` only inside the click handler. It touches
  `document` on load and would break server rendering.
- Leave `firstName` and `lastName` **out** of the transaction when they are
  empty. Paystack validates in the browser and rejects the whole transaction
  if either key is present with `undefined`.
- On `onError` the form closes Paystack's overlay with `cancelTransaction()`
  before showing its own message, because Paystack's error dialog sits above
  everything at the maximum z-index and would hide the MoMo fallback.
- Cancellations and errors are reported **in the form**, under the button, in
  an always-mounted `aria-live` region, and stay until the next attempt. Not
  as toasts: a corner toast lasts four seconds and is easily missed while
  Paystack's checkout is closing. Validation messages remain toasts.
- `Permissions-Policy` allows `payment` for `self` and
  `https://checkout.paystack.com` only. The checkout frame requests it for
  Apple Pay and Google Pay; `payment=()` would block them silently.
- Amounts are pesewas (`toPesewas`), between GHS 1 and GHS 50,000; larger
  gifts are pointed to a bank transfer.

## Analytics and WhatsApp

- `<Analytics>` loads Microsoft Clarity only when
  `NEXT_PUBLIC_CLARITY_PROJECT_ID` is set, with `lazyOnload`. A privacy notice
  goes live the same day.
- `<WhatsAppFloat>` renders only when `ORG.whatsapp` holds a confirmed number
  in wa.me form. `<BackToTop>` moves up to sit above it. Its glyph is ink,
  not white, for contrast.

## Do not

- Do not let a form report success for a message that did not go.
- Do not put a Paystack secret key (`sk_`) anywhere in `src/` or in a
  `NEXT_PUBLIC_` variable, and do not ask Nkrabea to send one. The site needs
  only the public key.
- Do not redraw, recolour or reconstruct the logo. Use the cuts in `LOGO`.
- Do not render anything from `NEEDS_EVIDENCE`.
- Do not present a programme target as an achieved result.
- Do not put KoomBei's bank or mobile money details on the site. The invoice
  details belong to the developer; Nkrabea's donation line is `ORG.momo`.
- Do not reintroduce `scroll-behavior: smooth` on `html`.
- Do not introduce indigo or blue. The one exception is the Facebook and
  other platform logos in `<SocialLinks>`, which keep their owners' colours.

## Testing changes

Run `npm run check` (lint, typecheck, contrast), then confirm each of the nine routes renders and that no
unverified claim appears in the output. Scroll-driven motion cannot be verified
in a headless browser that does not dispatch scroll events; check the rhythm
line, reveals and count-ups in a real browser.
