# Deck of Many Things: Vanguard of Fate

A small static site that tracks which member of the Vanguard of Fate holds which card from the Deck of Many Things, and where every other card is.

No backend, no build step. The whole state is one file: `site/data/deck.json`.

## Layout

```
site/
  index.html
  app.js
  styles.css
  data/deck.json     ← the only file you normally edit
scripts/validate.mjs ← CI check for deck.json
Dockerfile           ← validates, then serves with nginx-unprivileged on :8080
nginx.conf           ← strict CSP and security headers
.github/workflows/ci.yml
.github/workflows/pages.yml
```

## Updating the deck

Edit `site/data/deck.json` directly, then commit and push. The site itself is read-only; clicking a card flips it over to show its effects.

CI runs `scripts/validate.mjs`, which fails the build if a card points at a character or location that doesn't exist.

### deck.json in brief

- `characters`: your party. `id` must be lowercase letters, numbers and hyphens.
- `locations`: anywhere a card can be other than with a character. Add your own, such as `{ "id": "vault", "name": "Guild vault" }`. If you use a `deck` location, `deck.showRemaining` controls whether its cards are shown.
- `rumours`: facts the party has heard about cards they have not fully identified or located. Each entry is `{ "card": "Jester", "fact": "..." }`.
- `cards[]`: each card has either `holder` (a character id) **or** `location` (a location id). Never both.
- `known`: set to `false` for a face-down card whose name and effect are unknown; the site shows a card back instead of a summary.
- `destroyed`: set to `true` for a card that has been destroyed but still needs tracking.
- `art`: path to the card's art image, for example `img/cards/balance.jpg`. If omitted, the built-in SVG silhouette is used.
- `effects`: optional `{ "immediate": "...", "action": "..." }` text for the drawn/immediate effect and the card’s magic-item action.
- `effectStatus`: `none`, `pending` (for example, an unused Sage) or `resolved`.
- `deck.variant`: `22` for the full deck or `13` for the smaller deck (only cards with `in13: true` appear).
- `deck.showRemaining`: set to `false` to hide undrawn cards from players. They'll see only a count.

## Run locally

```sh
node scripts/validate.mjs
python3 -m http.server -d site 8000     # http://localhost:8000
# or
docker build -t vanguard-deck . && docker run --rm -p 8080:8080 vanguard-deck
```

## CI/CD

`.github/workflows/ci.yml` validates every push and PR, and on `main` builds the image and pushes it to `ghcr.io/<owner>/<repo>` (tagged `latest` and with the commit SHA).

`.github/workflows/pages.yml` validates and publishes `site/` to GitHub Pages on every push to `main` (or manually via *Run workflow*). One-time setup: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**. The site is then served at `https://<owner>.github.io/<repo>/`; all paths are relative, so it works from that sub-path or any other static host.
