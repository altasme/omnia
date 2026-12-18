---
name: Omnia Bio Wellness
description: A verified-first biotechnology and wellness storefront: white grounds, emerald bands, ruled editorial type, one live glass molecule over water.
colors:
  emerald: "#064E45"
  forest: "#0B6255"
  teal: "#248F85"
  mint: "#B7DDD3"
  pale-green: "#F0F5EC"
  off-white: "#F7F9F7"
  charcoal: "#202B29"
  silver: "#DDE5E2"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: "Funnel Display Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "5rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Funnel Display Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "3rem"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.028em"
  title:
    fontFamily: "Funnel Display Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  lead:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.6
  nav:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.6
rounded:
  brand: "4px"
  full: "9999px"
spacing:
  section-mobile: "64px"
  section-desktop: "96px"
  gutter-mobile: "20px"
  gutter-desktop: "40px"
  container: "1280px"
  control-height: "48px"
components:
  button-primary:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.brand}"
    padding: "0 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.forest}"
  button-outline:
    backgroundColor: "{colors.white}"
    textColor: "{colors.emerald}"
    typography: "{typography.label}"
    rounded: "{rounded.brand}"
    padding: "0 24px"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.white}"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.emerald}"
    typography: "{typography.label}"
    rounded: "{rounded.brand}"
    padding: "0 24px"
    height: "48px"
  button-light-hover:
    backgroundColor: "{colors.mint}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.charcoal}"
    typography: "{typography.body}"
    rounded: "{rounded.brand}"
    padding: "0 16px"
    height: "48px"
  nav-link:
    textColor: "{colors.charcoal}"
    typography: "{typography.nav}"
  nav-link-active:
    textColor: "{colors.emerald}"
  chip-category:
    textColor: "{colors.charcoal}"
    rounded: "{rounded.brand}"
    padding: "0 16px"
    height: "44px"
  badge:
    backgroundColor: "{colors.pale-green}"
    textColor: "{colors.forest}"
    rounded: "{rounded.brand}"
    padding: "4px 10px"
  badge-dark:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.white}"
  product-placeholder:
    backgroundColor: "{colors.pale-green}"
    textColor: "{colors.emerald}"
    rounded: "0px"
  verification-label-header:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.white}"
    rounded: "{rounded.brand}"
    padding: "12px 16px"
---

# Design System: Omnia Bio Wellness

## Overview

**Creative North Star: "The Glass on Still Water"**

Omnia is a clear glass vessel on still water: pale, exact, and quiet. The interface behaves like a laboratory label set in editorial type, where structure comes from ruled lines and emerald ground rather than decoration, and trust is carried by evidence laid out plainly. One authored moment, the live glass molecule over water in the hero, supplies all the atmosphere; every other surface is still, white and typographic.

The system is deliberately reserved. PRODUCT.md's positioning (verification before presentation) is expressed visually by keeping evidence in ruled rows and refusing decoration that implies more than the record shows. The client's reference image is deliberately not used; the hero is an original WebGL2 raymarched glass molecule over water (`src/components/hero/glassShader.ts`), with still posters in `public/images/hero` shown first, for reduced motion, and when WebGL is unavailable.

**Key Characteristics:**
- White grounds with a single Pale Green band and Emerald bands that continue the hero water
- Funnel Display headings at weight 500 with tight negative tracking, Inter for everything operable
- Hairline Silver rules replace cards, boxes and shadows
- 4px radius, 48px controls, sentence-case Inter 600 buttons
- Verification Label as the signature component
- Motion limited to the hero, working feedback, and page and accordion transitions; reduced motion respected

## Colors

A palette of one deep green family on white, with Mint as the only light accent and Pale Green as the single tinted ground. Tailwind's default colors are reset, so only these nine tokens exist.

### Primary
- **Deep Emerald** (#064E45): Primary buttons, all headings, footer and announcement ground, closing call-to-action band, the hero's water ground, selection text.
### Secondary
- **Forest** (#0B6255): Links, hover state of primary actions, category and field-name text, the 3px focus ring, caret color, small icons.
### Tertiary
- **Reef Teal** (#248F85): Scrollbar thumbs and large decoration only. Never small text.
### Neutral
- **Mint** (#B7DDD3): Text and rules on Emerald, hover fill of light buttons, ghost button border, text selection ground, focus ring on dark grounds.
- **Pale Green** (#F0F5EC): The one tinted section band, product placeholder tile, badge ground.
- **Off White** (#F7F9F7): Image wells behind product photography, verification note footer.
- **Green Charcoal** (#202B29): Body text, at 80 to 85 percent opacity for secondary copy.
- **Silver Mist** (#DDE5E2): All 1px rules, card and placeholder borders, header underline.
- **White** (#FFFFFF): Main background and input fill.

### Named Rules
**The Verified Surface Rule.** Information appears as a record, never as a claim: evidence is set in ruled rows (Verification Label, Ledger), and anything unverified is absent rather than softened.
**The Teal Is Decoration Rule.** Reef Teal (#248F85) is for large type, rules, scrollbars and decoration only. Small text uses Forest (#0B6255) or Emerald.

## Typography

**Display Font:** Funnel Display (variable, via @fontsource-variable, with Helvetica Neue and Arial fallbacks)
**Body Font:** Inter (400, 500, 600 Latin subsets, with system-ui fallback)

Funnel Display is set at weight 500 with tight negative tracking and balanced wrapping, giving headings a crisp, engineered voice. Inter stays at 16px for reading and operation. Headings are always Emerald.

### Hierarchy
- **Display** (500, clamp(2.5rem, 6vw, 5rem), line-height 1, tracking -0.035em): Home hero h1. Inner page titles step down to clamp(2.25rem, 5vw, 4rem).
- **Headline** (500, clamp(1.875rem, 3.6vw, 3rem), line-height 1.04, tracking -0.028em): Section h2 and the empty-collection statement.
- **Title** (500, clamp(1.25rem, 1.8vw, 1.5rem), line-height 1.2, tracking -0.02em): h3, product names, trust titles. Ledger terms and accordion questions use the display face at 1.5 to 2.25rem.
- **Body** (400, 16px, line-height 1.6): Running copy, with `text-wrap: pretty`. Secondary copy sits at 0.9375rem.
- **Lead** (400, 1.125rem rising to 1.1875rem from 768px, line-height 1.65): Intro paragraphs under headings, max about 36 to 42rem.
- **Label** (600, 0.9375rem): Buttons. Navigation is 500 at 0.9375rem; field labels are 600 at 0.8125rem in Emerald.
- **Price**: Funnel Display 500 with tabular figures, Emerald, tracking -0.02em.

### Named Rules
**The Display Face Is for Names Rule.** Funnel Display carries headings, product names, prices and ledger terms; Inter carries everything a visitor reads or operates.

## Layout

A single 1280px container (`.container-x`) with 20px gutters, 40px from 768px. Sections use 64px vertical padding, 96px from 1024px, on a 12-column grid with asymmetric splits such as 5/6 with a one-column gap (title left, content right) and 4/7 for FAQ. Product grids run 1 column, 2 from 480px, and 3 or 4 from 1024px, with 24px column and 48px row gaps. The header is sticky, 76px tall (84px from 1024px) beneath a 36px announcement bar. Anchor scroll padding is 120px. Breakpoints used: 420px, 480px, 640px, 768px, 1024px.

Rhythm alternates white, one Pale Green band, and Emerald bands (trust bar, closing call to action, footer). Rows are divided by Silver hairlines.

## Elevation & Depth

Flat. Depth comes from tonal grounds (White, Off White, Pale Green, Emerald) and 1px hairlines. Two soft shadows exist and nothing else casts one.

**Shadow Vocabulary**
- **floating-contact** (`0 8px 24px -6px rgba(6,78,69,0.55)`): The round floating contact button.
- **drawer-edge** (`-12px 0 32px -12px rgba(32,43,41,0.35)`): The bag drawer's leading edge.

### Named Rules
**The Rules Not Boxes Rule.** Structure comes from 1px silver hairlines between rows, never from stacked cards, side stripes or tinted panels.
**The One Authored Moment Rule.** The hero glass molecule is the only authored motion. Everything else is a 200 to 340ms functional transition, and reduced motion collapses all of it.

## Shapes

One radius, 4px (`--radius-brand`), on buttons, inputs, chips, badges, the verification label and product image wells. The floating contact button and bag count pill are the only fully round shapes, and the logo emblem is round because it is supplied that way. Product placeholder tiles are square-cornered and bordered Silver. Borders are 1px; the outline button and verification label use 1px Emerald.

## Components

### Buttons
Direct and compact: 48px minimum height, 4px radius, 24px horizontal padding, Inter 600 at 0.9375rem, sentence-case labels, 200ms color transition, 50 percent opacity when disabled.
- **Primary:** Emerald fill, white text; Forest on hover.
- **Outline:** Transparent with 1px Emerald border and Emerald text; fills Emerald with white text on hover.
- **Light:** White fill, Emerald text, for Emerald grounds; Mint on hover.
- **Ghost:** 1px Mint border and Mint text on Emerald; fills Mint with Emerald text on hover.
- **Focus:** 3px Forest outline with 3px offset (Mint inside `.on-dark`).

### Inputs
48px tall, 4px radius, white fill, 1px border of Charcoal mixed 60 percent with white, 16px side padding, placeholder at Charcoal 62 percent mixed with white, Forest caret. Labels are 0.8125rem 600 Emerald above the field. Search uses a leading icon with extra left padding.

### Navigation
Inter 500 links in Charcoal on a white sticky bar with a Silver bottom border. Active and hover show a 2px Emerald underline that scales in from the left; hover text shifts to Forest. Mobile uses a menu panel and a search icon link at 48px. The announcement bar above is Emerald with Mint 0.8125rem text.

### Chips
44px-tall category links with a 1px Silver border and 4px radius that darkens to Emerald on hover. Badges are small 4px-radius tags in Pale Green on Forest, or Emerald with white text for "Sample".

### Product Card
Unframed. A 4:5 image well (Off White) with a slow 500ms scale of 1.03 on hover, a Forest category line, a title-scale display name that turns Forest on hover, a two-line clamped description at 80 percent Charcoal, and a display-face price (or "Price on request" in Inter 500). Missing images show the Pale Green placeholder tile with the name and "Image coming soon".

### Verification Label (signature)
A figure with a 1px Emerald border: an Emerald header bar holding the title in the display face and "Omnia Bio Wellness" in Mint, ruled field rows (field name in Forest 500, value in Charcoal 500, 8.5 to 10rem first column), and an Off White note footer.

### Ledger
A ruled two-column definition list: display-face term (Emerald, or white on Emerald) at 5 columns, lead-size statement at 6 columns, Silver (or Mint at 40 percent) rules above each row. A two-by-two variant keeps the same rules.

### FAQ Accordion
Radix accordion between Silver rules. Questions are display-face 1.25 to 1.5rem Emerald in a 56px minimum trigger; a light Plus icon in Forest rotates 45 degrees when open; content animates height in 260ms.

## Do's and Don'ts

### Do:
- **Do** use Emerald (#064E45) for primary buttons, headings and the footer ground, with Forest (#0B6255) as the hover and link color.
- **Do** keep every control at 48px minimum height with a 4px radius, and sentence-case labels in Inter 600.
- **Do** set headings in Funnel Display weight 500 with negative tracking (-0.028em), balanced wrapping.
- **Do** separate rows and sections with 1px Silver (#DDE5E2) rules, and let the single Pale Green (#F0F5EC) band break the white rhythm.
- **Do** show the 3px Forest focus ring (Mint on dark grounds via .on-dark) on every interactive element.
- **Do** use 96px desktop and 64px mobile section padding inside a 1280px container.
- **Do** render a missing product image as the Pale Green placeholder tile with the product name and Image coming soon.

### Don't:
- **Don't** add eyebrows, kickers, numbered sections or gradient text.
- **Don't** build glass cards, backdrop blur, or colored side stripes; the glass belongs only to the hero shader.
- **Don't** use Reef Teal (#248F85) for small text.
- **Don't** introduce a color outside the nine brand tokens; Tailwind's default palette is reset.
- **Don't** use the client reference image anywhere; the hero is the original shader and its posters.
- **Don't** use uppercase button labels; the only spaced caps is the Bio Wellness wordmark lockup in the logo, which is a brand lockup and not a pattern for labels.
- **Don't** add hard offset shadows; depth is hairlines, with one soft shadow reserved for the floating contact button and the bag drawer.
- **Don't** use em or en dashes in copy.

## Admin console (/admin)

The admin is product UI for staff, not the storefront, so it follows its own compact scale on the same nine brand tokens.

- **Shell:** Emerald sidebar (256px, drawer on phones) with grouped navigation (Overview, Sales, Storefront, Settings), a white top bar with breadcrumbs, content on Off-white, white cards with a 1px Silver border and a hairline shadow.
- **Type:** Inter only. Page titles 1.5rem 650, card titles 1rem 600, body 0.9375rem. Table headers are small uppercase Inter 600 on Off-white, a deliberate admin exception to the storefront's no uppercase labels rule.
- **Controls:** 44px inputs with a 6px radius, 40px buttons, 8px cards. Visible 2px Forest focus ring (Mint on the sidebar). Switches replace bare checkboxes for on/off settings.
- **Status:** one badge family. Processing is amber, Shipped out is Mint on Pale Green, Completed is Emerald, errors are a restrained red. These semantic tones exist only inside the admin.
- **Structure:** every page is a PageHeader (title, one line of help, actions) over Cards. Lists have tabs with counts, search, and a card layout on phones. Forms put long content in cards on the left and status and options in a sticky panel on the right.

