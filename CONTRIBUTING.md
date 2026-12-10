# Contributing

This is a personal portfolio hub, so outside changes are rare. Fixes to typos, accessibility and broken links are welcome.

1. Branch from `main` (`fix/...` or `feature/...`).
2. `npm ci`, then `npm run dev` to work locally and `npm run build` before you push. The build runs the typecheck.
3. Lab content lives only in `public/data/projects.json`. Keep every claim traceable to the linked repo's README: no client names, no production or customer outcomes.
4. Open a pull request to `main`. The Pages workflow builds every PR; a merge to `main` deploys.

Keep the runtime dependency count at zero. Discuss any new dev dependency in the PR description.
