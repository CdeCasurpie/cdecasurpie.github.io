# César Perales — Research Engineering Portfolio

A static portfolio of work in computational geometry, algorithm optimization, scientific computing, and machine learning for geometry.

## Run and verify locally

From the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` (choose a different port if 8000 is busy). Use HTTP, not `file://`: the native JS modules fetch JSON. No npm install, bundling, or environment variables are needed. The desktop smoke effect loads Three.js from a CDN; the site content does not depend on it.

Optional checks (Node.js 22+):

```sh
node scripts/check-content.mjs
```

## Content and architecture

- `src/main.js` mounts the original layout and per-section styles. `MainContent` controls the desktop scroll narrative; `ProjectsContent` loads card summaries and fetches detail JSON on demand. The archive opens inside the existing Projects section.
- `assets/data/profile.json` holds identity, education, research interests, skills, experience, contact, and footer copy. `app-config.json` holds the navigation and scroll narrative. `experience-history.json` preserves historical entries without rendering them as verified current facts.
- `assets/data/projects.json` holds card summaries. Set `featured: true` with a unique `featuredOrder` to feature a project. Keep the ID stable. Put the primary external URL and its label in `primaryUrl` / `primaryLabel`, and optionally add `secondaryUrl` / `secondaryLabel`.
- Each `jsonFile` points into `assets/data/content/`. Detail files can define `authors`, `skills`, `resources`, and `content` blocks (`header`, `text`, `list`, `image`, `code`). Older `fullContent`, `demoUrl`, and `repoUrl` entries remain supported. Keep results scoped to their experiment and credit collaborators separately from individual contributions.
- To update the CV, place the approved public PDF under `assets/docs/`, set `personal.cvUrl`, and test the download over HTTP. Review the PDF itself for personal information before publishing.
- The existing contact form sends via FormSubmit. Don't send a real message during a smoke test.

## Deploy

In GitHub Pages settings, use **Deploy from a branch** with the repository's chosen publishing branch and `/ (root)`. Deploy by committing the HTML, JSON, modules, and assets to that branch after review. No server-side routes or build workflow are required.

See [verification notes](VERIFICATION.md) for project source provenance, discrepancies, and items left unpublished.
