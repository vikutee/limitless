# Limitless Mindset: notes for Claude

Viktorija Jukneviciute's ("Vic") coaching site, live at https://ourlimitlessmindset.com.
Static HTML/CSS/JS with no build step. Payhip (https://my.ourlimitlessmindset.com) handles checkout,
customer accounts, course delivery, the 1:1 membership, payment plans and VAT.

## The owner

Vic (Viktorija) runs the business and isn't technical: use plain words, one step at a time, and ask for a
screenshot when a screen is unclear. Her guides are private Claude artifacts, readable only in the owner's
Claude account:

- Start here: running Limitless Mindset (a Claude Doc): https://claude.ai/artifact/GnUuvd4CAP88CC8qgdpr6B
  Keep its status table and to-do list current whenever something gets done or changes.
- Payhip setup kit: https://claude.ai/artifact/K4E3n3YNPxpEZ7pesymtaB
- Launch plan (background): https://claude.ai/artifact/P1vtz5BQHdan7NgHk146K6

## Layout

- `site/` is everything served. Vercel project `limitless-mindset` (team `limitless-mind-set`, Pro) uses
  Root Directory `site`, framework "Other", no build command. `site/vercel.json` sets clean URLs, headers and caching.
- `site/settings.js` (`window.LM`) is the only place for the Payhip store link, product codes, log-in link,
  application form, contact details, business address and prices. `site/assets/site.js` wires `[data-buy]`
  buttons to Payhip; empty values fall back to "email to order", so the site never shows a broken button.
- `site/assets/share-v2.jpg` is the og:image (1200×630 JPEG, keep it under 300 KB). If you change the banner,
  give it a new filename and update every og:image/twitter:image, so WhatsApp and Facebook fetch it again.
- `content/` holds Payhip copy and images. It isn't deployed.
- Run `node scripts/check-site.mjs` before every commit. CI runs it on every pull request and on main.

## Shipping changes

1. Branch from `main` as `claude/<topic>`. Never push to `main` directly.
2. Commit, push, open a pull request. Wait for the Site check workflow (and the Vercel preview when `site/` changed).
3. Squash-merge. The Vercel project has been connected to GitHub since 16 December 2026 (production branch `main`):
   a merge that changes `site/` goes live by itself, and a pull request that changes `site/` gets a private preview.
   Vercel skips the build when nothing under `site/` changed. If the project's `link` is ever null again, run
   `python3 scripts/deploy_vercel.py` after merging: it puts `site/` from origin/main live through the API
   (`--dry-run` checks access first).
4. `.github/workflows/cleanup-merged-branches.yml` deletes the merged branch; a weekly sweep catches leftovers.
5. Check production through the Vercel API (deployment READY and aliased to ourlimitlessmindset.com).
   The cloud environment's proxy adds the Vercel credential for api.vercel.com: never put a token in a
   command, file or commit.
6. Do the work in the main conversation; the owner doesn't want extra sessions in the app's list. In-chat
   helpers (the Agent tool) are fine. If you ever start a separate session, archive it once its work is merged.

## Integrations

- The Vercel (api.vercel.com) and Payhip (payhip.com) API keys are network secrets on the cloud environment.
  The proxy adds them to requests, so never put a key in a command, file or commit.
- The Payhip API reads the key from the `payhip-api-key` header. It covers only coupons (`/api/v2/coupons`:
  list, get, create) and license keys. Products, prices, pages and settings are changed in the Payhip dashboard.

## Rules

- The repository is public: no secrets, tokens, private emails or customer data.
- Prices must match Payhip: book £28, course £369 or 3 × £123, 1:1 mentorship £1,200 a month, challenge free.
  When one changes, change `settings.js` and Payhip together.
- Never invent testimonials, results, numbers, credentials or guarantees. Copy must describe what the
  Payhip products actually contain.
- Keep the design: colours #160F2E, #F2B84B, #A87FFF; fonts Sora, Manrope and Fraunces for the italic accents (self-hosted in `site/assets/fonts`).
- UK business: keep the terms, privacy page and business address current. The address goes in `settings.js`.
