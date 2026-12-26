---
name: CampusSaathi
description: A food marketplace look for honest mess ratings
colors:
  surface: "#ffffff"
  wash: "#f6f5f1"
  ink: "#1d1a14"
  soft: "#5f5a4f"
  line: "#e5e2d9"
  edge: "#8c8677"
  ink-hover: "#3b362b"
  haldi: "#ffc629"
  haldi-soft: "#fff3cf"
  good: "#1a7a3c"
  okay: "#7a6400"
  down: "#b3261e"
  down-bg: "#fdecea"
  up: "#17713f"
  up-bg: "#e6f5eb"
typography:
  display: { fontFamily: Onest, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }
  heading: { fontFamily: Onest, fontWeight: 600, letterSpacing: "-0.01em" }
  body: { fontFamily: Onest, fontSize: "16px", fontWeight: 400 }
rounded:
  tag: "8px"
  control: "12px"
  card: "16px"
  panel: "24px"
---

# Design

Replaces the mint and teal look in ROADMAP.md (26 December 2026). Tokens live in `app/globals.css`.

## Overview

White page, one haldi yellow field, near-black buttons and large food photos. The food brings the colour; the interface stays quiet.

## Colors

- **Haldi** is the brand colour, for the hero, logo and selected tab. Text on it is always ink.
- **Ink** is for text and main buttons.
- **Edge** is the border of anything you tap or type in (3:1 or more on white). **Line** is only for dividers.
- **Green and red** are only for ratings, veg marks and monthly change. Never use them for buttons.
- Rating box: green from 4.0, olive from 3.0, red below 3.0.

## Typography

Onest only, in weights 400, 500 and 600. Size and colour make the hierarchy, not weight. Body is 16px or larger; 14px is only for small labels. Load the `latin-ext` subset, because it holds the rupee sign.

## Components

- **Mess card:** no border or shadow. Photo on the left on a phone, on top from 640px.
- **Monthly change (the signature):** arrow, word and colour in a tinted band. It is joined to the photo on a laptop and runs under the whole card on a phone. It always says "vs last month", in the band or in a title above it.
- **Button:** `components/button.tsx`. Ink for the one main action, white with an `edge` border for the rest. 44px tall. Disabled is a solid grey with readable text, never faded.
- **Text link:** `components/text-link.tsx`. Always underlined; the line thickens on hover. Links to other sites get a small arrow.
- **Menu link:** `components/nav-link.tsx`. A haldi line marks the current page.
- **Input and drop-down:** share `components/field.ts`. `edge` border, ink on hover and focus, 16px text.
- **Chip:** a link, 44px tall. On the list page it shows how many messes a tap would leave. When on: haldi fill, ink border, and a cross.
- **Rating chart:** `components/rating-chart.tsx`. Four bars from zero, each with its number. This month is ink, older months are `edge`. A month with fewer than 5 students is a dashed box, never a bar.
- **Score bars:** ink on `line`, always with the number.
- **Bottom bar:** WhatsApp and Call stay fixed at the bottom of a mess page below 1024px. Closed messes have none.
- **Choice:** `components/choice.tsx`, a radio button drawn as a box at least 48px tall. When picked: haldi fill, thick ink border and heavier text.
- **Form error:** red words under the field that say what to do. The first one gets the focus.
- **Form button:** `components/submit-button.tsx`. Turns grey and says what is happening, such as "Deleting". Deleting is never red, because red is only for ratings.
- **Dialog:** rises from the bottom on a phone, centred on a laptop.
- **Icons:** Lucide drawings in `components/icons.tsx`, 1.5px line, two sizes: `medium` beside labels and `small` inside controls.
- **Spacing and corners:** steps of 4px. Inner radius is the outer radius minus the padding.

## Do and don't

- Do use real food photos. Credit borrowed ones in `lib/photo-credits.ts`.
- Do keep the turning thali as the only entrance animation.
- Don't zoom photos on hover. Underline the name.
- Don't put cards inside bordered boxes, or add gradients and glows.
- Don't copy the logo, red, or wording of Zomato, Blinkit or BigBasket.
