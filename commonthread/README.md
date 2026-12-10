# CommonThread (`commonthread.dhyey.cc` / `ct.dhyey.cc`)

Standalone landing UI for the CommonThread ecosystem, kept completely separate from the main portfolio in `commonthread/`.

## Deploying to Subdomains (`commonthread.dhyey.cc` & `ct.dhyey.cc`)

Because this folder is pure static HTML/CSS/JS, you can deploy it independently on **Vercel**, **Netlify**, or **Cloudflare Pages**:

1. Create a new project pointing to this repository.
2. Set **Root Directory** to `commonthread` (leave Build Command empty, Output Directory `.`).
3. Add custom domains in your hosting dashboard:
   - `commonthread.dhyey.cc`
   - `ct.dhyey.cc`
4. Point the corresponding `CNAME` records in your DNS provider (e.g., Cloudflare) to the deployment target.
