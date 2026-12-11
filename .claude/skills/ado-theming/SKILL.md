---
name: ado-theming
description: How to restyle Azure DevOps safely - theme variables, bolt class names, page scoping, single-page navigation and verification. Use when writing CSS or content scripts for this extension.
---

# Theming Azure DevOps

## Order of attack

Use the first one that works.

1. **Theme variables.** Overriding these in `src/core` restyles most of the product at once.
2. **Component classes** (`.bolt-*`) in `src/components`.
3. **Page selectors** in `src/pages/<name>`, only for what is specific to that page.
4. **JavaScript** only to set attributes that CSS needs. Do not move, remove or re-render
   Azure DevOps nodes: React owns them and will break or undo it.

## Theme variables

The names below come from Microsoft's `azure-devops-ui` package (checked against 2.283.0).
They come in two formats, and mixing them up fails silently:

- `--palette-*` hold bare RGB channels: `--palette-neutral-0: 255, 255, 255;`
- Semantic variables hold full colours: `--background-color: rgba(255, 255, 255, 1);`

Most used: `--background-color`, `--text-primary-color`, `--text-secondary-color`,
`--communication-background`, `--communication-foreground`, `--focus-border-color`,
`--palette-neutral-{0,2,4,6,8,10,20,30,60,80,100}`, `--palette-primary*`, `--status-*`,
`--component-grid-*`, `--callout-*`, `--panel-*`.

Azure DevOps declares them in a `<style>` tag on `:root`, and `src/core/ado-theme.css`
already points the main ones at our tokens. In dark theme `<body>` has the class
`ms-vss-web-vsts-theme-dark`, and the neutral ramp is inverted (`neutral-0` is the background).

To list them all: `npm pack azure-devops-ui` in a temporary directory and search its CSS.

## Class names

`bolt-*` classes are the stable surface: `.bolt-page`, `.bolt-header`, `.bolt-header-title`,
`.bolt-button`, `.bolt-table`, `.bolt-table-cell`, `.bolt-list-row`, `.bolt-card`,
`.bolt-tabbar`, `.bolt-tab`, `.bolt-pill`, `.bolt-textfield`, `.bolt-dropdown`, `.bolt-menu`,
`.bolt-breadcrumb`, `.bolt-panel-content`.

Parts of Azure DevOps (the summary page's header, some Boards views, the code editor) use
older `vss-*` classes or are not built on this library.
Inspect the live DOM; never guess a selector. Avoid generated or hashed class names, numeric
ids, `:nth-child` positions and visible text, which is localised.

## Scoping

The router sets `data-bado-page="<name>"` and `data-bado-theme="light|dark"` on `<html>`.
Every top-level selector in `src/pages/<name>/page.css` starts with
`html[data-bado-page="<name>"]`, so one page cannot affect another. Write that selector once
and nest the rest inside it, as `src/pages/project-summary/page.css` does. `npm run check`
enforces this.

Menus, dialogs and panels render outside the page content, near `<body>`. The attribute on
`<html>` still covers them. A view that opens over several pages, such as the work item
dialog, is scoped to its own root element instead.

Beat Azure DevOps styles with specificity first. Use `!important` only for theme variables
or inline styles, with a comment saying why.

## Single-page navigation

Azure DevOps changes URL without reloading and loads content late. `page.ts` only declares
how its URL matches; the router handles changes. CSS applies to late content by itself, so
do not poll. Support both `dev.azure.com/{org}/{project}/...` and
`{org}.visualstudio.com/{project}/...`, and names with spaces (`%20`).

## Verifying

`npm run shot` and `npm run inspect` connect to the signed-in development browser, open their
own tab and inject your build from `dist/` (run `npm run build` first). They do not install the
extension, so parallel tasks do not collide. Page names are looked up in `captures/urls.json`,
for example `{"project-summary": "https://dev.azure.com/..."}`. Ask the user for the URLs, or
copy that file from the main checkout; a new workspace does not have it.

`--light` previews the light theme by dropping Azure DevOps' dark variables. It is an
approximation: colours the page set from JavaScript stay dark.

Check each state the page has: loaded, empty, hover, selected, open menu, dialog, narrow
window, light and dark. Compare with the unstyled page to make sure nothing disappeared.
Report anything you could not check as not verified.

If the browser is not running or signed out, stop and ask the user. Never handle credentials.
