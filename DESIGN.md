---
name: Dr. Yasaman Shiasi
description: A calm, confidential, sage-green clinical practice — warm sand surfaces, living landscape imagery, and Vazirmatn type that never loses legibility.
colors:
  sage-primary: "oklch(0.52 0.055 170)"
  sage-deep: "oklch(0.44 0.048 175)"
  sage-ink: "oklch(0.27 0.032 195)"
  sage-night: "oklch(0.2 0.025 200)"
  sage-mist: "oklch(0.94 0.02 160)"
  lavender-accent: "oklch(0.66 0.08 300)"
  lavender-soft: "oklch(0.93 0.025 300)"
  sand-bg: "oklch(0.975 0.008 85)"
  sand-card: "oklch(0.993 0.004 85)"
  sand-border: "oklch(0.9 0.014 85)"
  paper-white: "oklch(0.99 0.005 85)"
typography:
  display:
    fontFamily: "Vazirmatn, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 900
    lineHeight: 1.25
    letterSpacing: "0em"
  headline:
    fontFamily: "Vazirmatn, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 900
    lineHeight: 1.45
    letterSpacing: "0em"
  title:
    fontFamily: "Vazirmatn, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.8
  body:
    fontFamily: "Vazirmatn, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 2
  label:
    fontFamily: "Vazirmatn, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.6
rounded:
  sm: "9.6px"
  md: "12.8px"
  lg: "16px"
  xl: "22.4px"
  2xl: "28.8px"
  3xl: "35.2px"
  4xl: "41.6px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.sage-primary}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.pill}"
    padding: "13px 32px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.sage-deep}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.pill}"
    padding: "13px 32px"
    height: "52px"
  button-secondary-on-dark:
    backgroundColor: "{colors.sage-night}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.pill}"
    padding: "13px 28px"
    height: "52px"
  chip-trust:
    backgroundColor: "{colors.sage-night}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
  chip-eyebrow-light:
    backgroundColor: "{colors.sage-mist}"
    textColor: "{colors.sage-deep}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
---

# Design System: Dr. Yasaman Shiasi

## Overview

**Creative North Star: "The Quiet Garden Consult"**

The site is a calm garden room for a clinical practice: warm sand walls, deep sage shadows, and living green landscape photography that carries the feeling before a single word is read. Every screen should feel like exhaling — generous air, soft pill shapes, and type set in large confident Vazirmatn that a distressed visitor on a phone can read without squinting. Beauty is in service of reassurance: nothing here shouts, nothing pressures, and nothing trades legibility for decoration.

The system's signature move is the duet of landscape and guarantee: a photograph of real green depth (mountains, hills, water, forest) holds the emotion, while a deep sage-950 gradient guarantees that white type over it always passes contrast. The home hero proved the rule the hard way — a pale bright-sky photo with white type is the one image treatment this system refuses. Imagery is always recognizable, warm, and natural; it is never abstract, never clinical-cold, and never allowed to fight the words.

**Key Characteristics:**
- Sage green is the voice; lavender is a whispered accent (≤10% of any screen), sand is the quiet room everything sits in.
- Photography is full-bleed and alive (hills, lakes, forests), always darkened toward the text side with sage-night gradients.
- Type is Vazirmatn black for display, never condensed, never tracked out; Fraunces italic appears only in the Latin logo line.
- Controls are pills with hairline white/25 borders on dark surfaces and soft offset shadows — tactile and confident, never sharp-cornered.
- Motion is slow breathing: 2.6s settle-ins, ease-calm scrubs, and a 1.6s scroll-cue pulse — everything gated on `prefers-reduced-motion`.
- Persian RTL everywhere, with Persian digits and Jalali dates; layout mirrors, it does not merely flip.

## Colors

The palette is a shaded garden: warm sand paper, layered sage greens from mist to night, and a single lavender thread used sparingly for depth and delight.

### Primary
- **Garden Sage** (oklch(0.52 0.055 170)): The brand voice — primary buttons, active states, logo gradient base, icon accents. It must always carry white text at full strength, never tinted down on photo surfaces.
- **Deep Sage** (oklch(0.44 0.048 175)): Hover depth for the primary button, eyebrow text on light chips, link color in rich content, and the darker stop of the logo's sage orb.

### Secondary
- **Lavender Thread** (oklch(0.66 0.08 300)): The second orb of the logo, selection-adjacent accents, and the rare warm counterpoint. **The Lavender Whisper Rule.** Lavender never carries body text alone and never exceeds a tenth of any screen — its rarity is what makes it feel calm rather than whimsical.
- **Lavender Soft** (oklch(0.93 0.025 300)): The `--accent` surface for muted pills and gentle highlights on sand.

### Neutral
- **Sand Room** (oklch(0.975 0.008 85)): The page background — warm, never clinical white. Content breathes on it; cards sit one step lighter.
- **Sand Card** (oklch(0.993 0.004 85)): Raised surfaces, popovers, and the sidebar ground — barely lighter than the room, so elevation comes from shadow and border, not contrast shocks.
- **Sage Ink** (oklch(0.27 0.032 195)): Body foreground and heading ink on sand — a green-tinted near-black, never neutral gray, so text always belongs to the garden.
- **Sage Night** (oklch(0.2 0.025 200)): The darkest green — hero gradients, photo scrims, chips on imagery, and the guarantee behind every white word over a photograph.
- **Sage Mist** (oklch(0.94 0.02 160)): Light chip fills, soft secondary surfaces, and the pale end of the tonal ramp.
- **Sand Border** (oklch(0.9 0.014 85)): Hairline dividers and input edges on light surfaces; on dark imagery the equivalent hairline is white at 15–40% opacity.

### Named Rules
**The Gradient Guarantee Rule.** No white text ever sits on a photograph without a sage-night gradient behind it — 100% at the RTL text edge, fading only where the landscape is meant to breathe. If the gradient can't guarantee 4.5:1, the photo changes, not the type.
**The Tint, Never Gray Rule.** Secondary text is always a sage or sand tint of the hue it sits on (sage-100 slogan on sage-night, white/90 support on the gradient). Neutral gray text is banned — it reads as a different, colder website pasted in.

## Typography

**Display Font:** Vazirmatn (with ui-sans-serif, system-ui fallback)
**Body Font:** Vazirmatn (with ui-sans-serif, system-ui fallback)
**Accent Font:** Fraunces italic — Latin logo line only (`drshiasi · clinical psychologist`)

**Character:** One family, many weights. Vazirmatn carries the whole Persian voice from black display down to small labels; its rounded humanist forms keep dense clinical copy feeling like a conversation. Letter-spacing stays at 0 — Persian script must never be tracked, and tightened caps-style labels are reserved for the Latin accent line.

### Hierarchy
- **Display** (900, up to 4.5rem / `lg:text-7xl`, line-height 1.25): Hero headlines on photo surfaces. Two balanced lines via `text-balance`; the words «امن» and «آرامش» carry the meaning even at a glance. Never exceeds 6rem.
- **Headline** (900, 2.75rem at `lg`, line-height 1.45): Section titles via `SectionHeading` — sage-night ink on sand, white on dark grounds.
- **Title** (800, 1.25rem, line-height 1.8): Card titles and list leads.
- **Body** (400, 1rem / 16–18px, line-height 2): Persian body copy needs air — 1.9–2.05 line-height everywhere, measure capped near 65–75ch, justified never (ragged edges are calmer).
- **Label** (600, 0.75–0.875rem): Eyebrow chips, trust chips, buttons. Bold enough to read over photographs at small sizes.

### Named Rules
**The One Voice Rule.** Vazirmatn speaks Persian; Fraunces italic whispers the single Latin brand line in the logo. No other display face may enter a public surface.
**The No-Tracking Rule.** Letter-spacing is 0 on all Persian text. Tracking Persian script breaks letter connections and trust alike.

## Layout

The spatial model is a centered editorial column on sand, punctuated by full-bleed landscape moments. The shared container (`container-x`) caps at 80rem (1280px) with 1.25rem gutters on mobile and 2rem from `md` up; every public surface — hero, sections, page banners — shares that measure so the page reads as one room with furniture, not a collage.

Vertical rhythm is generous and breath-like: sections breathe at py-20→py-28, headings carry more space above than below, and the hero's copy column is capped near 48rem so lines stay short over photography. The home hero is a single RTL column anchored to the start edge (right): eyebrow chip, two-line headline, slogan, one support sentence, two pill buttons, three trust chips — all inside the first viewport at 390×844 and 1440×900, with the scroll cue pinned to the bottom edge.

Responsive behavior is stacking, not shrinking: at mobile widths the hero type steps down (2.35rem) and paddings tighten so the primary action stays above the fold; section grids collapse to one column; the header nav collapses to a sheet. The floating header pill always reserves its 96px of clear space — inner-page banners start at `pt-24` so nothing hides beneath it.

## Elevation & Depth

Depth is tonal first, shadow second. Sand surfaces separate by lightness steps (bg → card → mist) and hairline borders; photographs carry their own depth through layered sage-night scrims (directional, top, bottom, plus a soft radial sage glow). Shadows appear only where an element must lift off a surface that moves — the floating header and the hero's primary button — and they are always soft, wide, and green-tinted, never hard office-drop shadows.

### Shadow Vocabulary
- **Header Float** (`box-shadow: 0 8px 30px -12px rgba(30,58,58,0.18)`): The frosted header bar once scrolled — a green-tinted haze that says "this bar is alive" without a hard edge.
- **Hero Lift** (`box-shadow: 0 18px 40px -12px rgba(0,0,0,0.55)`): The primary booking pill over photography — deep enough to separate from bright grass, soft enough to stay calm.
- **Dark Wash** (`bg-sage-950/35` + `backdrop-blur-md` + `border-white/15`): The unscrolled header over the home hero — depth by translucency rather than shadow.

### Named Rules
**The Soft-Shadow Rule.** Every shadow in the system is wide, low-contrast, and tinted toward sage. A crisp black drop shadow is an automatic reject — it belongs to a document, not a garden.

## Shapes

Everything touchable is a pill; everything containing is generously rounded. Buttons, chips, nav links, and the scroll cue are full-radius (`999px`); cards and panels use the radius ramp (16px base, scaling to 41.6px); inner-page photo banners frame at 2.5rem corners with an animated clip-path reveal. The header is a floating rounded-2xl bar — a room fixture, not a top strip.

Borders are hairlines: white/15–40% on dark imagery, sand-border on light surfaces, sage-400 tints inside rich content. The logo's two overlapping orbs (sage + lavender, multiply blend) are the only circles with metaphorical weight — two voices becoming one calm person.

## Components

### Buttons
- **Shape:** Full pill (999px), height 52px (h-13) for hero actions; the shared `Button` base is rounded-lg at rest and overridden per surface.
- **Primary:** Garden Sage fill, paper-white bold 16px text, 32px horizontal padding, Hero Lift shadow; hover deepens to Deep Sage. The booking action («رزرو نوبت مشاوره») is the single filled voice on any screen.
- **Secondary on dark:** Hairline white/40 border, sage-night/40 fill with backdrop blur, white semibold text; hover lifts to white/15. Used for «مشاهده دوره‌ها» beside the primary.
- **Hover / Focus:** Color shifts only (no scale on pills); focus-visible ring is a 3px sage ring at 50% on light surfaces, a white/70 ring with sage-night offset on dark surfaces. The `Magnet` wrapper adds a gentle pointer pull on fine pointers only — touch is never intercepted.
- **Disabled:** 50% opacity, pointer events off — inherited from the shared button base.

### Chips
- **Trust chips (on photo):** Sage-night/45 fill, white/25 hairline, backdrop blur, white 12px medium text with a sage-300 icon. Three facts, never more: confidentiality, evidence-based approach, session modes.
- **Eyebrow chips (on light):** Sage-mist fill, deep-sage semibold 12px text, sage-500 dot — the `SectionHeading` signature. On dark grounds the same pill becomes white/10 with sage-200 text.
- **State:** Chips are read-only labels; the one interactive chip-shaped control is the scroll cue, which carries its own focus-visible ring.

### Cards / Containers
- **Corner Style:** 16px base radius scaling with `--radius` steps; banners at 40px.
- **Background:** Sand Card (oklch 0.993) on Sand Room; dark grounds use sage-night tints at 10–45% over photography.
- **Shadow Strategy:** Soft sage-tinted lifts only (see Elevation); default state is flat with a hairline border.
- **Border:** 1px sand-border on light, white/25 on dark imagery.
- **Internal Padding:** 24–48px depending on density; rich-content blocks pad 1.4–1.6rem vertically.

### Inputs / Fields
- **Style:** Hairline sand-border, sand-card fill, 16px radius, sage-ink text.
- **Focus:** Sage ring (3px at 50%) — the shared button/input ring token; never a blue browser default.
- **Error / Disabled:** Destructive red tinted ring; disabled at reduced opacity.

### Navigation
- **Style:** Floating pill bar, 64px tall, glassy when scrolled (background/75 + blur-xl + hairline white/60 border). At rest over light pages it is fully transparent with sage-900 type; over the home hero's dark photo it wears a sage-night/35 wash with white type, light logo, and white/15 active pill — gated strictly to `/` so inner pages never inherit invisible white-on-sand.
- **Active state:** Sage-mist pill on light, white/15 pill on the dark hero.
- **Mobile:** Nav collapses to a `Sheet` drawer; the menu button inherits the current header tone (white over the hero, sage-ink elsewhere).

### Page Hero (inner pages)
The shared inner banner: photo framed at 40px radius with a clip-path reveal, sage-night gradient scrims guaranteeing white type, breadcrumb crumbs in white/70, and the same pill eyebrow as section headings. It is the hero's quieter sibling — same world, smaller voice.

### Hero (home)
The signature surface: full-bleed living hillscape under the Gradient Guarantee, one RTL copy column (eyebrow → two-line black headline → slogan → support line → filled booking pill + ghost courses pill → three trust chips), bottom-anchored scroll cue with a pulsing dot, and GSAP parallax (image drifts down, copy lifts and fades) that is fully disabled under reduced motion. Content is visible by default — animation only ever enhances, never gates.

## Do's and Don'ts

### Do:
- **Do** guarantee every white word over photography with a sage-night gradient (100% at the text edge) — audit contrast before shipping any new photo.
- **Do** keep the primary action a single filled sage pill, 52px tall, above the fold at 390×844 and 1440×900.
- **Do** set Persian body copy at line-height 1.9–2.05 and display type in Vazirmatn black with `text-balance`.
- **Do** use hairline white/25 + backdrop-blur chips to carry trust facts over imagery.
- **Do** gate every animation (GSAP scrubs, pulses, Magnet) behind `prefers-reduced-motion` and keep content visible without JavaScript.
- **Do** tint secondary text from its ground's hue (sage-100, white/90) — never introduce neutral gray.

### Don't:
- **Don't** place white (or white/80) type on a pale sky, bright water, or light sand photograph — the original invisible-header failure; change the photo or deepen the gradient, never shrink the type.
- **Don't** let the dark-hero header treatment leak to inner pages: light type at rest belongs only over the home hero (`pathname === "/"`), elsewhere the header is sage-ink on sand.
- **Don't** use lavender for body text or exceed ~10% of a screen with it.
- **Don't** track out Persian letter-spacing or set Persian in any face but Vazirmatn.
- **Don't** use crisp black drop shadows, sharp corners on interactive elements, or scale-transforms on pills.
- **Don't** animate content from hidden as the default state — no-JS and reduced-motion visitors must see the full hero instantly.
