---
name: mountain-crest-page-builder
description: Use this skill whenever building, editing, or reviewing any page of the Mountain Crest Schools website project (index.html, styles.css, index.js, or any new page like about.html, admissions.html, academics.html, etc). This covers the shared-stylesheet workflow, the design system tokens, the utility class layer, and the delivery format for new pages. Trigger this skill any time the user asks to build a new page, add a section, lift/reuse part of the homepage (header, footer, nav, hero, etc) into another page, modify styles.css, or asks "how should we build the next page." Do not use generic from-scratch HTML/CSS conventions for this project — always check this skill first since the project has an established design system and shared-file structure that must be followed.
---

# Mountain Crest Schools — Page Builder Workflow

This skill encodes the standing workflow for building every page of the Mountain
Crest Schools static website beyond the homepage. The project deliberately uses
**one shared `styles.css` and one shared `index.js` across every page** — there
is no per-page stylesheet. This skill exists so that discipline holds automatically
on every future page, without the user needing to re-explain it each time.

## Project file structure

```
/index.html        — homepage (already built, do not casually restructure)
/styles.css         — SHARED across every page. One file. Always.
/index.js           — SHARED behaviour across every page (nav, reveal animations,
                       carousels, count-up, etc). New shared interactions go here.
/about.html, /admissions.html, etc. — new pages, built as needed
```

Every new page's `<head>` must link the same two files homepage does:
```html
<link rel="stylesheet" href="styles.css" />
<script src="index.js" defer></script>
```
Never create `about.css`, `admissions.js`, or any page-specific stylesheet/script
file unless the user explicitly asks for an exception.

## The core workflow for building any new page

Follow these steps in order, every time, without skipping:

### 1. Read before writing
Before producing any HTML for the new page, read the current `styles.css` in
full (or at minimum, grep for the utility layer and any section likely to be
reused) and re-read the relevant parts of `index.html` if a section is being
lifted verbatim (header/nav, mobile menu, footer). Never assume what a class
does from memory — verify against the actual file, since this project has
already caught real mistakes (e.g. assuming `.ac-link` was the gold→navy arrow
variant when it was actually the navy→gold underline variant) by checking first.

### 2. Classify every section of the new page into one of three buckets

**Bucket A — Exact reuse.** Header/nav, mobile menu, footer, and any other
piece the user says should be "lifted as-is." Copy the HTML markup verbatim
from `index.html` into the new page. No CSS changes needed — the rules already
exist and already work.

**Bucket B — Utility-covered.** A new section that is structurally one of the
patterns already abstracted into the utility layer (see below). Build the new
section's HTML using the existing utility classes (`u-eyebrow`, `u-section-heading`,
`u-gold-rule`, `u-header-block`, `u-frosted-panel` + modifier, `u-arrow-link` +
modifier, `u-pill` + modifier) plus any layout wrapper the section specifically
needs. No CSS changes needed here either, beyond perhaps a small layout-only
rule (e.g. a grid-template-columns value) if the wrapper itself is novel.

**Bucket C — Genuinely new.** The section needs a component that doesn't exist
yet anywhere in the site (a multi-step form, a staff directory grid, a different
card shape, etc). This is the only case where `styles.css` gets new rules added.

### 3. For Bucket C — appending new CSS

- Append new rules in a clearly labelled block, following the exact comment-header
  style already used in the file:
  ```css
  /* ============================================================
     [PAGE NAME] — [SECTION NAME]
     [one-line description of what it does]
  ============================================================ */
  ```
- Use the existing design tokens (`var(--mc-navy)`, `var(--space-lg)`,
  `var(--radius-md)`, `var(--font-display)`, etc.) — never hardcode a colour,
  spacing value, or font that already has a token. Check the `:root` block
  at the top of `styles.css` first.
- While writing the new rule, actively watch for repetition. If what you're
  building closely resembles an existing utility but isn't quite a match,
  or if you can tell it's likely to be needed again on a third page, **flag
  it to the user explicitly** as a candidate for a new utility — do not
  silently duplicate it across pages. Say something like: "This [pattern]
  looks like it'll come up again — want me to extract it as a utility now,
  or leave it page-specific for now and revisit later?"
- Never rename or restructure an existing class to "make room" for the new
  one without asking first — that is Path B work (see below) and has a real
  cost (every HTML usage of the renamed class must be updated in the same pass).

### 4. Delivery format — this is the part the user explicitly chose

- **If the new page only needed Bucket A and/or Bucket B sections** (no new
  CSS at all): deliver **one file** — the new page's HTML. Do not resend
  `styles.css` unchanged; that adds noise the user doesn't want.
- **If the new page needed any Bucket C additions**: deliver **two files** —
  the new page's HTML, and the **complete updated `styles.css`** (never a
  diff, never a snippet — the user tests real files in a real folder, a
  partial file breaks their setup).
- **If a new page needs new shared JS behaviour** (a different kind of
  interactive component worth keeping centrally rather than page-specific):
  this is rare, but when it happens, also deliver the complete updated
  `index.js` as a third file.
- Every time `styles.css` is touched, explicitly tell the user what was
  added and why, in plain prose, before or after presenting the file — they
  should never be surprised by the shared file growing.

## Design system reference (already established — do not redefine)

All tokens live in the `:root` block at the top of `styles.css`. Key ones:

- Colours: `--mc-navy` (#1A4B6E, primary), `--mc-gold` (#C9A84C, accent),
  `--mc-green` (#2D7A56, secondary), `--mc-offwhite` (#F5F5F0), `--mc-charcoal`
  (#1C1C1C, dark sections), `--mc-white`, `--mc-text-body`, `--mc-text-muted`
- Fonts: `--font-display` (Cormorant Garamond, headings), `--font-body` (Inter,
  everything else)
- Spacing scale: `--space-xs` through `--space-2xl` (8px base scale)
- Radii: `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-pill`
- Transitions: `--transition-fast` (0.2s), `--transition-base` (0.3s),
  `--transition-slow` (0.55s)

Background rhythm convention already established across the homepage: sections
alternate white → off-white → white → charcoal (dramatic contrast, used
sparingly) → navy (CTA/footer). New pages should continue this alternation
rather than stacking same-coloured sections back to back.

## The utility layer (Path A extraction — already complete)

These exist in `styles.css` right after the `.reveal` rule. Reuse them on
every new page before writing anything new:

| Utility | What it does | Variants |
|---|---|---|
| `.u-eyebrow` | Small gold uppercase tracked label above a heading | `--muted` (for dark backgrounds — stats, CTA banner) |
| `.u-section-heading` | Large Cormorant Garamond H2, navy by default | `--on-dark` (white, lighter weight, for dark sections) |
| `.u-gold-rule` | Short 2px gold horizontal divider | none currently; width can be overridden per-call-site if needed (e.g. `width: 36px`) |
| `.u-header-block` | Centred wrapper for eyebrow + heading + subtext, constrained max-width | none; override `max-width` per-call-site if needed |
| `.u-frosted-panel` | Glassmorphism base (translucent navy + backdrop blur) | `--light` (white/translucent, for content on bright photos), `--heavy` (more opaque + more blur, currently unused but available) |
| `.u-arrow-link` | Gold text link, arrow nudges right on hover, gold→navy on hover | `--underline` (navy text with gold underline at rest, flips to gold on hover — used when the link should look more like a styled sentence than a CTA, e.g. "Discover Our Story") |
| `.u-pill` | Generic pill shape (border-radius, padding, weight) | `--gold` (solid gold fill, navy text), `--frosted-dark` (translucent navy + blur, white text), `--translucent` (white-tinted, for badges over photos — currently unused but available) |

**Important nuance already learned the hard way**: two arrow-link call sites
that look similar are NOT always the same variant. Always check the actual
hover colour direction in the existing CSS (does it go gold→navy or navy→gold?)
before picking which modifier to apply. Don't guess from the link's visual
position or label text alone.

## When the user asks for Path B (renaming a class to make it a true utility)

This is deferred work, done only when explicitly requested or when a new
page makes a concrete, unavoidable case for it. If asked to do it:

1. Confirm with the user exactly which class is being renamed and what the
   new generic rule should contain (it must not carry assumptions specific
   to its original single use case).
2. Rename the CSS selector.
3. Grep every usage of the old class name across **every HTML file in the
   project**, not just the page that prompted the request — `index.html`
   almost certainly still uses the old name too.
4. Update every usage found, in the same pass, before considering the task done.
5. Re-verify the affected pages render identically (no visual regression)
   before handing back files.
Never rename in CSS and leave any HTML file referencing the old name — that
silently breaks that page's styling.

## Verification before delivering any page

Before presenting files, sanity-check:
- Brace balance in `styles.css` if it was edited (open `{` count == close `}` count)
- Every new `u-*` or new custom class referenced in the new page's HTML has
  a matching definition somewhere in `styles.css`
- Tag balance in the new HTML (opening/closing counts match for major
  wrapping elements)
These are cheap checks that catch real mistakes before the user has to.
