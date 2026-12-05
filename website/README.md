# Realest AI website

Source for [realestai.in](https://realestai.in): a Vite + React + Tailwind single page, plus
static legal pages.

| Path | What it is |
|---|---|
| `src/` | The React homepage |
| `public/` | Copied as-is into the build: `CNAME`, `app-icon.png`, `brokers/` (the page for property brokers), `privacy/`, `data-deletion/`, `legal.css` |
| `public/enquire/` | The enquiry form at [realestai.in/enquire/](https://realestai.in/enquire/), for Instagram and other links (see below) |
| `supabase/enquiries.sql` | The table the enquiry form saves to |
| `dist/` | Local build output (not committed) |

## Enquiry form

`/enquire/` is a standalone page (like `/brokers/`) that saves each enquiry straight to an
`enquiries` table in Supabase. There's no server of its own.

**Switching it on (once):**

1. In the Supabase SQL Editor, run `supabase/enquiries.sql`. It creates the table and lets the
   form's public key add rows but never read them.
2. In Supabase **Settings → API Keys**, copy the project URL and the **publishable** key (or the
   legacy `anon` key). Never use the secret / `service_role` key: it would be public.
3. Put both in `SUPABASE_URL` and `SUPABASE_KEY` at the top of `public/enquire/enquire.js` and
   push to `main`. Until then, the form shows an error with the contact email.

**Reading enquiries:** Supabase **Table Editor → enquiries**, newest first. Use `status`
(`new` / `contacted` / `won` / `lost`) and `notes` to track them. `source` says where the
person came from: the link's `utm_source`, otherwise `instagram` or `facebook` when the page
was opened inside those apps.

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
