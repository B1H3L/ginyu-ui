<div align="center">

# Ginyu UI

**A CSS and JavaScript design system for management applications**

[![Version](https://img.shields.io/github/v/tag/B1H3L/ginyu-ui?sort=semver&label=version&color=2b84de)](https://github.com/B1H3L/ginyu-ui/tags)
[![License: MIT](https://img.shields.io/badge/license-MIT-2b84de)](LICENSE)
[![Documentation](https://img.shields.io/badge/docs-live%20examples-113893)](https://ginyu-ui.pages.dev/)
[![Claude Code skill](https://img.shields.io/badge/Claude%20Code-skill-d97757)](#claude-code-skill)

[Documentation](https://ginyu-ui.pages.dev/) · [Quick start](#quick-start) · [Components](#components) · [Claude Code skill](#claude-code-skill) · [Contributing](CONTRIBUTING.md)

[![Ginyu UI components: buttons, status badges, searchable select, date picker and toast](docs/img/preview.png)](https://ginyu-ui.pages.dev/)

</div>

## What is Ginyu UI?

Management applications, such as academic, billing and back-office systems, repeat the same screens: a page header, a data grid with a search box, a form in a modal and a confirmation dialog. Ginyu UI gives those screens one look and one set of class names.

It is plain CSS plus a jQuery script, so you can add it to an existing project with one stylesheet and two scripts, without a framework or a build step. Buttons follow the Bootstrap 6 API (style + theme + size). The other components are Ginyu's own, with Spanish class names and the `gyu-` prefix.

## Features

- **One button API.** Five styles, eight themes and combinable sizes.
- **Ready-made controls.** Searchable select, autocomplete, date and time pickers, dialogs and toasts.
- **Application layout.** Page header with breadcrumb, cards, side panel, tabs, data grid and empty states.
- **Themeable.** Colors and sizes are `--gyu-*` CSS variables.
- **No build required.** Load it from jsDelivr, pinned to a version.
- **Claude Code skill.** Claude builds and migrates views with the Ginyu rules.

## Quick start

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/B1H3L/ginyu-ui@v1.4.0/dist/ginyu.min.css">
<script src="https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js"></script>
<script src="https://cdn.jsdelivr.net/gh/B1H3L/ginyu-ui@v1.4.0/dist/ginyu.min.js"></script>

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
| `GinyuTabs`, modals and data grids | jqWidgets |
| Calendar styles (`gyu-calendario`) | FullCalendar 1.6 |

## Components

| Group | Includes |
|---|---|
| Actions | Buttons, action menus, dropdowns |
| Forms | Inputs, searchable select, autocomplete, date and time pickers, switches, checkbox cards, file dropzone |
| Data | Data grid styles, search box, record counter, status badges, empty states, file type icons, calendar |
| Layout | Page header and breadcrumb, cards, tabs, modals, side panel |
| Feedback | Confirmation and information dialogs, toasts, access denied screen |

See the [live examples](https://ginyu-ui.pages.dev/) or the [full class and function reference](skills/ginyu/componentes.md) (Spanish).

## Theming

Override the `--gyu-*` variables instead of editing the CSS. A new color is a theme class that works on buttons and badges:

```css
.gyu-theme-teal {
    --gyu-c: #0f766e;
    --gyu-c-hover: #115e59;
    --gyu-c-soft: #ccfbf1;
    --gyu-c-ink: #0f766e;
    --gyu-c-contrast: #ffffff;
}
```

## Claude Code skill

The skill teaches Claude the Ginyu rules and components, so it can build or migrate views, and help design them. It is written in Spanish. Design mode works with any tool; editing Figma files directly requires the Figma connection in Claude Code.

### Install

```bash
npx skills add B1H3L/ginyu-ui
```

It installs instructions only, not the CSS or JavaScript:

| File | Content |
|---|---|
| `SKILL.md` | Entry point: version check, mode selection and which file to read for each task |
| `actualizacion.md` | New-version notice and update question (read only when a newer version exists) |
| `desarrollo.md` | Development mode: the numbered rules |
| `instalacion.md` | Published CSS and JS files and how to add Ginyu to a project |
| `vistas.md` | Creating or migrating a view: structure, steps and verification before delivery |
| `copias.md` | Project copies of Ginyu: checking, updating and proposing changes |
| `aportes.md` | Contributing new icons, components and changes back to Ginyu |
| `diseno.md` | UX/UI design mode, for any design tool |
| `componentes.md` | Class and function index |
| `componentes/` | Per-component detail, read on demand: `calendario`, `seleccion`, `fecha`, `tablas`, `dialogos`, `nuevos` |
| `ux.md` | Usability heuristics and UX laws as review checks |
| `movimiento.md`, `robustez.md`, `CREDITOS.md` | Motion rules and view robustness rules (content shifts, worst-case data, mobile), adapted from [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT) |
| `iconos.md`, `iconos.json` | SVG icon index and code |
| `icono.js` | Searches the icon catalog and prints only the SVG that is needed |
| `iconos-nuevos.js` | Finds icons in a view that are not in the catalog and proposes them |
| `revisar-vista.js` | Checks a view against the rules that code can verify and, in a migration, lists what was lost from the original |
| `verificador.md` | Instructions for the subagent that verifies a view before delivery |
| `equipo.md`, `equipo/` | Team mode (`/ginyu equipo migrar\|crear\|mejorar <path>`): the session acts as manager of a reader (Haiku), a planner (Opus), a developer (Sonnet), a rule reviewer and a QA (Haiku) |
| `/ginyu equipo ... --tablero` | Opens `ginyu-tablero`, a native desktop window (Rust, source in `tablero/`) with a pixel-art office that shows live what each agent is doing. The skill downloads it once from the release of its version |
| `cambios-ginyu.js` | Finds a project's copies of Ginyu, whatever their file names, compares them with the published version and proposes their changes and new components |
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

## Contributing

Icon and style changes are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to build the project, how proposals work and how to release a version.

## License

[MIT](LICENSE) © [Billy Helson Peñaran Vasquez](https://github.com/B1H3L)
