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
- **Gumroad paid guide 10**: `2027-meeting-decision-os` — 16-page A4 PDF + 3 CSV templates + 5 AI prompts — $7 → **$3.50** with `LAUNCH50`
- **Hub** (`aniag8043-debug.github.io`), **Etsy** (`https://naengsustudio.etsy.com/` only; `Live · 7` badge, listing `4646254691` $8.90), **Amazon live 2** (`B0HX4DQXVJ` Kindle $7.99 · `B0HX4LBDPH` Paperback $14.99)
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
| `assets/cover-11-meeting-decision-os.jpg` | Cover for paid guide 10 (Meeting & Decision OS) |
| `assets/favicon.svg`, `assets/og-image-1200x630.jpg` | Icon + social preview |
| `build_og.py` | Rebuilds the 1200×630 OG image with Pillow |
| `publish_meeting_cost.py` | Creates the repo, pushes files with the Git Data API, enables Pages + HTTPS, verifies live |
| `sitemap.xml`, `robots.txt`, `.nojekyll` | SEO + Pages |
| `screenshots/` | Desktop / mobile / print captures (local only, not published) |

## How to publish again

```bash
python3 publish_meeting_cost.py   # reads $GITHUB_NAENGSUSTUDIO_PAT (vault) — never printed
```

## QA log (2026-12-23, live browser + DOM)

- **i18n**: HTML `data-i18n*` 136 keys + JS-referenced keys = **254 UI keys per language**, missing 0 in either language. `esprima` parse OK.
- **EN Team weekly (first preset)**: 6 attendees · `$315.00` / meeting · `$1,365.00` / mo · `$16,380.00` / yr · `$5.25` / min · `$0.09` / sec · burn `$315.00 / hr`. 4 roles (Product Manager 1×55, Engineer 3×58, Designer 1×48, QA Analyst 1×38); agenda 50 of 60 min → `✓ 10 min buffer`.
- **KO 팀 주간 (same preset, KO)**: `₩297,000` / `₩1,287,000` / `₩15,444,000` / `₩4,950` / `₩83`; roles 팀장 1×60,000 · 개발자 3×52,000 · 디자이너 1×45,000 · QA 담당 1×36,000.
- **Executive strategy preset**: EN `$525.00` / `$2,275.00` / `$27,300.00` · `$350.00 / hr` · `$5.83` / min · `$0.10` / sec · 85 of 90 min → `✓ 5 min buffer`; KO `₩600,000` / `₩2,600,000` / `₩31,200,000` · `₩400,000 / hr` · `₩6,667` / min · `₩111` / sec.
- **EN ↔ KO toggle**: with a preset active, switching language reloads the same preset in the other language and the currency symbol switches correctly ($ ↔ ₩); after editing, typed values stay and rates convert at ₩1,400 = $1.
- **Live timer**: Start → 00:06 · `$0.58` elapsed cost (`6.6 s × $0.0875`); agenda NOW line `10:00 → 09:52 left in this item`; Pause at 00:09 · `$0.87`; status chips Ready / Running / Paused / Over time; Start resets button disabled states; preset change resets the timer.
- **Headcount mode**: 4 attendees × ₩100,000 → `₩400,000 / hr`, `₩600,000` per meeting; sheet shows one "Average attendee" row.
- **Role add (5/10)**: 운영팀 2 people × ₩50,000 → hourly `₩500,000`, meeting `₩750,000`, monthly `₩3,250,000`, annual `₩39,000,000`, per-min `₩8,333`, per-sec `₩139`, 6 people, role 5 cost `₩150,000`.
- **Agenda add (5/8)**: new 10-min item → 95 of 90 min → `⚠ 5 min over` (builder badge + sheet badge); check agenda 1 → row strikes through, NOW moves to item 2 (`20:00 후 시작`), sheet `현재` tag moves to row 02.
- **Reset**: confirm dialog → blank sheet (headcount mode, 1 attendee, zeros); preset click restores the example.
- **Export JSON** (2,420 B): meeting / setup / totals / participants / agenda / agendaSummary / timer — e.g. `hourlyBurnRate 500000`, `costPerMeeting 750000`, `monthlyCost 3250000`, `annualCost 39000000`, `overMinutes 5`, `currentIndex 2`.
- **Export CSV** (886 B, UTF-8 BOM): totals block + participants (5 rows + total) + agenda (5 rows + total) + timer rows.
- **Print / PDF**: EN Team 98,142 B → **1 page** (594.96 × 841.92 pt, A4 portrait); KO Team 176,478 B → **1 page**; KO Exec-edit (5 roles + 5 agenda, overrun) 182,591 B → **1 page**. Rendered page-1 PNGs reviewed.
- **Layout**: 1920 px viewport — `innerWidth 1920`, `scrollWidth 1905` (no horizontal overflow). Mobile 390 px (same-origin iframe wrapper, removed afterwards) — `innerWidth 390`, `doc scrollWidth 375` (no overflow); each sheet table sits in `.table-scroll` (client 316 / scroll 460) with a `Swipe the table sideways →` hint.
- **Links**: 42 hrefs (36 external) — all external links except the canonical URL and the YouTube channel carry `utm_source=webtool7&utm_medium=organic`; `LAUNCH50` 9, Gumroad product links 6, Amazon 6 (2 ASINs), Etsy 6 (all `naengsustudio.etsy.com`), hub 7; **www-Etsy links 0 · paid Notion product-id fragment 0** (also enforced by the publish script); 2 script tags (JSON-LD + app.js), third-party requests 0.
- **Fixed during QA**: (1) `setLang()` did not update `state.currency` on the preset-reload branch → currency stayed ₩ in EN (`7e3b2c6`); (2) agenda current-item window compared seconds to minutes → wrong "left / over" text (`7e3b2c6`); (3) timebox display `1:00:00` → `60:00` via `fmtTimebox` (`7e3b2c6`); (4) JSON export local date + rounded `monthlyFactor` (`90bc846`); (5) mobile swipe hints for the two sheet tables + `app.js?v=4` cache-bust.
- **Screenshots** (`screenshots/`, `read_file` reviewed): desktop EN/KO top, builder, sheet; desktop resources, resources2, footer; mobile EN top, builder, roles, agenda, timer/sheet, sheet-top; print EN Team, KO Team, KO Exec-edit (PDF + page-1 PNG).
- Temporary mobile QA wrapper `qa-mobile.html` was uploaded only for the 390 px captures and deleted from the repo afterwards (404 verified).
