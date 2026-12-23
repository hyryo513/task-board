# Task board

A small single page app, delivered by a personal software factory. Tasks sit in
three columns (To do, In progress, Done) and can be added, renamed, moved and
deleted.

## Commands

Use Node 22 (22.22.2 or later).

| Command | Does |
| :- | :- |
| `npm ci` | Install dependencies |
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build into `dist/` |
| `npm run preview` | Serve the build |
| `npm run typecheck` | Check types |
| `npm run lint` | Lint |
| `npm test` | Run the tests once |

## Stored data

Tasks are saved in the browser's `localStorage` under `task-board:v1`, as a JSON
list of `{ id, title, status }`. If the data can't be read, the board starts
empty and the next change replaces it. If it can't be written, changes last only
until the page is closed.

## Deploy

`.github/workflows/app.yml` checks every pull request. On `main` it also deploys
to GitHub Pages, once Pages is enabled: in the repository on GitHub, set
**Settings > Pages > Source** to **GitHub Actions**. Then run the workflow from
the Actions tab, or push to `main`. Until then the deploy job is skipped.
