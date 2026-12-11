# zaho.app

Twenty tiny, unserious micro-apps for your group chat — love calculators, aura
readers, roasts, fake headlines, personality quizzes and pass-the-phone party
games. Every app ends in an animated result and a **1080 × 1350 share card** made
for Instagram stories and feed posts.

No accounts. No database. No server-side storage. Everything is computed in the
browser and lives in the URL.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

Requires Node 20+.

## The 20 apps

| Love & friendship | Personality & identity | Funny & unhinged | Group chat |
| --- | --- | --- | --- |
| Love Percentage | What Type of Person | Roast My Name | Who Knows Me Better |
| Best Friend Test | Aura Color Generator | Fake News Headline | Guess My Age |
| Soulmate Initial | Which Character | Superpower Generator | This or That |
| Secret Enemy Detector | Name to Brand | Fake Salary | Rank Your Friends |
| Couple Future | Future Lifestyle | Villain Name | Crush Quiz |

## How sharing works (and why there is no server)

Results are **deterministic**: names and answers are hashed into a seed and the
same input always produces the same result. That means a result can be fully
described by the URL:

- `/g/love?a=Aditi&b=Rahul` — a shared compatibility result
- `/g/personality-type?p=0-1-2-3-0` — a completed quiz
- `/g/rank-friends?n=Aditi~Rahul~Meera&s=42` — a ranking plus its shuffle seed
- `/q/<base64url>` — a user-built friendship/crush quiz, encoded entirely in the link

Opening any of those links lands directly on the same result card, so a link is
a share, not a saved record. Nothing is written to a database, and there is no
API to call.

The result appears on screen as the full card, and the card itself ends with a
**“Try yours → zaho.app/g/…”** footer so every screenshot brings new people in.
The card is rendered at 1080 × 1350 with `html-to-image`, then:

1. **Share result** uses the Web Share API with a real PNG file where the
   browser supports it (iOS/Android) — Instagram and Facebook appear in the
   sheet. The caption always ends with `Try yours → <result link>`. Desktop
   never downloads silently; it points to the save/link options instead.
2. **Save** downloads the PNG snapshot.
3. **Link** copies the caption plus the reproducible result URL.
4. **Facebook** opens the Facebook sharer with the result URL (OG preview +
   click-through to the same on-screen card).
5. **WhatsApp** opens a pre-filled message with the caption and link.

Images never leave the device. The photo in *Guess My Age* is read with
`FileReader` into a data URL in the tab and is never uploaded.

## Design system

The UI is built from a small set of rules rather than one-off values, so new
apps inherit the look automatically.

### Colour

- **OKLCH tokens** in `src/styles.css`: tinted neutrals (hue 300), warm cream,
  and semantic accents. OKLCH lightness lets contrast stay predictable across
  dark surfaces.
- **60 / 30 / 10**: ink and neutral surfaces carry most of the screen, text and
  borders are the secondary layer, and colour is reserved for the active app’s
  accent and actions. Background aurora blobs were reduced and desaturated.
- **Category accents are semantic**: love = rose, personality = violet, chaos =
  amber, group chat = sky. Every game in a category inherits that accent, so the
  same colour always means the same thing. Individual aura/character result
  colours are content, not chrome.
- **WCAG AA**: body copy sits at `cream/65–70` (≈7.6–8.7:1), secondary labels
  never go below `cream/55` (≈5.7:1), and input borders are strong enough to be
  seen. Success, warning, danger and info are separate tokens; success is not
  used as decoration.
- **States**: one hover/active ramp (`--state-hover`, `--state-active`) and one
  visible focus ring (`--state-ring`) apply across controls.

### Space, grid and type

- **8pt spacing**: layout gaps, paddings and section rhythm use multiples of 8
  (8, 16, 24, 32, 48, 64, 96). Small 4px values are only used inside controls.
- **12-column grid**: the app catalogue uses `lg:grid-cols-12` with each card
  spanning 4 columns; it collapses to 2 columns on tablets and 1 on phones.
- **Max width / gutters**: content is capped at 1200px with 24px mobile and
  32px desktop gutters.
- **Proximity**: headings sit closer to their own paragraph than to the next
  section; the hero and section heads get explicit whitespace.
- **Type**: Bricolage Grotesque for display, Inter Tight for UI/body, Instrument
  Serif for the single italic editorial accent. Hero and section headings use a
  fluid `clamp()` scale; body text is 15–16px with a 60–70ch measure.
- **Baseline rhythm**: body copy runs on a 24px line box (`16px / 1.5` base),
  and all major blocks align to the 8pt grid.
- **Isolation**: primary CTAs get extra surrounding space; secondary actions
  stay visually quieter.

## Stack

- Vite 7 + React 19 + TypeScript
- Tailwind CSS v4 (design tokens and utilities in `src/styles.css`)
- `motion` for the intro/scan/reveal animations
- `html-to-image` for PNG export, `canvas-confetti` for the celebrations
- Self-hosted fonts: Bricolage Grotesque, Inter Tight, Instrument Serif
  (Latin subsets only, so the exported SVG stays small)

## Project map

```
src/
  components/     Layout, ShareCard, ResultStage, Avatar, forms, ui
  games/          one component per micro-app
  pages/          Home, GamePage, QuizPlayer, NotFound
  lib/            seed, flow, share, quiz, tally, url, played, meta
  data/games.ts   registry: slugs, titles, accents, categories
public/           og image, icons, manifest, robots, sitemap, _redirects
```

Adding an app: create `src/games/MyApp.tsx`, export a default component that
uses `useFlow` + `ShareCard` + `ResultStage`, then add its metadata and lazy
loader to `src/data/games.ts`.

## Deploy

The build is a static SPA and needs an index.html fallback for routes like
`/g/love` and `/q/:payload`.

- **Vercel** — import the repo; `vercel.json` already rewrites to `/index.html`.
- **Netlify / Cloudflare Pages** — build command `npm run build`, output `dist`.
  `public/_redirects` provides the SPA fallback.
- **Anything with Docker / Podman**

  ```bash
  podman build -t zaho .
  podman run --rm -p 8080:80 zaho
  # http://localhost:8080
  ```

  The image is a multi-stage build served by nginx with immutable caching for
  hashed assets and history fallback.

Update the canonical/OG URLs in `index.html`, `public/robots.txt` and
`public/sitemap.xml` if you deploy to a different domain.

## Notes

- `html-to-image` must run in a visible tab; background tabs pause
  `requestAnimationFrame` and the export can stall. Real users are always in a
  visible tab.
- Every app is entertainment only. Nothing here is therapy, science, or advice.
