# Agent Engineering Course

A free, pure static learning website teaching hobbyist builders and IT teammates Lauren Tan's (`@poteto`) style of prompting, verification, and agent engineering in plain language.

> **Unofficial learning guide:** This site is not affiliated with or endorsed by Lauren Tan (`@poteto`). Verbatim quotes link directly to public primary X posts and public `pstack` GitHub files; paraphrases and original teaching templates are labeled clearly.

## Features

- Pure static HTML, CSS, and JavaScript — no build step, no frameworks, no npm, no external CDNs, no web fonts, no analytics, and no login.
- Works cleanly under a GitHub Pages subpath (`https://jakemark-dotcom.github.io/agent-engineering-course/`) using relative links only.
- Light and dark mode following `prefers-color-scheme`, plus a persistent theme toggle saved in `localStorage`.
- One-tap **Copy** buttons on every prompt and starter template (with `execCommand` fallback and `aria-live` announcements).
- Interactive lesson checklists, Home progress bar, "Continue where you left off" button, searchable glossary, and a 16-question self-assessment — all saved privately in `localStorage`.

## Pages

- `index.html` — Home page, progress indicator, and 4-level course map
- `templates.html` — Copy-paste library of all prompt and starter skill templates
- `glossary.html` — Plain-language, searchable glossary with direct anchors
- `assessment.html` — Interactive self-assessment across all four levels
- `sources.html` — Grouped list of every external URL linked on the site plus "What we could not verify"

### Lessons (15 total)

- **Beginner:** `lessons/beginner-01.html` (B1) through `lessons/beginner-04.html` (B4)
- **Intermediate:** `lessons/intermediate-01.html` (I1) through `lessons/intermediate-06.html` (I6)
- **Advanced:** `lessons/advanced-01.html` (A1) through `lessons/advanced-03.html` (A3)
- **Expert:** `lessons/expert-01.html` (E1) and `lessons/expert-02.html` (E2)

## Shared Files

- `styles.css` — Shared responsive stylesheet (system font stack, accessible focus and contrast, `prefers-reduced-motion`)
- `app.js` — Shared dependency-free JS (theme toggle, copy buttons, checklists, progress tracking, glossary filter, self-assessment)
- `.nojekyll` — Empty file disabling Jekyll processing on GitHub Pages

## Hosting on GitHub Pages

This site is served directly by GitHub Pages from the **`main` branch, root directory (`/`)**, with `.nojekyll` in the site root.

To preview locally without a build step:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.
