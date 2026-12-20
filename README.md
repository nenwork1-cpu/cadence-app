# Cadence

A calm, science-backed study planner for high school and college students.
It runs entirely in the browser. There's no server, no account, and no cost, and all data stays on the student's device.

See [RESEARCH.md](RESEARCH.md) for the research behind every scheduling rule.

## Phase 1 features

- **First-open survey** (required, about a minute): look, school level, school hours, best time of day, bedtime, break style, and free-time activities
- **Today**: builds a schedule from a study window and one of three study methods (Focus Sprints, Deep Blocks, Balanced), with breaks, free time and a wind-down before bed. No more than about 90 minutes on one assignment before switching.
- **Add**: a full page for entering assignments and tests. Title, due date, class and length are required. A smaller, optional section adds extracurricular time (name, length, date), which the planner fits between schoolwork stretches.
- **Work**: everything entered, grouped by due date, with Not started / In progress / Completed
- **Me**: weekly routine grid, one-time events, classes, free-time activities, default method, survey answers, palette, backup and restore
- Honest overload warnings, an ask-first check-in for missed blocks, six looks (Studio, Lilac, plus the Loud Art and Cartoon art styles in light and dark), and offline support

## Run it locally

No build step is needed. From this folder:

```
python -m http.server 8123
```

Then open http://localhost:8123.

## Put it online for free (GitHub Pages)

1. Create a public GitHub repository and upload these files.
2. In the repository, go to **Settings → Pages**, set **Source** to "Deploy from a branch", and choose `main` and `/ (root)`.
3. The app will appear at `https://<username>.github.io/<repo>/`.
4. On iPhone, open that link in Safari, tap **Share**, then **Add to Home Screen**.

When you change app files later, bump `VERSION` in `sw.js` so phones pick up the update.

## Project layout

```
index.html            app shell and tab bar
manifest.webmanifest  home-screen install info
sw.js                 offline support
css/app.css           all styles
js/app.js             entry point and tabs
js/store.js           data model, saved on the device
js/scheduler.js       the schedule builder
js/science.js         study methods and research content
js/palettes.js        the six looks and class colors
js/icons.js           drawings that replace emoji in the art looks
js/util.js            dates, times and UI helpers
js/views/             survey, today, add, taskform, work, me, routine
icons/                app icons
```
