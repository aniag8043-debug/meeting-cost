# Naengsu Studio · Micro Web Tool 07 — 2027 Meeting Cost & Agenda Timer

**Live:** https://aniag8043-debug.github.io/meeting-cost/ (GitHub Pages)
**Hub:** https://aniag8043-debug.github.io/ (untouched by this deploy — separate repository)
**Repo:** `aniag8043-debug/meeting-cost` (public, standalone — the hub repo is not modified)

A zero-cost, zero-server micro web tool: everything is client-side JavaScript (no API keys, no accounts, no cookies, no analytics, no network calls after the page loads). English + Korean live toggle (EN · 한) with automatic browser-language detection and `?lang=ko` / `?lang=en` override.

## What's inside

### 1 — Meeting profile
- Optional **Meeting title** and **Facilitator** shown on the sheet.
- **Currency follows the language toggle**: EN → `$` (USD), 한 → `₩` (KRW). Switching language converts every rate at the fixed display rate **₩1,400 = $1** (stated in the UI).

### 2 — People & time (two cost models)
- **By headcount** — number of attendees + one average hourly cost.
- **By role** — up to 10 roles, each with **role name · people · hourly rate**. Hourly cost = fully loaded cost per hour.
- **Planned duration** in minutes (1–1440).
- **Repeats** — Weekly (×4.33 / mo · ×52 / yr) · Every 2 weeks (×26 / yr) · Monthly (×12 / yr) · One-time.
- A live **burn-rate line**: hourly · per minute · per second + headcount.

### 3 — Live timer
- Big clock counting **elapsed time** and the **elapsed cost** (cost per second × elapsed).
- **Start / Pause / Reset** buttons; state is saved to `localStorage` (elapsed time is restored paused after a reload).
- Progress bar against the planned budget: sage → gold at 80% → blush when over, plus an **Over by mm:ss** chip.
- **Now** line: the first unchecked agenda item is the current topic; it shows `mm:ss left in this item`, `starts in …` or `Over this item by +…`.

### 4 — Timeboxed agenda builder (up to 8 items)
- Each item: **topic · minutes · presenter · done checkbox**.
- The first unchecked item is highlighted as the current topic (`NOW`).
- Live summary: `Agenda total 50 min of 60 min planned` + `✓ 10 min buffer` or `⚠ Over by 5 min` — shown both in the builder and on the sheet.

### 5 — Sheet (live preview, also the A4 print page)
- Header: `2027 Meeting Cost & Agenda` · `TOOL 07 · NAENGSU STUDIO` · `2027` · language/currency tag.
- Meeting title, facilitator, date.
- **4 KPIs**: Cost / meeting · Monthly · Annual · Per minute (+ subline: attendees, hourly, per-second, recurrence multiplier).
- **Participants & cost** table: # · role · people · hourly · cost per meeting + total row (headcount mode uses one "Average attendee" row).
- **Timeboxed agenda** table: # · topic (with `NOW` tag on the current item) · min · presenter · done box + total row; buffer / overrun badge.
- **Live timer** line: elapsed clock and elapsed cost of budget.
- Footer: `Free Meeting Cost & Agenda Timer · estimates only` · `aniag8043-debug.github.io/meeting-cost`.

### 6 — Presets, exports, autosave
- **Two one-click presets** (localized EN / KO with local salary / hourly rates):
  1. **Team weekly meeting** (팀 주간 회의) — 6 people · 60 min · weekly · 4 agenda items
  2. **Executive strategy meeting** (임원 전략 회의) — 4 people · 90 min · weekly · 4 agenda items
  Switching language while a preset is still active reloads the same preset in the other language; once edited, the typed text stays and rates convert at the display rate.
- **Export JSON** — meeting, setup, totals, participants, agenda, agenda summary, timer.
- **Export CSV** — UTF-8 BOM spreadsheet: totals block + participants table + agenda table + timer.
- **Print / Save as PDF** — `@media print` prints only the sheet on **one A4 portrait page**.
- **localStorage autosave** on every change (`Saved · HH:MM`); first visit pre-fills the Team weekly example; **Reset** returns to a blank sheet.

### 7 — Quiet CTAs (all real, live links, `utm_source=webtool7&utm_medium=organic`)
- **Free tools 01–06**: `prompt-builder` · `habit-tracker` · `weekly-timeblock` · `work-email-builder` · `okr-roadmap` · `subscription-audit`
- **Gumroad free starters ($0+)**: `monday-reset-meeting-pack` · `2027-90-day-okr-quarterly-review-pack`
- **Gumroad paid guide 09**: `2027-budget-subscription-audit` — $7 → **$3.50** with `LAUNCH50`
- **Hub** (`aniag8043-debug.github.io`), **Etsy** (`https://naengsustudio.etsy.com/` only), **Amazon live 2** (`B0HX4DQXVJ` Kindle $7.99 · `B0HX4LBDPH` Paperback $14.99)
- **`www.` Etsy links 0 occurrences · paid Korean Notion product-id fragment 0 occurrences** — enforced by the publish script.
- Footer carries the **AI disclosure**.

### SEO from day one
- `<meta name="robots" content="index,follow,max-image-preview:large">`, canonical `https://aniag8043-debug.github.io/meeting-cost/`, OG/Twitter cards, JSON-LD `WebApplication`.
- `sitemap.xml` and `robots.txt` shipped in the same first publish.
- Local fonts (no third-party requests), `assets/og-image-1200x630.jpg`, `assets/favicon.svg`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, full CSS (warm cream editorial system), print stylesheet |
| `app.js` | i18n dictionary (EN/KO), state, totals, timer, sheet rendering, events, JSON/CSV export |
| `assets/fonts/*.ttf` | EB Garamond · Inter · JetBrains Mono (local, 7 files) |
| `assets/cover-10-budget-subscription-audit.jpg` | Cover for the featured paid guide 09 |
| `assets/favicon.svg`, `assets/og-image-1200x630.jpg` | Icon + social preview |
| `build_og.py` | Rebuilds the 1200×630 OG image with Pillow |
| `publish_meeting_cost.py` | Creates the repo, pushes files with the Git Data API, enables Pages + HTTPS, verifies live |
| `sitemap.xml`, `robots.txt`, `.nojekyll` | SEO + Pages |
| `screenshots/` | Desktop / mobile / print captures (local only, not published) |

## How to publish again

```bash
python3 publish_meeting_cost.py   # reads $GITHUB_NAENGSUSTUDIO_PAT (vault) — never printed
```
