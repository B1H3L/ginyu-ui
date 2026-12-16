# Contributing

How to build Ginyu UI, propose changes and release a version.

## Development

```bash
npm install
npm run build
```

| Path | Content |
|---|---|
| `src/css/_*.css` | One partial per component |
| `src/css/index.txt` | Order in which partials are joined |
| `src/js/ginyu.js` | JavaScript helpers |
| `scripts/build.js` | Builds `dist/` and writes the skill `VERSION` |
| `scripts/iconos.js` | Imports the `ui-components` icon bank into `iconos.json` and `iconos.md` |
| `scripts/recibir-iconos.js`, `.github/workflows/iconos.yml` | Turn an icon proposal into a pull request |
| `scripts/docs.js` | Serves the documentation site locally and builds it for Cloudflare Pages |
| `dist/` | Published files, committed to the repository |
| `docs/` | Documentation site (Cloudflare Pages) |

Maintenance rules:

1. Never edit `dist/`. Edit `src/` and run the build.
2. Add a new component as `src/css/_name.css` and list it in `src/css/index.txt` before `_utilities.css`.
3. Colors and sizes come from the `--gyu-*` variables in `_tokens.css`. A new color is a block in `_theme.css`.
4. Every `gyu-*` class used in `componentes.md`, `componentes/` and `docs/` must exist in `dist/ginyu.css`.
5. `skills/ginyu/iconos.json` is the icon catalog. To import icons from `ui-components`, run `npm run iconos -- <path>/ui-components/index.phtml`, then commit `iconos.json` and `iconos.md`. It adds and updates icons, and never removes them: delete an icon by editing `iconos.json`. The script also copies both files to a local skill if it finds `.claude/skills/ginyu` next to the project.

## Documentation site

```bash
npm run docs
```

This serves the site at `http://localhost:8791` with your local changes. Reload the page to see each change. For another port, run `npm run docs -- 8792`.

The site takes its styles and JavaScript from `src/`, its icons from `skills/ginyu/iconos.json` and its version from `package.json`. Do not copy those files into `docs/`. Cloudflare Pages publishes every push to `main` at https://ginyu-ui.pages.dev, so the site can show changes that are not in a release yet.

Examples, texts and class tables are written by hand in `docs/index.html`. When a class has no documentation, `npm run docs` and the Cloudflare build log list it.

The Cloudflare Pages project `ginyu-ui` uses the build command `node scripts/docs.js --armar` and the output directory `_sitio`.

## Icon proposals

When a view has an icon that is not in the catalog, the skill asks whether to propose it. Nothing changes until a maintainer merges the proposal. Users receive the icon with the next release.

- With GitHub CLI (`gh`) signed in, the skill opens a pull request, from a fork if the person cannot write to the repository. Review the drawing in "Files changed" and merge it.
- Without `gh`, the proposal arrives as an issue titled `[icono] …`, and a GitHub Action checks the SVG and opens the pull request.

The Action needs one repository setting: Settings → Actions → General → Workflow permissions → "Allow GitHub Actions to create and approve pull requests".

## Change proposals

When a project's copy of `ginyu.css` or `ginyu.js` was edited by hand, the skill finds the version it came from, shows the differences and asks which ones to propose. The user removes anything specific to their project first.

- The proposal only touches `src/css/_*.css` and `src/js/ginyu.js`, never `dist/`. Run `npm run build` when releasing.
- With `gh` signed in, the skill opens a pull request titled `[mejora] …`, from a fork if needed. Without it, it gives a link to open an issue.
- A change that already exists in Ginyu, or whose code moved, is reported and not proposed.

## Releasing a version

1. Update the version in `package.json` and `.claude-plugin/plugin.json`.
2. Update the version in the URLs of `README.md`. The documentation site reads it from `package.json`.
3. In `skills/ginyu/NOVEDADES.md`, rename `## Próxima versión` to `## X.Y.Z`, or add that section. The skill shows these bullets to its users.
4. Run `npm run build`. It fails if the version has no section in `NOVEDADES.md`.
5. Commit, including `dist/`.
6. Create and push the tag together with the branch: `git tag vX.Y.Z && git push origin main vX.Y.Z`. The skill downloads files by tag, so a version without a tag breaks it.

jsDelivr serves and caches each tag, so never change a published version: release a new one.

## Testing the plugin locally

To test a local copy before publishing:

```
claude plugin validate C:\ginyu-ui
claude plugin marketplace add C:\ginyu-ui
claude plugin install ginyu-ui@ginyu
```
