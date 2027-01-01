# Drishti Parasharya Interiors — website

Static website, ready to host. No build step, no server code.

## What's inside
- `index.html` — homepage (laptop / desktop)
- `index-m.html` — homepage (phone)
- `project-1.html` … `project-7.html` — project pages (+ `-m` phone versions)
- `transformation.html` — before & after page (+ `transformation-m.html`)
- `support.js` — the page runtime (must stay next to the HTML files)
- `walkthrough.js` — draws the scroll walkthrough from `assets/walkthrough/`
- `assets/` — all photos, walkthrough frames and the favicon
  (the `.mp4` is only the source of those frames; the site does not load it)

Each page sends phones (screens 640px wide or less) to its `-m` version and
larger screens to the desktop version automatically, so share only the main
address (the homepage).

## Put it live on GitHub Pages
1. Create a new GitHub repository (for example `drishti-website`).
2. Upload everything in this folder to the repository root (keep `.nojekyll`).
   From a terminal:
   ```
   git init
   git add .
   git commit -m "Drishti Parasharya Interiors website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/drishti-website.git
   git push -u origin main
   ```
3. In the repository: Settings → Pages → Source: "Deploy from a branch",
   Branch: `main`, folder `/ (root)` → Save.
4. After a minute the site is live at
   `https://<your-username>.github.io/drishti-website/`.

Custom domain: Settings → Pages → Custom domain, then add the DNS records
GitHub shows at your domain provider.

## Other hosts
Netlify / Vercel / Cloudflare Pages: drag this folder in (or connect the repo);
there is no build command and the publish directory is the folder root.

## Local preview
`python3 -m http.server 8000` in this folder, then open http://localhost:8000
(opening the files directly with file:// will not play the walkthrough).

## Enquiry form
Enquiries are emailed to Parasharyadrishti@gmail.com through FormSubmit (free).
The first time the form is sent from a new web address, FormSubmit emails an
"Activate Form" link to that inbox. Click it once; enquiries arrive after that.

## Still to check
- Footer line "Photos shown are placeholders." — remove if no longer true.
