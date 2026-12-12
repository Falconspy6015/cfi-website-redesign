# CFI Website — Game Plan

> Living document. Re-prioritise as things change. Claim a task by putting your name in the **Owner** column in a PR to this file (or in the group) *before* starting, so nobody redoes work.

**Goal:** a minimum deployable website with all the important info, no known vulnerabilities and no rough edges, live on the IITM server **before the next alumni gathering**. Its main job there is to push Joy of Giving. After that, it grows into a full backend: admin, events, registrations and docs.

**Live preview (current UI):** https://falconspy6015.github.io/cfi-website-redesign/

---

## 0. Key findings from the repo audit (Dec 2026)

| # | Finding | Why it matters |
|---|---|---|
| F1 | **The homepage imports a 40 MB video** (`src/assets/videos/video_0.mp4` in `CfiEnvironment.jsx`). `jade-demo.mp4` is 63 MB. Most PNGs are 1.5–2.3 MB. `.git` is 144 MB. | At 100k visitors, the homepage video alone is **about 4 TB of traffic**. This is the #1 scaling problem, ahead of anything server-side. |
| F2 | **Content is hardcoded inside components.** Teams are in `AbhiyaanGlossary.jsx`, trophies in `TrophyGlossary.jsx`, headlines in `mediaItems.js`, and clubs appear in both `clubs.json` and `destinations.js`. | Nothing can be edited without a code change. The two copies of club data will drift apart. |
| F3 | **The 6 team pages are copy-paste.** Agnirath shows Abhiyaan's workspace image, 4 teams reuse the BOLT image/video, and the files still say `// Replace with your actual filename`. | Every fix has to be made 6 times. |
| F4 | **Hotspots are hardcoded percentages on the hero image** (`left: "44.95%", top: "26.9%"` in `CfiEnvironment.jsx`). | When the BnE team delivers real images, every hotspot breaks (task 2). |
| F5 | **Dead files:** `components/ClubPanel.jsx`, `components/ExperienceTopBar.jsx/.css`, `assets/markers/events-marker.gif` (4.1 MB), `assets/markers/labs.png`, `assets/react.svg`, `assets/vite.svg`, `public/icons.svg`. | Bloat. |
| F6 | **About 15 lint warnings**, inline styles (`Events.jsx`), a single 1,000-line `App.css`, and inconsistent naming (`Abhudhay`/`Abhyuday`, `raftar`/`Raftaar`). | Maintainability. |
| F7 | **Weaknesses in the current admin backend** (`server/adminApi.js`). See §3.1. | Task 7. |
| F8 | **Joy of Giving cannot be embedded.** It sends `X-Frame-Options: SAMEORIGIN`. It already has CFI pages: `/projects/cfi-student-projects` and `/contribute/raftar-formula-racing`. | Task 4 must be **our own UI that deep-links into JoG**, not an iframe. We never handle payments. |
| F9 | **Government website rules (GIGW 3.0, guideline 5.3.1)** require a **security audit and clearance certificate before production hosting**, from NIC, STQC or a CERT-In-empanelled auditor. GIGW also expects WCAG 2.1 AA accessibility. | **Confirm with IITM CC whether this applies to us.** If it does, the audit needs lead time, so it has to be in the schedule. |

---

## 1. Strategy: two tracks

The fastest way to "no vulns before the alumni gathering" is to **ship the first version as a static site** and keep the backend off the public internet until it's ready.

```
Track A — STATIC MVP (ships before the alumni gathering)
  Content = JSON files in the repo, edits = PRs. No login, no database, no API.
  Served by Nginx on the IITM server with strict security headers.
  Attack surface ≈ a file server. Easily handles 100k concurrent users once media is fixed.

Track B — BACKEND (built in parallel, goes live only after review/audit)
  Admin CMS, roles, events, registrations, docs, uploads.
  The public site keeps reading cached/published JSON, so the DB never sits on the hot path.
```

The current self-edit admin is **not** deployed in Track A. On the IITM server, `/admin` shows "coming soon" until Track B passes review.

---

## 2. Target architecture (Track B, designed now so Track A doesn't need redoing)

```
                 ┌───────────────────────── IITM server ─────────────────────────┐
  Browser ──TLS──►  Nginx                                                        │
                 │   ├─ /            → static React build (immutable, cached)     │
                 │   ├─ /content/*   → published JSON snapshots (cached 60s)      │
                 │   ├─ /media/*     → processed images (immutable, cached)       │
                 │   └─ /api/*       → Fastify API  (rate limited)                │
                 │                      ├─ PostgreSQL                             │
                 │                      └─ Redis (sessions, rate limits, cache)   │
                 └────────────────────────────────────────────────────────────────┘
  Large videos → YouTube (CFI channel), embedded via youtube-nocookie.com
```

**Publish model:** admins edit drafts in the DB and press **Publish**. The API then writes `/content/*.json` snapshots, which Nginx serves.

This means 100k visitors read **static files**, not the database, and a public-path bug cannot touch the DB. The API only does work for admins, registrations and form submissions.

### 2.1 Framework choices

| Concern | Choice | Why |
|---|---|---|
| Frontend | **Keep React 19 + Vite + React Router** | The team already knows it, and a static build is ideal for scale. Move to TypeScript gradually (new files `.tsx`). |
| Styling | CSS Modules or per-feature CSS + shared design tokens (`tokens.css`) | Removes the 1,000-line global `App.css` without bringing in a framework. |
| Backend | **Node 22/24 LTS + Fastify + TypeScript** | Fast, schema-first validation, first-party security plugins (`@fastify/helmet`, `@fastify/rate-limit`, `@fastify/cookie`, `@fastify/csrf-protection`, `@fastify/multipart`). Same language as the frontend. |
| Validation | **Zod** in `packages/shared`, used by both API and admin forms | One schema per content type. The API rejects anything not in it. |
| DB | **PostgreSQL 16+** with **Drizzle ORM** and migrations | Parameterised queries by default. Migrations are reviewed in PRs. |
| Sessions / rate limits | **Redis** | Shared state means rate limits work behind the proxy and survive restarts. |
| Admin auth | **IITM SSO / Google OAuth restricted to `@smail.iitm.ac.in` / `@iitm.ac.in`** (ask CC what's available) | **We store no passwords at all.** This removes a whole class of vulnerabilities. Local scrypt/argon2 accounts with TOTP only as a break-glass super-admin. |
| Image uploads | **sharp** re-encodes every upload to WebP/AVIF at fixed sizes | Strips EXIF/GPS metadata and kills polyglot/malicious files. No SVG uploads. |
| Video | YouTube embeds, not self-hosted | Removes the bandwidth problem entirely. |
| Captcha (registrations) | Cloudflare Turnstile or hCaptcha | Stops bots on public forms. |
| Testing | **Vitest** (unit), **Playwright** (e2e + mobile viewports), **k6** (load) | |
| Security CI | Dependabot, `npm audit`, **gitleaks** (secrets), **CodeQL**, **OWASP ZAP baseline** against staging | Covers OWASP Top 10:2025 A03 (supply chain) and A02 (misconfiguration). |
| Local dev | `docker compose up` (Postgres + Redis) | Everyone gets the same setup. |

### 2.2 Data model (summary)

```
users(id, email, name, role: super_admin|editor|viewer)      ← identity from SSO
user_orgs(user_id, org_id)                                    ← editor scoped to their team/club
orgs(id, slug, kind: team|club, name, floor, room, accent, logo, workspace_image,
     description, contact_email, website, jog_url, published_at, ...)
org_items(org_id, type: achievement|project|activity|competition|focus, title, body, image, position)
trophies(id, org_id?, title, competition, year, category, image, description)
media_items(id, type: article|video|gallery|press, title, summary, url, youtube_id, image, org_id?, published_at)
events(id, slug, title, starts_at, ends_at, venue, org_id?, description, image,
       registration: none|internal|external, capacity, status: draft|published)
registrations(id, event_id, name, email, roll_no?, consent_at, created_at)   ← minimal PII
donor_causes(id, title, blurb, image, jog_url, org_id?, position)            ← JoG deep links
scene_anchors(scene_id, target, x, y, w, h)                                  ← hotspots as data (task 2)
documents(id, title, file, visibility)                                       ← "docs"
audit_log(user_id, action, entity, entity_id, diff, ip, at)
```

---

## 3. Security plan (task 7 + general)

### 3.1 Problems in the current admin (`server/adminApi.js`)

The code has good foundations: scrypt hashing, CSRF tokens, HttpOnly SameSite cookies, file signature checks and atomic writes. These are what's wrong:

1. **Rate limiting uses `socket.remoteAddress`.** Behind Nginx, every user has the proxy's IP. Five bad logins from anyone lock out **every admin**, and the limit stops being per-attacker.
2. **Sessions and login attempts live in unbounded in-memory `Map`s.** A flood of requests can exhaust memory, and a restart logs everyone out.
3. **No roles.** Any admin can create or delete other admins and edit every club.
4. **The admin API writes into the source tree** (`src/data/clubs.json`) and uploads into `public/`, so a running server mutates its own code directory.
5. **Username enumeration by timing.** An unknown username skips the scrypt check, so the response is faster.
6. **No security headers on the static server** (`server/index.js`): no CSP, HSTS, `X-Frame-Options`, `Referrer-Policy` or `nosniff` on files. Unknown paths return `200` with `index.html`.
7. **External `https://` image URLs and `http://` website links are allowed.** These enable mixed content, tracking pixels and hotlinked content changing under us.
8. **No audit log.** We can't tell who changed what.
9. **Bootstrap re-arms itself.** If `adminUsers.json` is deleted, the `.env` password silently becomes a valid admin again.
10. **Uploads are base64 inside an 8 MB JSON body** and parsed fully into memory.

**Decision:** don't patch this into production. Track B replaces it: SSO removes 1, 5 and 9; Redis fixes 1 and 2; RBAC fixes 3; DB plus object storage fix 4; Nginx and helmet fix 6. Until then it is **local-only**.

### 3.2 Baseline controls for Track B (mapped to OWASP Top 10:2025)

- **A01 Broken Access Control:** deny by default. Every admin route checks role *and* org scope on the server. Test that an editor of club X gets `403` on club Y.
- **A02 Misconfiguration:** strict CSP (`default-src 'self'`, YouTube frame allow-list, no `unsafe-inline`), HSTS, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. Turn off the Server header. Return generic errors.
- **A03 Supply chain:** committed lockfile, `npm ci`, Dependabot, pinned GitHub Action SHAs, as few dependencies as possible.
- **A04 Crypto:** TLS only. SSO, so no password storage. Secrets in env/secret store, never in git (gitleaks in CI).
- **A05 Injection:** Drizzle parameterised queries, Zod on every input, React escaping, **no `dangerouslySetInnerHTML`**. Rich text = Markdown rendered with a sanitiser.
- **A07 Auth:** SSO; Redis-backed sessions with idle and absolute timeouts; new session ID on login; `__Host-` cookie prefix; `Secure; HttpOnly; SameSite=Lax`.
- **A08 Integrity:** uploads re-encoded with sharp, stored outside the web root, random names, size limits at Nginx and the app.
- **A09 Logging:** `audit_log` for every write; structured logs (pino); alert on repeated `401`/`403`/`429` responses.
- **A10 Exceptional conditions:** central error handler, timeouts on everything, never leak stack traces.
- **Abuse / DoS:** Nginx `limit_req` per IP (with the real client IP set correctly), API rate limits in Redis, captcha plus per-email limits on registrations, body size caps.
- **Privacy (India DPDP Act 2023):** registrations collect the minimum, record consent with a timestamp, have a retention period (e.g. delete 90 days after the event), and a privacy notice page.
- **Process:** two-person review on `apps/api` (CODEOWNERS), a ZAP baseline scan on staging, and a **CERT-In-empanelled audit before go-live if CC requires it (F9)**.

### 3.3 Scaling to about 100k concurrent users

- **Page weight budget: under 2 MB on first load**, with Lighthouse performance at least 90 on mobile. Right now the homepage is more than 40 MB.
- All static assets get hashed filenames and `Cache-Control: public, max-age=31536000, immutable`. `index.html` and content JSON are `no-cache` or `max-age=60`.
- Images: responsive `srcset`, WebP/AVIF, lazy-loaded below the fold.
- Ask CC whether there's an institute CDN or reverse-proxy cache in front of the server.
- Before go-live, run **k6 load tests** of the public path at the target concurrency on staging.

---

## 4. Proposed repo structure

```
cfi-website/
├─ apps/
│  ├─ web/                    React + Vite (public site + admin UI)
│  │  └─ src/
│  │     ├─ app/              routes, layout, providers
│  │     ├─ features/
│  │     │  ├─ home/          scene + hotspots + tour
│  │     │  ├─ orgs/          ONE TeamPage/ClubPage template + glossary
│  │     │  ├─ wall-of-fame/
│  │     │  ├─ donor-wall/
│  │     │  ├─ media/
│  │     │  ├─ events/
│  │     │  ├─ map/
│  │     │  └─ admin/         (Track B)
│  │     ├─ components/ui/    Button, Card, Panel, Glossary shell…
│  │     ├─ lib/              content loader, hooks
│  │     └─ styles/           tokens.css, base.css
│  └─ api/                    Fastify (Track B)
├─ packages/shared/           Zod schemas + types (content contracts)
├─ content/                   Track A: teams.json, clubs.json, events.json, media.json,
│                             trophies.json, donor-causes.json, scenes.json
├─ infra/                     nginx.conf, docker-compose.yml, deploy notes
├─ docs/                      this plan, ADRs, contributing guide
└─ .github/                   CI, CODEOWNERS, PR template, Dependabot
```

`content/*.json` in Track A uses **the same shapes as the DB tables in §2.2**, validated by the same Zod schemas. Moving to Track B is then just a seed import.

---

## 5. Phased game plan

### Phase 0 — Foundations and cleanup (start immediately, about 1 week)
Do this first, before feature work, because it changes paths everyone works on. **One person owns it and merges quickly**; others wait or work on design in the meantime.

| ID | Task | Owner |
|---|---|---|
| P0.1 | Agree on this plan, the deadline (alumni gathering date) and owners. Ask CC the questions in §7. | |
| P0.2 | Set up CI: lint + build + (later) tests on every PR, branch protection on `list`, CODEOWNERS, PR template. **Stop auto-deploying `list` to GitHub Pages**; use preview deploys instead. | |
| P0.3 | Delete the dead files (F5). Fix the lint warnings (F6). | |
| P0.4 | **Media diet:** take the videos out of the repo and put them on YouTube (or compress to under 3 MB loops), convert PNGs to WebP/AVIF at sensible sizes, set the page weight budget. Later, purge large blobs from git history with `git filter-repo` (coordinate: everyone re-clones). | |
| P0.5 | Restructure to §4 (start with `apps/web` + `content/` + `features/`). | |
| P0.6 | Move all hardcoded content into `content/*.json` with Zod schemas: teams (from `AbhiyaanGlossary.jsx`), trophies, media, clubs (merge `destinations.js` into `clubs.json`). | |
| P0.7 | **One `OrgPage` template** replacing the 6 team files and `ClubPage`; fix the wrong images (F3); standardise slugs (`abhyuday`, `raftaar`) with redirects from the old URLs. | |
| P0.8 | Design tokens + shared UI components (button, card, panel, glossary shell); split `App.css` by feature. | |

### Phase 1 — Static MVP for the alumni gathering (Track A)
Priority order. **Donor Wall first**, because it's the reason for the deadline.

| ID | Task (maps to your list) | Notes | Owner |
|---|---|---|---|
| P1.1 | **Donor Wall → Joy of Giving (task 4)** | Our own UI in the building concept: CFI-wide cause, then per-team cause cards, each a deep link to the matching JoG page (e.g. `/projects/cfi-student-projects`, `/contribute/raftar-formula-racing`). "Why give", impact numbers, a donor acknowledgement wall (with consent), a QR code for the gathering. Get the JoG/ACR team to confirm the URLs and whether they offer UTM tracking. **No payment handling on our side.** | |
| P1.2 | **Image-independent hotspots (task 2)** | Hotspots become data: `content/scenes.json` → `{ image, width, height, anchors:[{target,x,y,w,h}] }` with coordinates relative to the image. Render them in a layer that matches the image's real aspect ratio (works with `object-fit`). Add a dev-only "click to place anchor" tool that prints the JSON. Swapping the BnE images = edit JSON, no code. | |
| P1.3 | **Mobile and responsive (task 1)** | Below about 768px, **don't use hotspots as the main navigation.** Show a "floor directory" view (cards per floor, sticky bottom nav), with the scene as an optional backdrop. Define breakpoints (360 / 768 / 1024 / 1440). Playwright screenshots at each one in CI. | |
| P1.4 | **Wall of Fame rework (task 3)** | Data-driven from `trophies.json`: filter by team / year / category, a timeline view, a team crest on each trophy. Design pass first (Figma or a quick mock), then build. | |
| P1.5 | **Maps accuracy (task 6)** | Get real floor plans and room numbers from CFI. One source of truth for location (`org.floor`, `org.room`, `scene_anchors`); `BuildingHelperMap` renders from it, with no second hand-kept list. | |
| P1.6 | **Events + calendar v1 (task 8)** | `content/events.json` → upcoming list + month view + per-event page; "Add to Google Calendar" link + an `.ics` file. Registration = external link (Google Form) until Track B. | |
| P1.7 | **Media v1 (task 5)** | `content/media.json` with types (article / video / gallery / press); a grid with filter by type and team; videos as YouTube embeds; the headlines ticker reads the same file. | |
| P1.8 | Accessibility pass | Keyboard paths for every hotspot, focus styles, alt text, contrast, reduced-motion. Aim for WCAG 2.1 AA (GIGW). | |
| P1.9 | Production hosting on the IITM server | Nginx config in `infra/` with the §3.2 headers, TLS, caching rules, real 404s, gzip/brotli. Staging and prod. ZAP baseline scan. Lighthouse above 90. | |
| P1.10 | Edge-case QA | Broken links, empty states, slow 3G, old Safari/Android, deep-link refresh on every route, 404 page. | |

**Definition of done for the MVP:** all routes have real content (no "coming soon"), work at 360px, page weight is under budget, ZAP shows no medium-or-higher findings, the audit is passed if CC requires it (F9), and the Donor Wall links are verified with the JoG team.

### Phase 2 — Backend (Track B, start in parallel once Phase 0 lands)

| ID | Task | Owner |
|---|---|---|
| P2.1 | `apps/api` skeleton: Fastify + TS + Drizzle + Postgres + Redis + docker-compose; health check; helmet; rate limits; error handler; pino logs. | |
| P2.2 | Schema + migrations (§2.2) + a seed script that imports `content/*.json`. | |
| P2.3 | Auth: SSO/OAuth (domain restricted), sessions in Redis, RBAC with org scoping, audit log. Write the access-control tests first. | |
| P2.4 | Admin CRUD for orgs → publish to `/content/*.json` snapshots. Then events, media, trophies, donor causes, scene anchors (with the visual anchor editor). | |
| P2.5 | Uploads: multipart streaming, sharp re-encode, size limits, storage outside the web root. | |
| P2.6 | Registrations: forms per event, captcha, email confirmation, capacity, CSV export for organisers, DPDP consent and retention job. | |
| P2.7 | Docs section (`documents`, with public and members-only visibility). | |
| P2.8 | Security review: internal review against ASVS 5.0 Level 2, ZAP full scan on staging, k6 load test, then an external audit if required. Only then expose `/admin` and `/api` publicly. | |

### Phase 3 — Later
Analytics (privacy-friendly, self-hosted, e.g. Plausible/Umami), search, a newsletter, alumni-facing project updates linked to JoG causes, i18n if required by GIGW.

---

## 6. Workflow norms (from the group, made concrete)

- **Branches under your name:** `name/short-topic` (e.g. `madhav/donor-wall`). PR into `list`; never push to `list` directly.
- **Claim before you start:** put your name in the Owner column above (small PR) **and** post in the group.
- Small PRs (under about 400 lines changed), one task each. Use AI for help, but **you** must understand and test what you merge; AI-written code in `apps/api` gets the two-person review.
- Every PR: lint + build pass, screenshots for UI changes (desktop + 360px), no new hardcoded content in components.
- Large binaries never go in git. Media goes through the media pipeline / YouTube.
- Secrets never go in git. `.env.example` only.

---

## 7. Open questions (need answers to lock the plan)

1. **When is the alumni gathering?** That sets the Phase 1 deadline.
2. **IITM CC hosting details:** VM or managed? Can we run Docker/Postgres/Redis? Is there a reverse proxy/CDN in front? Domain (`cfi.iitm.ac.in`?) and TLS?
3. **Is a CERT-In/STQC security audit required** before hosting on the institute server (GIGW 5.3.1)? Who pays for it and how long does it take?
4. **SSO:** does CC provide institute SSO (LDAP/SAML/OIDC), or do we use Google OAuth on `smail.iitm.ac.in`?
5. **Joy of Giving:** contact at ACR/JoG (`jog_admin@alumni.iitm.ac.in`) to confirm per-team cause URLs, logo usage, donor-name display consent and tracking.
6. **BnE team:** when do the real background images arrive? Their aspect ratios and sizes should be agreed now so the anchor system fits.
7. **Floor plans:** who can give accurate room/floor placement for every team and club?

---

## References
- OWASP Top 10:2025 — https://owasp.org/Top10/2025/0x00_2025-Introduction/
- OWASP ASVS (5.0) — https://owasp.org/asvs
- OWASP Session Management Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- GIGW 3.0 security guidelines — https://guidelines.india.gov.in/security-guidelines-and-attributes/
- Joy of Giving (IITM) — https://joyofgiving.alumni.iitm.ac.in
