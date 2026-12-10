# Design system

Source of truth: `assets/css/tokens.css`. Everything below is a CSS custom property.

## Colour
| Token | Value | Use |
|---|---|---|
| `--bg` | `#f6f5f2` | page |
| `--surface` / `--surface-2` | `#fff` / `#eeece7` | cards, alt sections |
| `--ink`, `--ink-2`, `--ink-3` | `#111315`, `#1b1e21`, `#2a2e32` | dark sections, headings |
| `--text` / `--text-muted` | `#16181a` / `#51575d` | body (muted is 7.3:1 on bg) |
| `--text-on-dark` / `--text-on-dark-muted` | `#f3f2ee` / `#b7bbc0` | on charcoal |
| `--red` | `#d60004` | primary button fill, links (white text 5.6:1) |
| `--red-hover` | `#b30003` | hover |
| `--red-brand` | `#ff0004` | exact brand red, dark backgrounds and decoration only (4.0:1 on white, so never small text on light) |
| `--focus` / `--focus-on-dark` | `#0a58ca` / `#ffd84d` | focus rings |
| `--ok`, `--warn`, `--error` + tints | status | form and postcode messages |
| `--border`, `--border-strong`, `--border-dark` | hairlines | |

## Typography
| Token | Value |
|---|---|
| `--font-display` | Barlow Condensed 700 (headings) |
| `--font-ui` | Barlow 500/600/700 (buttons, labels, nav) |
| `--font-body` | Inter variable 400-600 |
| `--fs-hero` | `clamp(2.5rem, 1.2rem + 5.6vw, 5rem)`: 40 px mobile, 80 px desktop |
| `--fs-h2` | `clamp(2rem, 1.3rem + 2.8vw, 3.5rem)` |
| `--fs-h3` | `clamp(1.25rem, 1.1rem + .6vw, 1.625rem)` |
| `--fs-lead` | `clamp(1.0625rem, 1rem + .3vw, 1.25rem)` |

Line length: lead copy capped at 32-36 rem; body blocks at 26-38 rem.

## Spacing, layout, shape, motion
- Spacing `--s-1..9` (4 px base); section rhythm `--section-y: clamp(4rem, 3rem + 5vw, 8rem)`.
- Container `--container: 1240px` (1320 px at 1700 px+), gutter `clamp(1.25rem, .5rem + 3vw, 2.5rem)`.
- Radii `--r-1..3` = 2, 4, 8 px. Shadows `--shadow-1/2`, used only on floating elements (dropdown, hero cards, dialog).
- Durations `--dur-1/2/3` = 140/260/520 ms; easing `--ease`, `--ease-in-out`.

## Components (in `components.css`)
- **Buttons**: `.btn` + `--primary` (red), `--dark`, `--outline`, `--outline-light`, `--light`; sizes `--sm`, `--lg`, `--block`. Minimum height 44-56 px. One red primary per view region.
- **Text link**: `.link-arrow` (underline sweep + arrow nudge).
- **Form**: `.input/.select/.textarea`, `.field` + `.field__error`, `.choice` radio cards (real radio inputs, styled sibling).
- **Nav**: `.nav`, `.menu` (dropdown), `.mnav` (mobile panel).
- **Dialog**: `.wiz*` for the quote wizard (native `<dialog>`).
- **Icons**: single inline SVG sprite in `index.html` (`#i-*`), 24 px line icons, `currentColor`.

## Rules
1. Red means "act" or "this is active". Not decoration for its own sake.
2. Dark sections: estimator, landlords, final CTA is red. Never two dark sections adjacent.
3. Images: real client photography only; placeholders are labelled (see `asset-sources.md`).
4. No claims or numbers that are not on the live site.
