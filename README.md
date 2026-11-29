# Tanmay Khanna: portfolio

Live: https://tomlucasakatgeek.github.io/Portfolio/

Plain HTML5, CSS3 and vanilla JavaScript. No framework, no build step, no dependencies. The only external request is Google Fonts, and every font stack has a system fallback.

```text
/
├── index.html      personal projects, open source, experience (outline), capabilities, approach, contact
├── style.css       design tokens, components, responsive rules, reduced motion
├── script.js       nav, tabs, the AgentShield SVG diagram, resume detection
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

Commit the files at the repository root and push. Everything uses relative paths, so the existing Pages setup works unchanged. Canonical and Open Graph URLs point at `https://tomlucasakatgeek.github.io/Portfolio/`.

If an earlier version of this site is already deployed, remove the files that no longer exist here, so the old pages stop being served:

```bash
git rm case-study-uvi-pii.html   # only if that file exists in your repo
```

Removing a file from the working tree does not touch Git history.

## How the site is organised

The three kinds of work are kept apart and labelled:

- **Personal projects**: built and published outside employment (AgentShield, Reliability-Lab, JerrIt, Zwip-AI, the Knowledge Platform design, and a few older repositories).
- **Open source**: contributions to other people's codebases, each with its exact status (open PR, submitted PR, or investigation).
- **Professional experience**: title, company and dates, plus a one-line outline of the areas of work.

## Confidentiality

The site does not describe any employer project, workflow, method, architecture, metric or dataset. Experience is deliberately an outline. Keep it that way: before adding anything about InfoBay.AI work, get explicit permission.

## Resume

The Resume button and contact link stay hidden until the file exists. Add your PDF as `assets/Tanmay_Khanna_Resume.pdf` and they appear on the deployed site automatically. (They stay hidden when you open the page straight from disk, because browsers block the existence check on `file://`.)

## Statements that go stale

| Where | What to check |
| --- | --- |
| Open Source: Jenkins | PR #271 is described as open with no reviews, "checked 27 November 2026". Update it if that changes. |
| Open Source: Unchained Caravan | PR #463 is described as submitted for review, with a maintainer having commented. Add the outcome once known. The ESLint v7 to v9 and responsive UI items have no PR links yet. |
| Open Source: ERPNext | Described as an ongoing investigation with no PR. |
| AgentShield | Written from its README at version 0.1.0 (Milestone 1). Update when real-model experiments or metrics exist. |
| Reliability-Lab card | Test count (137), 18 cases and nine fault modes come from its README. |
| JerrIt and Zwip-AI | "Not built yet" lists come from their READMEs. Update as features land. |
| AI Knowledge Platform | Described from a design summary; the repository is private. |
| Experience dates | Shown as "2026 – Present". Replace with the exact start month once confirmed. |

## Content rules

- Personal projects, open source and professional experience are never mixed.
- Planned or unbuilt features are labelled as such. No metric appears unless it is measured and its scope is stated. AgentShield reports none yet, and says so.
- Status is stated exactly: open, submitted, investigating. Nothing is claimed as merged.

## Accessibility and performance

Semantic landmarks, a skip link, keyboard-operable tabs and diagrams, visible focus states, and `prefers-reduced-motion` support. Diagram animation pauses when off screen or when the tab is hidden. No images other than the favicon and the social card.