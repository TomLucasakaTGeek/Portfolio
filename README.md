# Tanmay Khanna: portfolio (v2)

Live: https://tomlucasakatgeek.github.io/Portfolio/

Plain HTML5, CSS3 and vanilla JavaScript. No framework, no build step, no dependencies. The only external request is Google Fonts, and every font stack has a system fallback.

```text
/
├── index.html      content and structure
├── style.css       design tokens, components, responsive rules, reduced motion
├── script.js       modular vanilla JS (nav, tabs, hero network, SVG diagram engine)
├── assets/
│   ├── images/og-image.png
│   ├── icons/favicon.svg
│   └── graphics/
└── README.md
```

## Run locally

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Deploy (GitHub Pages)

Copy these files over the existing portfolio repository, keeping the same layout, and push. The deployment workflow does not change: the site is static and uses only relative paths, except the canonical and Open Graph URLs, which already point at `https://tomlucasakatgeek.github.io/Portfolio/`.

## Things to keep current (these go stale)

These statements describe a moment in time. Update them when the underlying state changes.

| Where | What to check |
| --- | --- |
| Case study "Jenkins MCP" and Open Source card | PR #271 is described as open, no reviews, "last checked 15 November 2026". Update if it is reviewed, changed or merged. |
| Open Source: Unchained Caravan | PR #463 is described only as "submitted for review". Add the outcome once known. |
| Open Source: Caravan extras | ESLint v7 to v9 and responsive UI have no PR links yet. Add them where the HTML comment says. |
| Hero actions | The Resume button is commented out in `index.html`. Add the PDF to `assets/` and uncomment it once you confirm the current version. |
| Reliability-Lab case study | Test count (137), 18 cases, eight seeded failures and two critical failures come from its README. Refresh if the repo changes. |
| Skills section | The level markers (`data-level` on each skill: `pro`, `impl`, `working`, `exploring`) are a self-assessment. Edit them in `index.html`. |

## Content rules this site follows

- Designation: Associate AI Engineer, InfoBay.AI, full-time.
- Planned work is labelled Concept / Planned (Local Agentic Job Engine). Nothing planned is presented as working software.
- Open-source work is labelled by its real state: open pull request, pull request submitted, or exploration. Nothing is claimed as merged.
- The only quantitative company-work figure is "approximately 50% faster", scoped to one segregation step.
- No client names, internal code or confidential data.

## Accessibility and performance

Semantic landmarks, a skip link, keyboard-operable tabs and diagrams, visible focus states, and `prefers-reduced-motion` support (animations stop, the hero network renders as a static frame). Animations pause when off screen or when the tab is hidden. No images other than the favicon and the social card.