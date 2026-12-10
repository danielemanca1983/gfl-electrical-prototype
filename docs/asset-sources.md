# Asset sources

All assets are stored locally. No third-party hosts are called at runtime.

## Photography (from the client's own gallery, https://gflelectrical.com/gallery/)
Downloaded 10 Dec 2026 from `https://gflelectrical.com/wp-content/uploads/2026/01/` for use in a private client demonstration. Re-encoded to WebP (quality 76) and cropped to fixed ratios. Original filenames in brackets. Licensing/ownership rests with the client; confirm before public use.

| File(s) | Source file | Used for | Notes |
|---|---|---|---|
| `hero/hero-consumer-unit-{480,800}.webp` | `switch-board.webp` | Hero main photo | Hand testing breakers/RCD on a labelled consumer unit |
| `hero/hero-tester-360.webp` | `kt65dl.webp` | Hero inset | Multifunction installation tester |
| `services/eicr-{640,1000}.webp` | `kt65dl.webp` | EICR feature card | |
| `services/rewiring-*.webp` | `switch.webp` | Rewiring card, "why" section | Wired consumer unit / DIN rail |
| `services/fuse-box-*.webp` | `switch-1.webp` | Fuse box card | Wiring on terminal blocks |
| `services/fault-finding-*.webp` | `cheacking-light.webp` | Fault finding card | Voltage tester on a fitting |
| `services/commercial-*.webp` | `room-lighting.webp` | Commercial card | Communal corridor |
| `services/landlord-960.webp` | `room-lighting.webp` | Landlord section | |
| `projects/*-640.webp` | `light-in-wall`, `heater`, `outdoor`, `room-lighting`, `small-switch` | Work mosaic | Five used (unused spares were removed from the project) |

The gallery files carry no captions, locations or customer details, so the "Our work" section labels them as **examples of our work** and does not invent case studies. Tags such as "Lighting installation" describe what is visible.

## Not used
- `reviews.jpg` and `areas-covered.jpg` from the live site depict smiling men in front of a van and a house; they look AI-generated and are not documented as GFL staff, so they were deliberately **not** reused.
- Dribbble: nothing from Dribbble is used as an asset.

## Branding
- `branding/gfl-logo.webp`: the existing logo, unmodified (`gflelectrical.com/wp-content/uploads/2026/01/gfl-logo.webp`).

## Advice thumbnail
- `resources/tethered-vs-untethered-ev-charger.webp`: the article's own thumbnail from the live site (`/wp-content/uploads/2026/07/`), re-encoded. Only the thumbnails actually used are kept in the project.

## Gaps the client should fill
- An EV charger installation photo (the EV card currently uses an icon panel).
- Named, located, approved project photos (Leyton, Walthamstow, Hackney).
- A real photo of the team/van, if wanted, supplied by the client.
- A 1200x630 social sharing image.
- Logo variants for dark backgrounds (current logo has black type, so it sits on white).

## Fonts
Barlow and Barlow Condensed (Tony Kinney / Jeremy Tribby, SIL OFL), Inter (Rasmus Andersson, SIL OFL), downloaded from Google Fonts as WOFF2 (latin subset) into `assets/fonts/`. Inter is a single variable file.

## Icons
Hand-built 24 px line icons in a single inline SVG sprite in `index.html`.
