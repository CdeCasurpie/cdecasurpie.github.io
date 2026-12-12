# Repository guide

- Serve the root with `python3 -m http.server 8000` and use the HTTP URL; native ES modules and JSON fetches do not work over `file://`. There is no build step.
- Content changes should preserve the original split desktop layout, staggered project cards, and paired experience columns. `src/main.js` registers the per-section styles; `MainContent` aligns the fixed narrative to the actual section heights. Keep one render path: a second visible HTML snapshot can appear below the footer when cached modules are served.
- Navbar and scroll narrative come from `assets/data/app-config.json`; profile and footer copy come from `assets/data/profile.json`. Historical experience entries are preserved separately and not rendered.
- `assets/data/projects.json` selects the five featured projects with `featured` and `featuredOrder`. Non-featured entries live in the existing project archive. Details load on demand from `assets/data/content/<jsonFile>`, including legacy `fullContent`. Run `node scripts/check-content.mjs` and test the sliding panel after changing project data. MISI reuses the original feline prototype’s ID `5`.
- The desktop smoke effect uses CDN-hosted Three.js. The contact form uses live FormSubmit even on localhost; don't submit it during a routine smoke test.
