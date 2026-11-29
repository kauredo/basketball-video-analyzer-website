# Design system: Scorebook

Scorebook is the direction plan `027` chose on 2026-09-07. The brand changed
on 2026-11-28: teal and the plum graphite were retired for rust on paper and
orange on ink, and a backboard-and-playhead mark replaced the basketball. The
owner approved it in a design loop. The spec lives in the app repo at
`docs/rebrand-2026-11/` (ledger, build checklist, brief and renders of the
picked screens).

`design-system.md` is the other half of this pair. It says who the product is
for and what it should feel like, and it does not change when tokens do.

**Read the tables below as shipped values.** Site hexes are read from
`tailwind.config.cjs`, `src/styles/global.css` and the homepage components in
`src/components/home/`. The app has not shipped its rebrand yet, so its tokens
sit under a heading that says so. When a value lives only in the spec, the
text names the spec file. Anything approved but not built is at the end,
under "Chosen but not built".

## The direction

The interface is drawn in 1px hairlines on full-bleed bands, like the paper
scorebook a keeper fills in by hand. Each band does one job. There are no
cards, no shadows and no fills without a function. Radii stay at 1px or less;
the app icon's rounded square is the one exception. A round dot, such as the
playhead, is a shape and is allowed.

On the site, paper bands alternate with two ink bands (Present mode and the
download band). In the app, the stack is video, scrub, transport, hint, mark
row and timeline, which is how it fits five control bands, a three-lane
timeline and two side panels into 1440x900.

## Colour

### Paper, ink and the accent

Paper `#F6F2EA` and ink `#1B1813` carry the name. The accent has two faces,
one per ground, and they never swap.

| Hex | Name | Ground | Measured |
|---|---|---|---|
| `#AD430D` | rust | paper | Rust on paper 5.25:1. White on rust 5.86:1. |
| `#8E360A` | rust, pressed | paper | Hover and pressed face. 7.01:1 on paper. |
| `#FF964F` | orange | ink | Orange on ink 8.20:1. Text on an orange fill is ink, never white. |

In Tailwind these are `primary-500`, `primary-600` and `primary-400`.

**One accent, one job: pause and playback.** On the site that means the
lockup's pause bars and the parts of the app the homepage draws: the marked
region on the scrub bar, Mark In, Mark Out, the Duration readout, the current
segment of the Present progress bar and the Present pause button. Nothing else
gets it. The Download button is ink on paper (`.download-btn`) and paper on
ink (`.download-btn-paper`), so the most important control on the page does
not borrow the accent.

### The site's warm scale

The class names are the old scale's, kept so roughly 230 usages did not have
to move. The values and jobs come from `tailwind.config.cjs`.

| Class | Hex | Job |
|---|---|---|
| `warm-50` | `#F6F2EA` | Paper. The page ground. |
| `warm-100` | `#EDE7DB` | The alternate band (the FAQ), and the highlighted track row. |
| `warm-200` | `#E5DFD1` | Light fills: the guide-row hover, inline code. |
| `warm-300` | `#DED5C4` | The hairline on every band edge. |
| `warm-400` | `#BFB39C` | Second rule weight on paper. On ink it is the body text. |
| `warm-500` | `#A39880` | Non-text on paper. Muted labels on ink. |
| `warm-600` | `#8B8272` | Micro-labels only. 3.40:1 on paper, so never body copy. |
| `warm-700` | `#5C5648` | Body and secondary copy. 6.53:1 on paper. |
| `warm-800` | `#3B372E` | The hero lead, and the Download button's hover face. |
| `warm-900` | `#1B1813` | Ink. Headlines, primary text, the ink bands. 15.85:1 on paper. |
| `warm-950` | `#100E0B` | The video well in the hero drawing. |

The ink bands use three more tones, added in the homepage rebuild:

| Class | Hex | Job |
|---|---|---|
| `ink-raised` | `#23201A` | A raised surface or a hover on ink. |
| `ink-rule` | `#37322A` | The hairline on ink. |
| `ink-rule-2` | `#4A443A` | The stronger rule on ink: outlines and keycaps. |

The site has no dark mode and is not getting one. The two ink bands are part
of the page, painted explicitly.

### The app (approved, not yet shipped)

On `origin/main`, `app/src/renderer/styles/variables.css` still sets
`--color-primary` to the retired accent. These are the approved values from
the app repo's `docs/rebrand-2026-11/BRIEF.md`. Once the app ships them, read this table
from that file and drop the qualifier.

| Job | Dark (default) | Light |
|---|---|---|
| Deepest, the video surround | `#12100D` | ink `#1B1813` band |
| Ground | `#1B1813` | `#F6F2EA` |
| Raised | `#23201A` | `#EDE7DB` |
| Raised 2 | `#2C2821` | `#E5DFD1` |
| Hairline | `#37322A` | `#DED5C4` |
| Strong rule | `#4A443A` | `#BFB39C` |
| Text | `#F6F2EA` | `#1B1813` |
| Text 2 | `#BFB39C` (8.55:1) | `#5C5648` |
| Muted | `#A39880` (6.20:1) | `#8B8272`, micro-labels only |
| Accent | `#FF964F`, ink text on it | `#AD430D`, white text on it |
| Accent hover | `#FFAD73` | `#8E360A` |

The light theme keeps an ink band around the video, the way Resolve and Final
Cut keep a dark well round the picture. Present mode stays on `#000` in both
themes.

**Danger only for what destroys.** Danger text is `#EF9A9A` on dark and
`#B3261E` on light, and the fill is `#D32F2F`. The fill lives in the confirm
dialog and nowhere else. Clear Marks (Esc) discards two marks, not work, so it
stays muted.

### Category colour is data

Squares, lane blocks, ticks and the Present chip carry category colour. The UI
never borrows it. The site uses it only where it draws the app's data: the
track listing's squares and the Present band's chip.

The owner approved the new default palette on 2026-11-28
(the app repo's `docs/rebrand-2026-11/LEDGER.md`). It applies to new projects only;
existing projects keep their colours. The app
still seeds the older palette at 1.17.0 and ships this one with its rebrand.
The site's drawings already use it.

| Category | Hex |
|---|---|
| Offense | `#9947A0` |
| Offense › Pick & Roll | `#DF5D9F` |
| Offense › Isolation | `#B477AC` |
| Offense › Fast Break | `#776CD0` |
| Offense › Post Up | `#945665` |
| Defense | `#148EF1` |
| Defense › Man-to-Man | `#3593C9` |
| Defense › Zone Defense | `#656392` |
| Defense › Press | `#0B7E8C` |
| Transition | `#1E5CF5` |
| Rebounding | `#73972B` |
| Rebounding › Offensive Rebound | `#489A7B` |
| Rebounding › Defensive Rebound | `#5C6F35` |
| Turnovers | `#E05E6B` |
| Special Plays | `#9D810C` |
| Uncategorised | `#7F7F7F` |

Families share a hue so children sit near their parent. Anyone changing the
palette keeps four rules: every pair at least ΔE 25.3 (CIE76); every colour at
least 3:1 on ink and on paper; nothing within ΔE 35 of rust; nothing within
ΔE 28 of orange or the greys. Some pairs stay close for colour-blind users
(Pick & Roll and Zone Defense, Man-to-Man and Offensive Rebound, Post Up and
Turnovers), so timeline lanes need a second signal. The app already cycles
marker shapes, and that is the signal to keep.

## The mark

A backboard that is also a video screen. A track runs across the screen with
a round playhead on it, and a net hangs below the board. The wordmark is
"Basketball" in Space Grotesk Bold, where the final "ll" are two upright pause
bars in the accent, with "Video Analyzer" in Space Grotesk Medium underneath.

The mark is one path with `fill="currentColor"`, so it takes the text colour
of whatever holds it. `src/components/ui/Mark.astro` inlines it.

**Lockups** come in two: ink letters with rust bars for paper, and paper
letters with orange bars for ink. Both are 640:158. Use a lockup only at 200px
wide or more, because its "Video Analyzer" line blurs below that
(the app repo's `docs/rebrand-2026-11/PRODUCTION.md`). Below 200px use the mark with the
one-line name in Space Grotesk 700, as the nav does (mark 28px, name 16px; 32px and 18px from
`sm`), or the mark alone. The footer is the one lockup on the site, the paper
one at 211px wide.

**The small-size cut** exists only as `favicon-16x16.png` and the 16px frame
of `icon.ico`. `favicon.svg` is the full app icon, because a browser draws an
SVG favicon at any size, bookmark tiles included.

**The app icon** is a rounded ink square with the full mark in paper and the
playhead in orange.

**Files.** `src/assets/brand/` holds copies from the brand package:
`mark.svg`, `lockup-paper.svg`, `app-icon.svg`, `favicon-16.png`,
`app-32.png`, `app-48.png` and `app-512.png`. Read them from the package and
never redraw them here.

`scripts/build-icons.mjs` copies the hand-made PNGs where the package has the
exact size (16, 32, 48, 512) and copies `app-icon.svg` to `public/favicon.svg`.
It renders the 180px `apple-touch-icon.png` (full-bleed ink, because iOS masks
the corners itself) and `icon-192.png` from the SVG with `sharp`, and builds
`icon.ico` from 16, 32 and 48 with `magick`. Run it after any change to the
brand files.

`scripts/build-og-image.mjs` renders `scripts/og-image.html` at 1200x630 in
Chrome and writes `public/images/og-image-2026-11.jpg`. It stops if IBM Plex
Mono did not load, so a fallback face never ships in the image. Facebook,
LinkedIn and X cache the card by its URL, so a new card gets a new dated file
name, changed in the script and in `BaseLayout.astro` together.

## Type

**Space Grotesk** for display, **DM Sans** for body, **IBM Plex Mono** for
versions, timecodes, file sizes and keycaps. All three are self-hosted through
fontsource: the two variable faces through `@fontsource-variable`, Plex Mono
as static 400 and 500 from `@fontsource/ibm-plex-mono`.

Plex Mono's subsets do not cover `←`, `→`, `⌘`, `⌥` or `⇧`. The site draws
any of those it needs as SVG (the arrow on the phone platform rows is one) and
writes arrow keys out in words in prose.

### The site's scale

As built in the homepage rebuild, read from the Tailwind classes at a 16px
root.

| Step | Size | Where |
|---|---|---|
| H1 | 36px (32 on phone) | The hero heading beside the product drawing. |
| Band H2 | 44px (32 on phone) | "Free, and the code is public." in the download band. |
| H2 | 28px | Present band, Coaching guides, Questions coaches ask. |
| Feature heading | 19px | The four main feature items. |
| Link title | 17px | Guide titles, FAQ questions, the Download label. |
| Lead | 17px | The hero lead, band copy. |
| Body | 16px | Running prose and feature copy. |
| Small | 14px | Small-print features, blurbs, requirements, captions. |
| Mono | 13px | Timecodes, versions, file names, clip numbers. |

**The measure.** Guide pages set prose in `max-w-xl` (512px), which lands at
60 to 84 characters per line at 1440px. Measure in the browser before changing
it. DM Sans averages about 7.3px a character at 16px, but the marginal rate
between two container widths is nearer 6.2px, so a derived width lands about
20% wide. `max-w-prose` is the trap: 65ch resolves to 711px and about 95
characters.

### The app's type

IBM Plex Sans for interface text, IBM Plex Mono with tabular figures for every
number, timecode, keycap and micro-label, and Space Grotesk only for the
project title and panel headings. Space Grotesk has no Greek, and `el.json` is
one of the app's 11 locales. Plex Sans ships Greek and full Latin Extended.

## Pattern and device

**The net has one use.** Its knots hang under the mark's hoop, in two places
only: the site's ink download band and the app's empty video well. It is never
a field, a strip or a background.

On the site, `ClosingBand.astro` draws it from `public/brand/net-ink.svg`, an
80x48 tile of `#50483C` diamonds on ink, at 0.4 scale (32x19.2px). The mark is
`warm-400` at 364px on desktop and 146px on phone. The knot column starts 85%
down the mark, narrows to 40% of its own width at the foot, and fades from 55%
of its height. On desktop it is 30% of the mark wide and ends 24px above the
band's lower edge; on phone it is 50% of the mark wide. The app's well
uses the same drawing with the mark at 112px in its muted colour, per the
canvas System board (the app repo's `docs/rebrand-2026-11/`).

**The playhead on its track** is the progress and loading shape: a 4px bar with
a 12px round playhead in the accent, centred on it. The playhead's position is
the progress, with no second fill. The bar is ink on paper and the hairline on
the dark app.

## Motion

The System board sets 120ms for hover and press, 200 to 240ms for popovers,
panels, toasts and modals, easing `cubic-bezier(.2,.8,.2,1)`. Loops are only
for the playhead and progress. Every animation sits inside
`prefers-reduced-motion: no-preference`.

The site has no panels or popovers, so it uses the short end only. The
Download button, the nav's Download link and the guide rows change colour over
120ms with Tailwind's default curve. The one loop is the hero drawing: the
playhead, the played fill and the marked region advance together over 40
seconds, linear, inside `no-preference`. At rest the drawing shows Mark In
36:02 and Duration 0:18.

The scroll-stage ball in `HeroStage.astro` was removed in the rebrand, because the new homepage opens on the product itself.

## Structure

The homepage bands, in order, one job each:

1. **Hero.** The app's workspace drawn in markup, with the H1, lead and
   Download button beside it from `xl` and under it below.
2. **Features and the track listing.** Four feature items and five small-print
   items beside the clip list of one game.
3. **Present mode**, on ink. The clip on black, ten progress segments, the
   caption band.
4. **Coaching guides**, with the comparison pages as one line of links.
5. **Questions coaches ask**, on `warm-100`, with system requirements.
6. **The download band**, on ink, with the mark and its net.

Then the footer, which carries the lockup and the full guide list.

There is no court line-work on the site. It was removed on 2026-09-08 because
`#BFB39C` is 1.85:1 on paper, and at that contrast a drawing looks like a
rendering fault. The hero's right side is the product.

Anything full-bleed is clipped to the section that owns it. Two
implementations broke this before (a `fixed inset-0` court layer and the old
3D scene), both times by painting behind body copy far down the page.

Guide pages keep their product screenshots in a `warm-400` hairline frame with
no radius or shadow (`ProductShot.astro`). Those screenshots still show the
app's old colours until the app ships its rebrand.

## Contrast

The pairs that matter, measured with the WCAG formula:

| Pair | Ratio |
|---|---|
| White on rust | 5.86:1 |
| Rust on paper | 5.25:1 |
| Orange on ink, and ink on orange | 8.20:1 |
| `warm-900` on paper | 15.85:1 |
| `warm-700` on paper | 6.53:1 |
| `warm-700` on `warm-100` | 5.92:1 |
| `warm-600` on paper | 3.40:1, fails AA as text |
| `warm-400` on ink | 8.55:1 |
| `warm-500` on ink | 6.20:1 |
| Paper on the Transition chip `#1E5CF5` | 4.82:1 |

Because `warm-600` fails as text, the rebuilt homepage uses none of it, the
track listing's header included. No file in `src/` uses it today.

The measured result: `npm run check:contrast` on 2026-11-29, during the
homepage rebuild, ended with `15 route(s): no AA failures`. The command builds
the site and serves it with `astro preview`, then `scripts/check-contrast.mjs`
walks every text node of every built route against the ground it renders on.
It resolves that ground by walking up to the first non-transparent background,
which is the only way to catch a translucent band over another layer. Run it
after any colour change, with the dev server stopped.

## Focus

A 2px solid outline in the text colour with a 2px offset, on `:focus-visible`
only. On paper the ring is ink. On the ink bands (`.ground-ink`) it is paper.

The ring takes its colour from an explicit rule. `currentColor` would take the
Download button's label colour, and that label is the colour of the ground
around the button: paper on the ink button over paper, ink on the paper button
over an ink band. The ring would vanish both times.

`outline` and not `box-shadow`, because forced-colors mode drops shadows and
keyboard users on Windows lose the ring. Do not set `border-radius` with the
outline; browsers follow the element's own radius.

Note for anyone testing the app: an Electron window without OS focus matches
no `:focus-visible` at all, so the ring looks missing when the window is simply
unfocused.

## Rejected

Settled in the design loop (`LEDGER.md` and the System board in
the app repo's `docs/rebrand-2026-11/`), so nobody needs to try them again:

- Teal `#0B7972` and the plum graphite. Retired for rust and orange on
  2026-11-28.
- The measured basketball mark, replaced by the backboard-and-playhead mark,
  and the scroll-stage hero, replaced by the product drawing.
- The net as strips (scored 3), as perforation (scored 4) or as a field
  filling the empty video well. The hanging net scored 8.
- Paper round the video in the light theme. It lost to the ink well.
- The Present category as a small colour block with paper text. It lost to the
  filled chip, which a coach can read from 5 metres. The app picks ink or paper
  text on the chip, whichever has more contrast; on Transition that is paper.
- A quarter row in the mark band. It read as a filter; quarter lives in Create
  Clip.
- `×` and squares as Status glyphs. They looked like category swatches. Status
  is Keep ✓, Review ? and Discard ⊘.
- The legend in the lane column. It is a "Legend" key on the timeline header.
- The status word "Cut". It becomes "Discard" when the app ships it.
- Three marked-region shapes from round 4: a full-height accent rule at In
  (read as two playheads), a bracket in a lane (read as an existing clip), and
  a text-only readout. Auto-zoom while marking won.
- Select Project round 3 as one change (an Open button on every row and the
  empty state moved to the top). Its parts may be retried one at a time.

## Chosen but not built

- **The app's rebrand.** The tokens above, the new default palette, the mark
  in the header (its small-size cut at 24px, where the full mark's net strokes
  thin out), and the approved strings: "Discard", "Parent › Child" on single
  lines, "Press M where the play ends.", the two search placeholders. Also the
  new behaviour: auto-zoom while marking, Present controls that hide after 3
  seconds, parent lanes that roll up their counts.
- **Real 2x captures for the site.** The footage still in the hero and the
  Present band is upscaled from a 1470px source and looks soft. The guide
  pages' screenshots need new captures once the app ships.
- **Open items from `PRODUCTION.md`.** `⇧ ⌥ ⌘` drawn at 10 to 11px look like
  `◇` in Plex Mono, so the app needs real keycap glyphs. Hover icons on
  library rows are about 12px and need 28px targets. Lanes need the second
  signal named under category colour.
- **Owner calls still open.** The default preset has both Offense › Fast Break
  and top-level Transition, and Transition's green sits near the Rebounding
  greens.
