# GMC Standard Operating Procedures — website

A static, searchable reference site generated from
`GMC_-_Standard_Operating_Procedures.docx`. No build step, no dependencies —
just HTML/CSS/JS.

## Files

- `index.html` — the page (all 16 sections of the SOP)
- `styles.css` — design system
- `app.js` — search, scroll-linked navigation, mobile menu
- `netlify.toml` — Netlify config (publishes this folder as-is)

## Deploy to Netlify

**Option A — drag and drop (fastest, no account setup beyond signing in):**
1. Go to https://app.netlify.com/drop
2. Drag this whole folder onto the page
3. Netlify gives you a live URL immediately (you can rename the site and add a custom domain from the site settings)

**Option B — Netlify CLI:**
```bash
npm install -g netlify-cli
cd this-folder
netlify deploy --prod
```

**Option C — Git-based (auto-deploys on every push):**
1. Push this folder to a GitHub/GitLab/Bitbucket repo
2. In Netlify: "Add new site" → "Import an existing project" → pick the repo
3. Build command: leave blank · Publish directory: `.`

## Updating the content later

The page content lives directly in `index.html` (each section is a
`<section class="doc-section">`). To update it, edit the relevant section's
HTML directly, or re-run the conversion from an updated `.docx` if you're
regenerating from source.
