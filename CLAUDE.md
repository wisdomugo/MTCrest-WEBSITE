# Mountain Crest Schools — Project Memory

Static multi-page website for Mountain Crest Schools, a premium model
primary/secondary school in Owerri, Imo State, Nigeria. Dual curriculum:
Nigerian national pathway (WAEC/NECO) + Cambridge International (IGCSE),
across four divisions (Early Years → Senior Secondary). Client engagement
goal: increase enrollment inquiries.

## File structure — one shared CSS, one shared JS, always

```
/index.html          — homepage (built, approved)
/about.html           — built, approved
/academics.html        — built
/styles.css            — SHARED across every page. One canonical file.
/index.js               — SHARED behaviour (nav, reveal animations,
                          carousels, count-up, etc).
```

Every page's `<head>` must link the same two files the homepage does:
```html
<link rel="stylesheet" href="styles.css" />
<script src="index.js" defer></script>
```
Never create a page-specific stylesheet or script unless explicitly asked.

## Design tokens (in `:root` of styles.css — never hardcode a value that already has a token)

- `--mc-navy` #1A4B6E (primary) · `--mc-gold` #C9A84C (accent) ·
  `--mc-green` #2D7A56 (secondary) · `--mc-offwhite` #F5F5F0 ·
  `--mc-charcoal` #1C1C1C (dark sections) · `--mc-white` ·
  `--mc-text-body` · `--mc-text-muted`
- Fonts: `--font-display` (Cormorant Garamond, headings), `--font-body`
  (Inter, everything else)
- Spacing: `--space-xs` → `--space-2xl` (8px base scale)
- Radii: `--radius-sm/md/lg/pill`
- Transitions: `--transition-fast` (0.2s) / `--transition-base` (0.3s) /
  `--transition-slow` (0.55s)

Background rhythm: sections alternate white → off-white → white →
charcoal (sparingly, for drama) → navy (CTA/footer). Continue this
alternation on new pages.

## Utility layer (already extracted — reuse before writing anything new)

| Utility | Purpose | Variants |
|---|---|---|
| `.u-eyebrow` | small gold uppercase label above a heading | `--muted` (dark bg) |
| `.u-section-heading` | large Cormorant H2, navy default | `--on-dark` (white, dark sections) |
| `.u-gold-rule` | short 2px gold divider | override `width` per call-site |
| `.u-header-block` | centred eyebrow+heading+subtext wrapper | override `max-width` per call-site |
| `.u-frosted-panel` | glassmorphism base | `--light`, `--heavy` (unused, available) |
| `.u-arrow-link` | gold link, arrow nudges right on hover | `--underline` (navy text, gold underline at rest, flips on hover) |
| `.u-pill` | generic pill | `--gold`, `--frosted-dark`, `--translucent` (unused, available) |

**Nuance:** two arrow-link call sites that look similar aren't always the
same variant — always check the actual hover colour direction in the CSS
(gold→navy or navy→gold?) before picking a modifier.

## Workflow for building any new page

1. **Read before writing.** Read the current `styles.css` in full (at least
   the utility layer + likely-reused sections) before producing HTML. Never
   assume what a class does from memory — verify against the file.
2. **Classify every section into a bucket:**
   - **A — Exact reuse:** header/nav, mobile menu, footer. Copy verbatim
     from `index.html`. No CSS changes.
   - **B — Utility-covered:** matches an existing utility pattern. Build
     with existing classes + a layout wrapper. No CSS changes beyond maybe
     a small layout-only rule.
   - **C — Genuinely new:** needs a component that doesn't exist yet.
     Append new CSS in a labelled block:
     ```css
     /* ============================================================
        [PAGE NAME] — [SECTION NAME]
        [one-line description]
     ============================================================ */
     ```
     Always use existing tokens. If a new rule looks likely to recur on a
     third page, flag it before silently duplicating it.
3. **Never rename/restructure an existing class** to make room for a new
   one without asking first (that's deferred "Path B" work — see below).
4. **Delivery:** if a page only needed Bucket A/B, just the new HTML file.
   If Bucket C was used, also output the complete updated `styles.css`
   (never a diff/snippet). If new shared JS behaviour was needed, also
   output the complete updated `index.js`. State what was added to
   `styles.css` and why, every time it's touched.
5. **Verify before calling it done:** brace balance in `styles.css` if
   edited; every new class in the HTML has a matching definition; tag
   balance in the new HTML.

## Deferred "Path B" work

Renaming utility classes for true genericity is intentionally deferred.
Only do it if explicitly requested:
1. Confirm exactly which class is being renamed and what the new generic
   rule should contain.
2. Rename the CSS selector.
3. Grep every usage across **every HTML file in the project**, not just
   the page that prompted it.
4. Update every usage in the same pass.
5. Re-verify no visual regression before handing back files.
Never rename in CSS while leaving any HTML file referencing the old name.

## Current build status

- **Homepage** (`index.html`) — built, approved.
- **About Us** (`about.html`) — built, approved. Uses a docked sidebar
  layout (inspired by oakhillschool.org).
- **Academics** (`academics.html`) — built. Covers Nigerian + Cambridge
  pathways across all four divisions.
- **Not yet started:** Admissions (bonus feature), Facilities (with
  Gallery embedded), News & Events (with Blog as a filterable category),
  Contact Us, Careers.

## Known issues — confirm/resolve before building further pages

- `index.js`'s facilities-slider IIFE may lack a guard clause for pages
  without facilities markup — this can silently kill subsequent scripts
  (stats counter, newsletter form) on interior pages. **Check the actual
  local file first** — may already be fixed.
- `about.html` may still link a separate `styles2.css` instead of the
  canonical `styles.css`. The Academics build reconstructed shared
  interior-page components into `styles.css` — **diff against the local
  file before overwriting anything.**
- Cross-page links pending: homepage Academics "Learn More" links,
  pathway/division card links, and the main nav "Academics" placeholder in
  both `index.html` and `about.html` need to resolve to `academics.html`
  with correct anchors.

## Reference sites

- oakhillschool.org — sidebar nav, staff photography style
- emeraldschools.com

## Working style

- Prefer section-by-section iteration: standalone previews before full-page
  assembly; discuss design before writing code for complex new components.
- Present A vs. B design variants for directional decisions.
- Prefer seeing a rendered result, then adjusting, over approving a written
  spec upfront.
- If file state contradicts an assumption above, the file wins — restart
  the build from the actual confirmed content.

## Stack & tools

HTML, CSS, vanilla JS/DOM, React, Node.js. Editor: VS Code. Fonts:
Cormorant Garamond + Inter via Google Fonts.
