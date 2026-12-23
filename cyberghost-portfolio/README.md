# Cyberghost Zuhair® × SkyGhost Zuhair — Portfolio Website

A complete, responsive, cinematic editorial portfolio built for **Mohamed Zuhair (`@cyberghost.zuhair`)** and his separate commercial drone & event videography brand **SkyGhost Zuhair (`@skyghost.zuhair`)**, based in Gampola, Sri Lanka.

---

## Project Structure

- `index.html` — Semantic HTML5 architecture with dual-brand storytelling, SEO/Open Graph tags, and lightbox modal
- `styles.css` — Custom dark editorial visual system (`#090B0D` / `#101316` / `#111815` / `#F1F1EC` / `#D9FF52`), responsive typography, grain texture, and reduced-motion rules
- `script.js` — Preloader, GSAP 3 + ScrollTrigger animations (with offline fallback), pinned horizontal gallery, interactive interests explorer, SkyGhost service previewer, lightbox modal, enquiry builder, custom cursor & magnetic hovers
- `assets/` — Organized owner media imported from authorized public Instagram profiles:
  - `assets/profile/` — `@cyberghost.zuhair` avatar & `@skyghost.zuhair` SGZ logo emblem
  - `assets/cyberghost/` — Personal portraits & Gampola wildlife photography
  - `assets/skyghost/` — Ambuluwawa aerial, gimbal lens, DJI Mini 5 Pro, DJI RC controller & pilot reels
  - `assets/thumbnails/` — Jamalapura aerial recreation, color grading study & archived brand flyers
  - `assets/videos/` — Folder ready for owner-uploaded MP4 hero & showcase reels
- `INSTAGRAM_RESEARCH.md` — Factual research summary from both public Instagram accounts
- `ASSET_MANIFEST.md` — Exact table of imported images, source URLs, failed downloads, and high-res upload checklist
- `ANTIGRAVITY_PERSONALIZED_MASTER_PROMPT.md` — Personalized website blueprint built from real Instagram findings

---

## Run Locally

Start a local server from this folder:

```bash
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

*(Opening `index.html` directly also works, though a local HTTP server ensures smooth GSAP/font loading and clipboard API functionality.)*

---

## Publishing Instructions

This is a static HTML/CSS/JS site with zero build step required. You can publish it directly to:

- **GitHub Pages** — Push this folder to a GitHub repository, enable Pages on `main` / `/ (root)`.
- **Netlify** — Drag and drop the folder into Netlify Drop, or connect your Git repository (no build command; publish directory: `.`).
- **Cloudflare Pages** — Connect the repository or upload the folder directly (output directory: `.`).
- **Vercel** — Import the repository as a static site (Framework Preset: Other).

Before publishing:
1. Upload clean full-resolution images/MP4s listed in [`ASSET_MANIFEST.md`](ASSET_MANIFEST.md) (especially wedding, event, and property stills plus unwatermarked hero footage).
2. Replace the email placeholder inside the Contact section of `index.html` once you have a business email ready.
3. Confirm applicable Sri Lankan drone flight rules, location restrictions, weather conditions, and permissions for each booking.
