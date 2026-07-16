# Open Graph share image generator

`og-card.html` is the **source of truth** for the social share image served at
`https://www.archeticto.com/og-image.png` (the card that unfurls when a link is
pasted into Slack / X / LinkedIn / iMessage). It renders the 1200×630 card,
using the real crimson brain logo (`src/assets/animations/brain.json`) frozen on
a fully-drawn frame via `lottie-web`.

> This replaced the old hand-authored `public/og-image.svg` (removed) — that
> file was unreferenced and drifted out of sync with the live copy/numbers.

## Regenerate `public/og-image.png`

Requires `npm install` first (uses `node_modules/lottie-web`).

```bash
# from the frontend/ directory — serve the app root so absolute asset paths resolve
python3 -m http.server 8765 --directory .
```

Then render at exactly **1200×630** and save as `public/og-image.png`:

- With Playwright / headless Chrome, set the viewport to `1200×630`, open
  `http://127.0.0.1:8765/scripts/og/og-card.html?frame=44`, wait for the
  `#ready` element, and screenshot the viewport (device scale factor 1).
- `?frame=NN` picks the brain freeze-frame (0–49). Use `brain-frames.html`
  (open it over the same server) to preview candidate frames; **44** is the
  current pick (richest, balanced internal detail).

The PNG must stay **1200×630** to match `og:image:width/height` in
`index.html`. Verify with `sips -g pixelWidth -g pixelHeight public/og-image.png`.

## After regenerating

Bump the cache-bust query (`?v=N`) on the `og:image` / `twitter:image` URLs in
`index.html`, `src/components/SEO.tsx`, and `src/pages/BlogPostPage.tsx` so
CloudFront and social-media crawlers fetch the new file instead of a cached one.
Then deploy the frontend and re-share the link so Slack re-unfurls it.
