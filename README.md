# Salman Naghori — Flutter Developer Portfolio

My portfolio showcases 4 years of Flutter development experience, shipped Android/iOS/Windows applications, architecture case studies, and interactive tools.

**Live website:** https://salmannaghori.github.io/Portfolio/

## Highlights

- **Hero:** Oversized serif display typography (`Playfair Display`), blur-to-sharp staggered entrance, zero-shift magnetic letter hover wave, atmospheric cyan spotlight, and crossed diagonal marquee ribbons.
- **About Bento & Live IST Watch:** Bio card with `SN` monogram ring, Education timeline (`2020–2023`), drag-to-spin Natural Earth halftone 3D globe pinned to Ahmedabad with cursor-following `Drag` badge, and a 344px matte-black watch inside a uniform `12px` circular cutout featuring a continuous millisecond-sweeping second hand, 24-hour cyan GMT arrow hand, moon-phase disc, live day/date window, and pointer-driven 3D tilt & bezel sheen.
- **Selected Work & Case Studies:** Pinned vertical-to-horizontal showcase linking to 6 dedicated project pages (`TREX`, `HajiNaji`, `CrackIt`, `imin`, `NorseMap / iViking`, `Hexia`).
- **The Wall:** Editorial 3-column framed white sketchbook & dark chalkboard cards with push-pins, canvas drawing, optional GIF/image URL or upload (validated, localStorage-safe), and CSV export.
- **Search, Themes & Accessibility:** Keyboard-accessible `⌘`/`Ctrl+K` site search, dark/light theme toggle, responsive mobile layout (down to `320px`), and `prefers-reduced-motion` support.

## Project Structure

```text
Portfolio/
├── index.html              # Home (hero, About bento + 3D globe + IST watch, experience, stack, pinned Selected work, GitHub heatmap, stickers, CTA)
├── projects.html           # All shipped projects index
├── wall.html               # The Wall (interactive guestbook + canvas drawing + CSV export)
├── contact.html            # Contact form + direct links + copy email
├── privacy.html            # Privacy policy
├── terms.html              # Terms of use
├── projects/               # Individual project case-study pages
│   ├── trex.html
│   ├── hajinaji.html
│   ├── crackit.html
│   ├── imin.html
│   ├── norsemap-iviking.html
│   └── hexia.html
├── css/
│   └── main.css            # Stylesheet (dark/light themes, frosted glass UI, responsive layouts)
├── js/
│   ├── app.js              # Theme toggle, nav, search, IST watch, inertia scroll, draggable stickers
│   ├── world-globe.js      # Natural Earth halftone 3D globe pinned to Ahmedabad, India
│   ├── search-core.js      # Pure search scoring & highlighting module
│   ├── wall-core.js        # Pure Wall validation & CSV export module
│   └── wall.js             # The Wall UI, drawing canvas & localStorage persistence
├── assets/
│   ├── projects/           # App icons and store screenshots
│   └── stickers/           # Transparent die-cut PNG stickers
└── tests/                  # Unit & Playwright browser tests
```

## Running Tests

```sh
node --test tests/search-core.test.cjs tests/wall-core.test.cjs
node tests/wall.browser.cjs
node tests/search.browser.cjs
```
