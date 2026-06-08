# Handoff: Net Metering Bill Explainer (animated video)

## Overview
This is an **88-second animated explainer video** that walks a Meralco customer through how a **Net Metering (NM)** electricity bill is computed — from import/export energy, to the two rates, to the bill credit, to the final amount due, and finally to lifetime savings. It is built as a single fixed-size **1920×1080** canvas with a sequenced timeline, optional synced voiceover, and a one-click **MP4 export** pipeline.

The deliverable in this conversation is a **motion-design / video artifact**, not a stateful app. The "implementation" target is most likely one of:
- A production video pipeline (e.g. Remotion, After Effects, or a server-side headless render), **or**
- A web-embeddable animated component (React + a timeline lib) for a marketing/education page.

Pick whichever matches your codebase. The sections below give you everything needed to reproduce it frame-for-frame.

## About the Design Files
The files in this bundle are **design references created in HTML/React (JSX transpiled in-browser via Babel)**. They are prototypes showing the intended look, timing, and behavior — **not production code to ship as-is**. Your task is to **recreate this animation in your target environment** using its established patterns (e.g. Remotion compositions, a design-system component, or your animation framework of choice). If no environment exists yet, choose the most appropriate framework for an animated, exportable explainer (Remotion is a strong fit because it natively renders to MP4 and uses React).

The in-browser MP4 exporter included here (`recorder.js` + `Export MP4.html`) is a **convenience/demo path**, not the recommended production renderer — it rasterizes each frame with `html-to-image` and encodes H.264 in the browser, which is slow and quality-limited. For production, render via a proper pipeline.

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, copy, timings, and easing are all specified and final. Reproduce pixel-for-pixel and beat-for-beat. The exact numbers shown (peso amounts, kWh, rates) are **real values from a sample Meralco NM bill** and must not be altered.

## Format & Timing Fundamentals
- **Canvas:** 1920×1080 (16:9), fixed. Scaled-to-fit with letterboxing for preview; rendered at native 1920×1080.
- **Total duration:** 88 seconds (`DUR = 88`).
- **Internal timeline fps:** 60 (animation sampling). **Export fps:** 20 (in the demo MP4 path — bump to 30/60 for production).
- **Background:** light "lilac-white" page `#EEF1F8` with faint radial "bloom" accents + a subtle 60px grid. (This is the **light-mode** variant of the Meralco Modern system — the explainer is intentionally light, not the dark-mode-first default.)
- **Voiceover:** optional, toggled by a pill button (top-left). Uses the browser Web Speech API, preferring a British male English voice. **Excluded from the MP4 export** (video-only). For production, replace with a recorded VO track (script provided below).

### Scene sequence (absolute stage seconds)
Scenes cross-fade slightly (each starts ~0.3–0.5s before the previous ends).

| # | Scene | Window (s) | Purpose |
|---|-------|-----------|---------|
| 1 | Intro — the actual bill | 0 – 5.0 | Show the real two-page bill; circle the 3 NM-specific regions in cerise. |
| 2 | Import & export energy | 4.7 – 15.0 | Two numbers, two directions: 551 kWh import, 399 kWh export. |
| 3 | The two rates + ERC | 14.7 – 31.0 | Import rate ₱14.23 (full retail) vs export rate ₱7.7552 (MBGC); ERC Reso 15, §13. |
| 4 | Credit = export × MBGC | 30.7 – 48.1 | 399 × ₱7.7552 = −₱3,094.32 credit; roll-over rule (ERC Reso 15, §18). |
| 5 | Applied to your bill | 47.6 – 63.2 | ₱7,838.85 gross − ₱3,094.32 credit = ₱4,744.53 amount due. |
| 6 | Lifetime savings | 62.7 – 75.2 | ₱3,094.32 × 12 × 20 yrs = ₱880,910.40 (and 30-yr = ₱1,113,955.20). |
| 7 | Questions? / Contact | 74.7 – 86.9 | Website, hotline 16211, socials, Meralco logo. |

## The Bill Data (single source of truth)
These exact values drive the whole video. Do not change them.

```js
const BILL = {
  period:     '16 Dec 2025 – 15 Jan 2026',
  billDate:   '15 Jan 2026',
  dueDate:    '26 Jan 2026',
  customer:   'Residential',
  importKwh:  551,
  exportKwh:  399,
  importRate: 14.23,     // ₱/kWh full retail (Total Energy Amount ÷ import kWh)
  exportRate: 7.7552,    // ₱/kWh MBGC (Monthly Blended Generation Cost)
  credit:     3094.32,   // 399 × 7.7552
  gross:      7838.85,   // Total Energy Amount
  amountDue:  4744.53,   // gross − credit
  ercReso:    'ERC Resolution No. 15, Series of 2025',
};
// Lifetime: credit × 12 × 20 = 880,910.40 ; × 12 × 30 = 1,113,955.20
```

Formatting rules:
- Peso glyph **₱** + thousands separators, **2 decimals** for money (`₱3,094.32`); rates that need precision show **4 decimals** (`₱7.7552/kWh`).
- Energy in **kWh**, capacity in **kWp**. Tabular/lining numerals (`font-variant-numeric: tabular-nums`) for all animated counters.

## Voiceover script (for production VO recording)
British male English, rate 1.0. Each line is timed to its absolute start (a new line cancels the previous, so lines must read fully inside their window).

```
0.5   Let's read a Meralco Net-Metering bill and watch the savings grow.
5.6   Every bill tracks two numbers, moving in two directions.
9.1   Import: 551 kilowatt-hours drawn from the grid.
12.6  Export: 399 kilowatt-hours of solar, sent back.
16.1  Each direction has its own rate.
19.2  You buy at full retail — about 14 pesos a kilowatt-hour.
23.1  Exports earn only the generation charge — under 8 pesos.
27.4  And that export rate is mandated by regulators, under ERC Resolution 15.
32.1  So where does your credit come from?
35.6  Multiply your export energy by the export rate,
39.1  and you earn about 3,094 pesos in credit.
43.0  And under Section 18, unused credits roll over — they never expire.
48.1  That credit goes straight to work.
51.2  Start with the total energy amount, 7,838 pesos.
55.1  Subtract your Net-Metering credit,
57.3  and your charges fall to 4,744 pesos.
60.8  Every kilowatt-hour you export shortens your solar payback.
64.7  And those credits really add up.
67.8  Averaged across a year, over a 20-year system life,
72.1  that's over 740,000 pesos in lifetime savings.
76.0  Questions about Net-Metering?
77.8  Reach Meralco online, or call hotline 1 6 2 1 1. We're here to help.
```

## Design Tokens

### Colors (light-mode Meralco Modern)
```
Brand / accents
  electric        #171C8F   (brand, capacity, regulatory cards)
  electricLight   #2630C9
  sky             #00B7BD   (primary action / brand accent)        ← tweakable
  skyLight        #00D4DB
  seafoam         #1BB39A
  organic         #5E9E00   (export / savings / "active" green)     ← tweakable
  organicLight    #84BD00
  solar           #D9920A   (import / energy / "pending" amber)     ← tweakable
  solarLight      #F4AF23
  cerise          #EF426F   (danger / cancelled / "notice" circles)
  orange (logo)   #F26722   (logo mark ONLY — never a UI accent)

Neutrals (light)
  page            #EEF1F8   (video background)
  surface         #FFFFFF   (cards)
  panel           #F7F8FC
  navy            #0D1033   (headings / primary text)
  body            #4A5080   (body text)
  muted           #8B90B0   (captions / secondary)
  border          #D4D7E8   (hairline borders)

Highlight fills used: organic credit box bg #F3FAE4 ; 30-yr muted box #F6F7F9
```
The three "tweakable" colors above are exposed as in-design tweaks (import / export / brand). Defaults are the values shown.

### Typography
- **Family:** `Inter` (300–900), Google Fonts. (Brand face is *Trade Gothic Next*; Inter is the working substitute.)
- **Mono:** `JetBrains Mono` (only used incidentally).
- Scale used in the 1920×1080 canvas (px):
  - Scene title (centered, Scene 1/6/7): **56–70** / weight 800 / letter-spacing −0.025 to −0.03em / color navy.
  - Section title (top-left `TitleTL`): **49** / 800 / −0.02em / navy.
  - Eyebrow (`Eyebrow`): **22** / 800 / UPPERCASE / letter-spacing **0.2em** / color = scene accent.
  - Card eyebrow/label: **17** / 800 / UPPERCASE / 0.12–0.16em.
  - Big metric / counters: **45–90** / 800 / −0.02 to −0.03em / navy (or accent for emphasis totals).
  - Body in cards: **20–28** / 500–600 / line-height ~1.45–1.55 / color body.
  - Caption / table label: **13–15** / 700–800 / UPPERCASE / 0.1–0.18em / muted.
- **Casing:** headlines sentence case; eyebrows/labels UPPERCASE w/ wide tracking; buttons sentence case.

### Spacing, radii, shadow
- Spacing scale (4-based): 4 / 8 / 12 / 16 / 24 / 32 / 48.
- Radii: cards **16–18px**, inputs/buttons **12px**, small controls **6px**, pills **999px**, big totals **18–24px**.
- Shadow (light-mode soft, blue-tinted):
  ```
  sm: 0 1px 2px rgba(13,16,51,.06), 0 2px 6px rgba(13,16,51,.06)
  md: 0 4px 10px rgba(13,16,51,.08), 0 10px 30px rgba(13,16,51,.10)
  lg: 0 10px 24px rgba(13,16,51,.10), 0 30px 70px rgba(13,16,51,.16)
  ```
- Emphasized cards add a **3px colored top border** (`borderTop: 3px solid <accent>`).

## Animation & Motion
- **Timeline model:** a single `Stage` owns a clock (0→88s, 60fps). Each scene is a `Sprite` mounted only inside its `[start, end]` window. Children read the **absolute stage time** via `useTime()` and derive their own progress.
- **Reveal primitive (`In`):** opacity 0→1 with optional translate (default `y: 22px`), x, scale, and blur, eased. Used for nearly every element's entrance, each with its own `start` and `dur` (typically 0.5–0.8s).
- **Counters (`AnimatedNumber`):** animate `from → to` over `dur`, tabular numerals, configurable decimals/prefix/suffix.
- **Easing:** default `easeOutCubic` for entrances; counters also easeOutCubic. No bounce. Short, confident moves.
- **`seg(t, start, dur)`** helper = clamped eased 0→1 progress for ad-hoc fades (e.g. ring/marker opacity).
- **Bill annotations:** rings/loupes are drawn over the bill photos. `RingBox` = absolutely-positioned bordered box with a colored glow (`0 0 0 4px <c>22, 0 6px 18px <c>44`); `Loupe` = a magnified crop of the HD bill image inside a colored-border window, with optional sub-region highlights.
- **Reduced motion / export:** for an MP4/headless render the visible end-state must be the base; animate *from* hidden so a static frame still shows content.

## Components / Building Blocks
Reproduce these as composable pieces:
- **`Bg`** — page background: flat `#EEF1F8` + N radial blooms (`{x,y,r,c,a}`) + 60px grid at `electric08`.
- **`Eyebrow`** — uppercase tracked accent label.
- **`Pill`** — rounded chip, tinted bg `<color>18`, 1.5px `<color>66` border.
- **`Card`** — white, radius 16, hairline border, `shadow.md`, 3px colored top border.
- **`TitleTL`** — top-left eyebrow + 49px title block.
- **`BillDoc`** — renders the two HD bill page images (p1 851×1114, p2 851×1120) side-by-side scaled to a target width; exposes a `place(region)` mapper to position rings/tags in page-pixel space.
- **`RingBox`** — highlight ring (solid/dashed) with glow.
- **`Loupe`** — magnifier crop of an HD bill region, colored border, optional inner highlight boxes.
- **`MeterStat` / `RateMini` / `EqTile` / `FlowRow`** — the metric/equation/row cards used in scenes 2–6.
- **`Social`** — contact row (icon tile + label + handle) in scene 7.
- **Icons:** Tabler Icons (outline), `viewBox 0 0 24`, `stroke-width 2`, round caps/joins, `fill:none`. A curated inline subset is in `atoms.jsx` (`SolarIcon`, `BoltIcon`, `LeafIcon`, `CheckIcon`, `ReceiptIcon`, `CalcIcon`, `GovIcon`, `PhoneIcon`, `GlobeIcon`, `MailIcon`, social glyphs). Source from `@tabler/icons` in production.

## Bill image regions (page-pixel coordinates)
Annotations are mapped onto the bill photos. Regions carry a `page` (`p1`/`p2`) and `{x,y,w,h}` in that page image's own pixel space (p1 = 851×1114, p2 = 851×1120):
```
rateBox    p1  x6   y316 w392 h96    NM rates + import/export energy block
importVal  p1  x264 y332 w92  h26    "551 kWh" value
exportVal  p1  x264 y369 w92  h26    "399 kWh" value
importRate p1  x4   y336 w190 h40    "Your rate – Import / ₱14.23 per kWh"
exportRate p1  x4   y372 w190 h40    "Your rate – Export / ₱-7.76 per kWh"
compSum    p1  x418 y288 w414 h272   Bill Computation Summary
compNM     p1  x418 y531 w414 h22    circled NM export line
p2nm       p2  x446 y388 w386 h42    Net Metering Export Energy detail (credit)
p2row      p2  x446 y410 w386 h20    circled NM-export row
p2charges  p2  x446 y368 w386 h96    Total Energy → Charges (amount due)
```

## Assets
All in `assets/` (copied into this bundle):
- `bill-p1-hd.png`, `bill-p2-hd.png` — **HD** scans of the two bill pages (used for sharp loupes/rings). Primary assets.
- `bill-p1.png`, `bill-p2.png`, `bill-full.png` — lower-res / combined variants.
- `meralco-logo.webp` — full lockup (orange mark + "MERALCO" + tagline). Used in scene 7.
- `meralco-mark.webp` — square mark only (compact use).
- Fonts: **Inter** + **JetBrains Mono** from Google Fonts (CDN links in the HTML `<head>`).

> The bill scans contain **real sample data**. Confirm with stakeholders whether any account-identifying details on the scans need redaction before public release.

## Files in this bundle
- `NM Bill Explainer.html` — the playable explainer (with voiceover + tweaks panel). Entry point.
- `Export MP4.html` — the demo in-browser MP4 export harness (auto-records on load, downloads `NM-Bill-Explainer.mp4`).
- `animations.jsx` — the timeline engine (`Stage`, `Sprite`, `useTime`, `useTimeline`, `Easing`, `interpolate`, `animate`, `clamp`).
- `explainer/atoms.jsx` — palette `C`, `BILL` data, formatting helpers, `In`, `AnimatedNumber`, `Eyebrow`, `Pill`, `Bg`, icons, bill region map `R`.
- `explainer/billview.jsx` — `BillDoc`, `RingBox`, `Loupe` (the bill-photo viewer + annotations).
- `explainer/scenes_a.jsx` — scenes 1–3 + shared `TitleTL`, `BillPanel`, `Card`.
- `explainer/scenes_b.jsx` — scenes 4–7 + `EqTile`, `OpSign`, `FlowRow`, `Social`.
- `explainer/narrator.jsx` — Web Speech API voiceover synced to the timeline (+ script).
- `explainer/app.jsx` — the `Stage`, scene sequencing, and tweaks panel wiring.
- `explainer/recorder.js`, `explainer/recorder_app.jsx` — the MP4 export logic (headless mount + frame capture/encode).
- `explainer/tweaks-panel.jsx` — the in-design tweak controls scaffold.
- `assets/` — bill scans, logos.

## Recommended production approach
1. **Remotion** is the cleanest target: each scene → a `<Sequence>` with the same start/duration; `useCurrentFrame()` replaces `useTime()`; render to MP4 at 1920×1080 @ 30/60fps. Reuse the tokens, copy, and region map verbatim.
2. Replace the browser TTS with a **recorded VO track** (script above) and lay it on the audio timeline at the listed timestamps.
3. Keep the bill **HD PNGs** as the annotation base; rings/loupes are coordinate-mapped, so they port directly.
4. Preserve exact numbers, peso/decimal formatting, and the cerise "notice" framing for NM-specific bill regions.
