# ginyu-ui

A CSS and JavaScript design system for management applications. It follows the Bootstrap 6 button API (style + theme + size) and adds its own components, with Spanish class names and the `gyu-` prefix.

**[Documentation and live examples](https://b1h3l.github.io/ginyu-ui/)**

[![Ginyu UI documentation preview](docs/img/preview.png)](https://b1h3l.github.io/ginyu-ui/)

## Quick start

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/B1H3L/ginyu-ui@v1.3.8/dist/ginyu.min.css">
<script src="https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js"></script>
<script src="https://cdn.jsdelivr.net/gh/B1H3L/ginyu-ui@v1.3.8/dist/ginyu.min.js"></script>

<button class="gyu-btn-solid">Add</button>
<button class="gyu-btn-outline gyu-theme-danger">Delete</button>
```

If you only need buttons, forms, headers and layout, load the CSS alone.

## Dependencies

| Part | Requires |
|---|---|
| CSS | Nothing to add. It imports DM Sans (Google Fonts) and iziToast styles (jsDelivr). |
| JavaScript | jQuery |
| `Swalert` dialogs | SweetAlert2 |
| `GinyuToast` notifications | iziToast |
| `GinyuTabs` and data grids | jqWidgets |

## Components

| Group | Reference |
|---|---|
| Buttons, badges, forms, switches, dropdown select, autocomplete, date picker, dialogs, toasts | [Live examples](https://b1h3l.github.io/ginyu-ui/) |
| Every class and JavaScript function | [componentes.md](skills/ginyu/componentes.md) (Spanish) |

## Claude Code skill

The skill teaches Claude the Ginyu rules and components, so it can build or migrate views, and help design them. It is written in Spanish. Design mode works with any tool; editing Figma files directly requires the Figma connection in Claude Code.

### Install

```bash
npx skills add B1H3L/ginyu-ui
```

It installs instructions only, not the CSS or JavaScript:

| File | Content |
|---|---|
| `SKILL.md` | Version check and mode selection |
| `desarrollo.md` | Development mode: rules, view structure and migration steps |
| `diseno.md` | UX/UI design mode, for any design tool |
| `componentes.md` | Class and function reference |
| `ux.md` | Usability heuristics and UX laws as review checks |
| `criterio.md`, `CREDITOS.md` | Design and motion rules, adapted from [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT) |
| `iconos.md`, `iconos.json` | SVG icon index and code |
| `iconos-nuevos.js` | Finds icons in a view that are not in the catalog and proposes them |
| `cambios-ginyu.js` | Compares a project's copy of Ginyu with the published version and proposes its changes |
| `VERSION` | Installed version |
| `NOVEDADES.md` | What changed in each version |
| `actualizar.ps1`, `actualizar.sh` | Update scripts |

When a project needs the CSS and JavaScript, Claude links them from jsDelivr or downloads the installed version.

### Use

Ask Claude for a Ginyu view or component, for example: "Migrate this view to Ginyu".

### Update

Claude compares `VERSION` with the published one, shows what is new from `NOVEDADES.md` and asks before updating. To update manually:

```bash
powershell -File ~/.claude/skills/ginyu/actualizar.ps1   # Windows
bash ~/.claude/skills/ginyu/actualizar.sh                # macOS and Linux
```

### Install as a plugin

```
/plugin marketplace add B1H3L/ginyu-ui
/plugin install ginyu-ui@ginyu
```

A plugin downloads the whole repository. Invoke it with `/ginyu-ui:ginyu`, and update it with `/plugin marketplace update ginyu` and `/plugin update ginyu-ui@ginyu`.

To test a local copy before publishing:

```
claude plugin validate C:\ginyu-ui
claude plugin marketplace add C:\ginyu-ui
claude plugin install ginyu-ui@ginyu
```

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
| `dist/` | Published files, committed to the repository |
| `docs/` | Documentation site (GitHub Pages) |

Maintenance rules:

1. Never edit `dist/`. Edit `src/` and run the build.
2. Add a new component as `src/css/_name.css` and list it in `src/css/index.txt` before `_utilities.css`.
3. Colors and sizes come from the `--gyu-*` variables in `_tokens.css`. A new color is a block in `_theme.css`.
4. Every `gyu-*` class used in `componentes.md` and `docs/` must exist in `dist/ginyu.css`.
5. `skills/ginyu/iconos.json` is the icon catalog. To import icons from `ui-components`, run `npm run iconos -- <path>/ui-components/index.phtml`, then commit `iconos.json` and `iconos.md`. It adds and updates icons, and never removes them: delete an icon by editing `iconos.json`. The script also copies both files to a local skill if it finds `.claude/skills/ginyu` next to the project.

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
2. Update the version in the URLs of `README.md` and `docs/index.html`.
3. In `skills/ginyu/NOVEDADES.md`, rename `## Próxima versión` to `## X.Y.Z`, or add that section. The skill shows these bullets to its users.
4. Run `npm run build`. It fails if the version has no section in `NOVEDADES.md`.
5. Commit, including `dist/`.
6. Create and push the tag together with the branch: `git tag vX.Y.Z && git push origin main vX.Y.Z`. The skill downloads files by tag, so a version without a tag breaks it.

jsDelivr serves and caches each tag, so never change a published version: release a new one.

## License

[MIT](LICENSE)
