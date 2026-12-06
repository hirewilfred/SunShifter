# SunShifter Technologies — marketing site

Repo: hirewilfred/SunShifter · Live: https://sunshift-orcin.vercel.app (auto-deploys from `main`)

Static, dependency-free site (HTML / CSS / vanilla JS). Deploys as-is to Vercel, Netlify, or GitHub Pages.

## Structure
- `index.html` — single-page site: hero, pillars, why, technology diagram, applications, pathway, partners, contact, footer
- `styles.css` — design tokens at the top (`:root`): charcoal ink, warm paper, sunrise gradient; Barlow Condensed display + Inter body
- `main.js` — sticky header, scroll reveals, section rail, animated system diagram, pathway progress, mailto contact form
- `assets/` — concept-plate crops from the original mockup (illustrative, not finished installs)

## Run locally
Open `index.html`, or `npx serve .`

## Deploy (Vercel)
Import the repo → Framework preset: **Other** → no build command → output directory `.`

## Before launch
- Replace concept renders with real install photography when available
- Contact form opens a pre-filled email to info@kiggroup.ca; swap for a form endpoint (Formspree, HubSpot, CRM webhook) to capture leads

## Hero video
The hero plays a 10-second loop of the SunShifter YouTube video, muted, behind the headline.
Change the clip in `index.html` on the `.hero__video` element:
- `data-start` — first second of the clip
- `data-end` — last second of the clip (remove it to play and loop the whole video)
