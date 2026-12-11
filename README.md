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

The share card is rendered at 1080 × 1350 with `html-to-image`, then:

1. **Share to Instagram** uses the Web Share API with a real PNG file where the
   browser supports it (iOS/Android) — Instagram appears in the share sheet.
   Desktop falls back to downloading the image.
2. **Save** downloads the PNG.
3. **Link** copies the reproducible result URL.
4. **WhatsApp** opens a pre-filled message with the caption and link.

Images never leave the device. The photo in *Guess My Age* is read with
`FileReader` into a data URL in the tab and is never uploaded.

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
