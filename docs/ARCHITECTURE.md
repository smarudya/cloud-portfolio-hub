# Architecture: cloud-portfolio-hub

## Purpose

One page that lets an institutional recruiter or hiring manager understand ten portfolio repositories in about 60 seconds: what each lab proves, how the two packs relate, and where to click first.

| Reader | What they need from the page |
| --- | --- |
| Recruiter / talent partner | The headline, the two packs, a lab list they can filter by keyword |
| Hiring manager (Cloud SE) | Pack A as one service lifecycle, with a concrete signal per repo |
| Principal / architect interviewer | Pack B, the cross-pack threads, and honest scope statements |

## Non-goals

- No backend, accounts, analytics or cookies.
- No client or production claims. The footer says so, and the catalog is written to match each repo's README.
- No framework. Ten items, three interactions and a static host do not justify a runtime dependency.

## Context

```mermaid
flowchart LR
  R[Reader's browser] -->|HTML, CSS, JS| P[GitHub Pages<br/>static dist/]
  R -->|fetch data/projects.json| P
  R -.->|optional, 4 s timeout<br/>unauthenticated| G[GitHub REST API<br/>/users/smarudya/repos]
  CI[GitHub Actions<br/>pages.yml] -->|build + deploy on main| P
```

## Structure

```
index.html              Static hero, section shells, noscript fallback
public/data/projects.json  Source of truth: packs, tags, labs, threads, 60-second read
public/favicon.svg
src/catalog.ts          Types, catalog loader, GitHub enrichment with session cache
src/view.ts             Pure string renderers (escaped) for map, filters, cards
src/motion.ts           The three motions and the top bar state
src/main.ts             Filter state, URL sync, event wiring
src/styles.css          Design tokens, layout, motion states, breakpoints
.github/workflows/pages.yml  Build on PR; build + deploy on main
```

## Runtime flow

1. `index.html` paints the hero immediately. It needs no data and no JavaScript, so the first viewport is never blank.
2. `main.ts` fetches `data/projects.json`, renders the portfolio map, the tag filters and all cards, then applies any filter in the URL (`?pack=B&tags=gdpr&q=saga`).
3. In parallel, `loadLive()` calls the GitHub API once for all repositories and adds "Updated <month>" to each card. Results are cached in `sessionStorage` for 30 minutes because unauthenticated calls are limited to 60 per hour per IP.
4. If the API fails, times out or is rate-limited, the page keeps the static catalog and the status line says so. If the catalog itself fails, the grid shows a link to the GitHub repository list.

## Decisions

| Decision | Why | Trade-off |
| --- | --- | --- |
| Vite + vanilla TypeScript, zero runtime deps | About 8.5 KB gzipped JS + CSS; nothing to patch | Rendering is template strings, so every value goes through `esc()` |
| Static JSON as the source of truth, GitHub API as enrichment | Curated copy (value prop, architecture signal) cannot come from the API; the page works offline from GitHub | Descriptions are maintained in two places (repo + JSON) |
| `base: './'` in Vite | The build works under `/<repo>/` whatever the repo is named, and from `vite preview` | Not suited for multi-route SPAs (not needed here) |
| Filter state in the URL | A recruiter can send "Pack B, payments" as a link | `replaceState` only, so filtering does not add history entries |
| Hero rendered in HTML, not JS | Fast first paint and readable without JS | Hero copy lives in `index.html`, not JSON |

## Motion budget

Exactly three motions, all disabled under `prefers-reduced-motion: reduce`:

1. **Hero entrance and parallax.** The hero copy rises in with a 100 ms stagger. On scroll, the blueprint drawing drifts at 0.22× and the copy fades to 45%.
2. **Staggered reveal.** Map items and cards rise in as they enter the viewport, with a 70 ms stagger per batch of entries (capped at 8 steps).
3. **Filter transition (FLIP).** When filters change, remaining cards slide to their new grid position and new cards fade in. Once the user has filtered, the reveal transition is switched off for the grid so it cannot conflict with FLIP.

## Visual system

- **Concept:** an architect's drawing sheet. A cool drafting-paper grid, ink-navy type, cobalt for Pack A and verdigris for Pack B, and a title block in the hero corner.
- **Type:** Instrument Serif (display), Schibsted Grotesk (text), IBM Plex Mono (labels, repo names, chips).
- **Colour roles:** pack colours appear only where they carry meaning (lane, card top rule, signal block, tag chips).

## Accessibility

- Skip link, landmark sections with headings, `aria-pressed` on toggle buttons, `aria-live` on the result count.
- Visible focus rings; map nodes move focus to the target card's GitHub link.
- Body text contrast meets WCAG AA on the paper background.
- `noscript` lists all ten repository links.

## Security and privacy

- No tokens in the client. The GitHub call is unauthenticated and read-only.
- No cookies, no third-party analytics. Google Fonts is the only third-party request besides the GitHub API.
- All catalog strings are HTML-escaped before insertion.

## Deployment

`pages.yml` builds every pull request (typecheck, JSON sanity check, Vite build). A push to `main` uploads `dist/` and deploys it with `actions/deploy-pages`. Pages must be set to **Source: GitHub Actions** once (see README).

## Adding or changing a lab

Edit `public/data/projects.json` only:

1. Add an entry to `projects` with `pack`, `stage`, `valueProp`, `signal`, `tags` (ids from `tags`) and `stack`.
2. Lanes show labs in catalog order, so place it where it belongs in the pack's story.
3. If it continues a pattern from another lab, add a `threads` entry.

## Known limits

- The GitHub enrichment uses the public, rate-limited API. Heavy traffic from one IP falls back to static data, which is expected behaviour.
- Fonts load from Google Fonts. Self-hosting would remove the third-party request at the cost of about 150 KB of font files in the repo.
