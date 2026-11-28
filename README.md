# Tanmay Khanna: portfolio (v3)

Live: https://tomlucasakatgeek.github.io/Portfolio/

Plain HTML5, CSS3 and vanilla JavaScript. No framework, no build step, no dependencies. The only external request is Google Fonts, and every font stack has a system fallback.

```text
/
├── index.html                   portfolio: hero, experience, independent projects, open source, capabilities, approach, contact
├── case-study-uvi-pii.html      professional case study (InfoBay.AI): Universal Visual Identity & PII Sanitization Pipeline
├── style.css                    design tokens, components, responsive rules, reduced motion
├── script.js                    nav, tabs, SVG pipeline diagrams, scroll reveal, resume detection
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

Commit the files at the repository root and push. Everything uses relative paths, so the existing Pages setup works unchanged. The canonical and Open Graph URLs point at `https://tomlucasakatgeek.github.io/Portfolio/`.

## Before the case study goes public (approval checklist)

The case study describes professional work at InfoBay.AI, written from your project summary. It has not been checked against source code. Before pushing, confirm each item below, with InfoBay.AI or the client where needed.

- [ ] Employer / client approval to publish the project at all, even anonymised.
- [ ] Every metric on `index.html` (the Experience card and the hero panel) and on the case-study page: 5 GPU nodes, 2,500+ videos, ~500 per node, under 1 hour per node, ~700,000+ images, ~148,000 per node, ~500 to 2,400+ images/hour/node, ~4.8x, and the 12+ days to ~2.5–3 days estimate.
- [ ] Implementation details: the technology list, the five challenges, the four bottlenecks and their fixes, and the contribution list.
- [ ] Confirm that "Linux" is the right environment, and that DBNet and CRNN / SVTR belong in the stack ("where applicable").
- [ ] The image workload is described as "on track at the time of the project update". Update that wording if the workload has finished, and replace the estimate with the real completion time.
- [ ] Then delete the `<meta name="robots" content="noindex, nofollow">` line in `case-study-uvi-pii.html`. It keeps the page out of search engines until you approve it. Note that `index.html` already shows the headline metrics, so approve those together.

## Resume

The Resume button and contact link are hidden until the file exists. Add your PDF as `assets/Tanmay_Khanna_Resume.pdf` and they appear on the deployed site automatically. (They stay hidden when you open the page straight from disk, because browsers block the existence check on `file://`.)

## Other statements that go stale

| Where | What to check |
| --- | --- |
| Open Source: Jenkins | PR #271 is described as open with no reviews, "checked 27 November 2026". Update it if that changes. |
| Open Source: Unchained Caravan | PR #463 is described as submitted for review, with a maintainer having commented. Add the outcome once known. The ESLint v7 to v9 and responsive UI items have no PR links yet. |
| Open Source: ERPNext | Described as an ongoing investigation with no PR. |
| Independent projects: AgentShield | Shows "Implementation ready, repository pending" and a placeholder instead of a link. Add the repository link and a real write-up when it is published. |
| Independent projects: AI Knowledge Platform | Described from your design summary; the repository is private. |
| Reliability-Lab card | Test count (137), 18 cases and nine fault modes come from its README. |
| Employment timeline | The Junior AI Engineer start date is shown as "2026". Replace it with the month once you confirm it. |

## Content rules this site follows

- Professional work (InfoBay.AI) is kept in Experience. Independent projects are kept in their own section and never mixed with it.
- Team work is described with "contributed to", "worked on", "implemented", "optimized" and "investigated", never as sole ownership.
- Planned or unpublished work is labelled (AgentShield: repository pending). No placeholder links.
- Measured, completed and estimated figures are always labelled separately. The only company-work figure outside the case study is "approximately 50% faster", scoped to one image-segregation step.
- No client names, internal code, datasets, screenshots or credentials.

## Accessibility and performance

Semantic landmarks, a skip link, keyboard-operable tabs and diagrams, visible focus states, and `prefers-reduced-motion` support (diagrams stop and bars render complete). Diagram animation pauses when off screen or when the tab is hidden. No images other than the favicon and the social card.
