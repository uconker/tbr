# TBR — The Bulking Room

A shared progress-tracking PWA for a Discord gym group. Log weight, measurements,
and optional photos; see everyone's trends on one combined, filterable graph.

## What's already done

- Discord login wired via Supabase Auth
- Database schema with row-level security (everyone can view, only you can edit your own entries)
- Photo storage bucket
- Combined graph (weight / BMI / measurements) with clickable, status-colored points
- Entry form (weight, optional backfill date, status, measurements, note, photo)
- Live updates — when anyone logs an entry, everyone's graph refreshes automatically
- PWA manifest + service worker so it installs to a phone home screen

## One-time setup

### 1. Supabase project + Discord OAuth
If you haven't already: create a Supabase project, register a Discord application,
add the Discord Client ID/Secret to Supabase's Discord auth provider, and add
`https://<your-project-ref>.supabase.co/auth/v1/callback` as a redirect URL in
Discord's OAuth2 settings. (You've done this if you're reading this after our setup chat.)

### 2. Run the database schema
In Supabase: **SQL Editor → New query**, paste in the contents of `supabase/schema.sql`, and run it.
This creates the `profiles` and `entries` tables, security rules, and the `progress-photos` storage bucket.

### 3. Get your API keys
Supabase → **Project Settings → API** → copy the **Project URL** and **anon public key**.

### 4. Local setup
```bash
cp .env.example .env
# paste your Project URL and anon key into .env

npm install
npm run dev
```
Open the local URL it prints. Try logging in with Discord and saving an entry.

### 5. Set your height (for BMI)
BMI needs a height. For now, the simplest way to set it is directly in Supabase:
**Table Editor → profiles → find your row → set `height_cm`**. (A proper in-app
settings screen for this — plus unit preference and line color — is a natural
next addition once the core loop is solid.)

## Deploying to GitHub Pages

1. Create a new GitHub repo and push this project to it.
2. In the repo, go to **Settings → Secrets and variables → Actions** and add two
   repository secrets: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (same
   values as your `.env`).
3. In **Settings → Pages**, set the source to **GitHub Actions**.
4. **Important:** open `vite.config.js` and set `base: "/your-repo-name/"` to match
   your actual repo name exactly (case-sensitive).
5. Push to `main` — the included GitHub Actions workflow (`.github/workflows/deploy.yml`)
   builds and deploys automatically. Your app will be live at
   `https://<your-username>.github.io/<your-repo-name>/`.
6. Back in Discord's OAuth2 settings, add that live URL's callback
   (`https://<your-project-ref>.supabase.co/auth/v1/callback` — this doesn't change,
   it's still Supabase's URL, not GitHub's) — this was already added in step 1, so
   nothing to do here unless you're adding a custom domain later.

Once live, visiting the site on a phone and using "Add to Home Screen" (iOS Safari)
or the automatic install prompt (Android Chrome) will install it like an app.

## What's still mocked / left to build

- **Profile settings screen** — for now, height/units/line-color are set directly
  in the Supabase table editor. A simple in-app settings page is the natural next step.
- **Unit conversion** — the schema stores everything in kg/cm; per-user display in
  lbs/inches would need a small conversion layer in the UI.
- **PR/lift tracking** — intentionally out of scope for this version, planned as a
  phase 2 addition (its own leaderboard/feed, separate from the body-tracking graph).
- **Chronological backfill sorting** — entries are sorted by date already (this is
  real data now, not the mocked prototype), so backfilled past dates will correctly
  slot into their real position on the graph.

## Project structure

```
src/
  App.jsx              — auth session, data fetching, realtime, screen routing
  supabaseClient.js     — Supabase client setup
  theme.js              — shared design tokens, measurement list, status colors
  components/
    LoginScreen.jsx
    Dashboard.jsx        — graph, filters, metric tabs, photo feed
    EntryForm.jsx        — log an entry
    DetailModal.jsx       — popup when a graph point is clicked
supabase/
  schema.sql            — run this once in the Supabase SQL editor
public/
  manifest.json, sw.js, icons/  — PWA install support
```
