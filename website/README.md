# Realest AI website

Source for [realestai.in](https://realestai.in): a Vite + React + Tailwind single page, plus
static legal pages.

| Path | What it is |
|---|---|
| `src/` | The React homepage, and `enquiry.ts`, which sends both enquiry forms |
| `enquire/` | The enquiry form at [realestai.in/enquire/](https://realestai.in/enquire/), for Instagram and other links (see below). No React, so it loads fast |
| `public/` | Copied as-is into the build: `CNAME`, `app-icon.png`, `brokers/` (the page for property brokers), `privacy/`, `data-deletion/`, `legal.css` |
| `dist/` | Local build output (not committed) |

## Enquiry form

The same form is on the homepage (`#contact`, `src/EnquiryForm.tsx`) and on its own at
`/enquire/` (`enquire/`, for links from Instagram). Both send with `src/enquiry.ts`, which emails
each enquiry to us through [Web3Forms](https://web3forms.com) (free up to 250 a month). There's
no server or database.

The Web3Forms access key is `WEB3FORMS_KEY` in `src/enquiry.ts`. It can only send to the inbox it
was created for, so it's safe in public code. For a different inbox, get a key on
web3forms.com and replace it there. The list of services people can pick is
`INTERESTS` in the same file.

**The emails:** the subject is `New enquiry from <name> (<where they came from>)`. The body has
a `wa.me` link that opens a WhatsApp chat with them, and if they gave an email, **Reply** goes
to them. "Came from" is the link's `utm_source`, otherwise `instagram` or `facebook` when the
page was opened inside those apps.

**Links to share:**

| Where | Link |
|---|---|
| Instagram bio | `realestai.in/enquire/?utm_source=instagram_bio` |
| A story or post | `realestai.in/enquire/?utm_source=instagram_story` |
| Preselect a service | add `&interest=whatsapp_broker` (also `realassist`, `customer_service`, `workflow`, `scheduling`, `custom_agent`) |

Bots are dropped by a hidden field and a minimum fill time, but nothing limits how often a
person can submit.

## Publishing

Pushing changes under `website/` to `main` runs
[`.github/workflows/deploy-website.yml`](../.github/workflows/deploy-website.yml), which builds
the site and publishes it to GitHub Pages. There is nothing to build or commit by hand. You can
also run it from the repo's **Actions** tab → **Deploy website** → **Run workflow**.

This needs the repo's **Settings → Pages → Build and deployment → Source** set to
**GitHub Actions**, with `realestai.in` as the custom domain.

## Working on it locally

Requires Node 18 or later.

```sh
cd website
npm install
npm run dev        # local preview with hot reload
npm run build      # optional: check the production build in dist/
```
