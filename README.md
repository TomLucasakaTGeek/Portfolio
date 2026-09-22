# Tanmay Khanna: portfolio

A static portfolio site in plain HTML, CSS, and vanilla JavaScript. No frameworks, no build step, no runtime dependencies.

The only external request is Google Fonts (Bricolage Grotesque, IBM Plex Sans, IBM Plex Mono). If it's offline or blocked, the site falls back to system fonts and still works.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

To deploy, upload the folder as-is to GitHub Pages, Netlify, Cloudflare Pages, or any static host.

## Structure

```text
/
├── index.html      semantic markup, all content
├── style.css       tokens, layout, components, responsive, reduced motion
├── script.js       small init modules (nav, tabs, flows, canvases, ...)
├── assets/
│   ├── icons/favicon.svg
│   ├── images/
│   └── graphics/
└── README.md
```

## Things to set before publishing

1. **Resume.** The Resume button is hidden until you point it at a file. Put the PDF in `assets/` and set it at the top of `script.js`:
   ```js
   const PROFILE = { resume: 'assets/resume.pdf' };
   ```
2. **Canonical URL.** `index.html` uses `https://tomlucasakatgeek.github.io/Tanmay-Khanna-Portfolio-Website/` in the canonical link, Open Graph URL, and JSON-LD. Change all three if you host elsewhere.
3. **Open Graph image.** None is included (no invented assets). Add one and an `og:image` meta tag if you want link previews with a picture.

## Content notes (please confirm)

The site follows the rule of not claiming anything unverified. These are the judgement calls:

- **AI Knowledge Platform** is labelled `Architecture`, because its implementation status wasn't specified. Change the chip in `index.html` (`#knowledge-platform`) to `In progress` or `Public` as appropriate.
- **Local Agentic Job Engine** is labelled `In progress`. All benchmark metrics show "Implementation in progress" with no numbers.
- **SAGA**: Phase 1 (real vs AI) is marked implemented, source attribution is marked open, and no accuracy number appears.
- **Caravan**: issue #386 and PR #463 are linked because they're listed on your GitHub profile. The page doesn't say whether the PR is merged. The ESLint v7 to v9 migration and the responsive UI work aren't linked to specific PRs.
- **Frappe / ERPNext**: labelled `Exploration / Active work`. Issues #57313 and #57315 are mentioned in text only (not linked), and no merged contribution is claimed.
- **JerrIt** structure shown in the scaffold preview is taken from the project's README (`npx create-jerry`).
- **Argo GitOps** is described from its README: Express app, Docker, Kubernetes, Argo CD, Argo Rollouts canary.
- The illustrative traces (RAG, agent walkthrough, evaluation notebook) are labelled as illustrative. Nothing runs a model.

## Design notes

- Palette: drafting-film grey, graphite ink, cobalt (primary), amber (secondary, used for "in progress / open problem"), green only for "implemented". Dark panels appear only for terminal and trace content.
- The hero map and the data pipeline are canvas animations that pause when off-screen or when the tab is hidden.
- `prefers-reduced-motion: reduce` turns off the canvas animation (a static frame is drawn), typing, auto-playing walkthroughs, and CSS transitions. Everything remains usable by click.
- Below 900px the flow diagrams turn vertical, the pipeline canvas switches to a vertical layout, and the nav becomes a menu.
