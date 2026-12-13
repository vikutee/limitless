# Limitless Mindset website

The website for **[ourlimitlessmindset.com](https://ourlimitlessmindset.com)**: the Quantum Shift Method by Viktorija Jukneviciute.
Checkout, log-ins, course lessons and memberships run on Payhip at **my.ourlimitlessmindset.com**.

## Where things are

| Folder or file | What it is |
|---|---|
| `site/` | The website itself. Everything in here goes live. |
| `site/settings.js` | Store link, product codes, log-in link, application form, prices, contact details and business address. Most changes happen here. |
| `site/assets/share-v2.jpg` | The banner people see when the site is shared on WhatsApp, Instagram, Facebook, LinkedIn or X. |
| `site/assets/viktorija.jpg` | Viktorija's photo (About section; a round version sits in the 1:1 section). |
| `content/` | Text and images for setting up Payhip, including logos, covers and square photos. Not part of the website. |
| `scripts/check-site.mjs` | Automatic check of page titles, share tags, links and settings. |

## How a change goes live

1. Ask Claude for the change (or edit a file here on GitHub).
2. The change goes on its own branch and a pull request opens. The site check runs automatically and Vercel builds a private preview.
3. Once the pull request is merged into `main`, Vercel puts it live on ourlimitlessmindset.com within a minute or two.
4. The branch is deleted automatically. Old Vercel previews are removed after 30 days, and the last 10 live versions are kept.

Nothing reaches the live site until it's merged into `main`.
**To undo a change:** in Vercel, open Deployments, find the previous production deployment, open its ⋯ menu and choose *Instant Rollback*.

## Good to know

- Prices on the site must match Payhip: change them in both places.
- This repository is public. Never put passwords, API keys or private details in it.
- Optional: in GitHub, open *Settings → General → Pull Requests* and tick *Automatically delete head branches*. The cleanup workflow already does this; the setting is a backup.
