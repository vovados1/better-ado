# Plan: Repos and Boards

Status: proposed, awaiting approval.

## Waves

Each wave merges before the next starts. One row is one agent, one workspace, one branch.

### Wave 0: foundation (one agent)

Build to `dist/`, manifest, router, theme detection, `tokens.css` with the theme variable
mapping, `npm run check` including the selector scoping rule, router tests, and
`npm run shot`. Seed the demo organisation if one is used.

Done when: the extension loads unpacked, theme variables are visibly overridden in light and
dark, and a trivial page folder is picked up without editing shared files.

### Wave 1: shared look (two agents)

| Task | Owns | Covers |
| --- | --- | --- |
| Shell | `src/shell/` | top bar, left nav, project and page headers, breadcrumbs |
| Components | `src/components/` | buttons, tables, lists, tabs, pills, inputs, filters, menus, dialogs, panels |

### Wave 2: pages (up to eight agents)

URL patterns are expectations; each agent confirms them in the browser.

| Task | Owns in `src/pages/` | URLs under `/{project}/` |
| --- | --- | --- |
| R1 Files | `repos-files` | `_git/{repo}`: tree, file view, README, history tab |
| R2 Pull requests | `repos-pr-list`, `repos-pr` | `_git/{repo}/pullrequests`, `pullrequest/{id}` overview, updates, commits |
| R3 Diffs and commits | `repos-diff`, `repos-commits` | `commits`, `commit/{sha}`, pull request files tab, branch compare |
| R4 Refs | `repos-branches`, `repos-tags`, `repos-pushes` | `branches`, `tags`, `pushes` |
| B1 Board | `boards-board` | `_boards/board/...`: columns, swimlanes, cards |
| B2 Planning | `boards-backlog`, `boards-sprint` | `_backlogs/...`, `_sprints/{backlog,taskboard,capacity}/...` |
| B3 Work item form | `boards-work-item` | `_workitems/edit/{id}` and the dialog opened from any view |
| B4 Lists | `boards-work-items`, `boards-queries`, `boards-plans` | `_workitems`, `_queries`, `_deliveryplans` |

R3 owns the diff viewer everywhere, including inside a pull request. R2 owns the rest of the
pull request page.

Run three or four at a time, so reviews keep up: R1, R2, B1, B3 first.

### Wave 3: consistency (one agent)

Walk every page in both themes, move repeated overrides into `src/components/`, fix
differences between pages, and check the installed extension rather than injected builds.

## Prompt for a wave 2 agent

> Take task `<id>` from `tasks/plan.md`. Follow `AGENTS.md` and read the `ado-design` and
> `ado-theming` skills. Own only the folders listed for your task. Open one PR per page, with
> a note of what you verified and what you could not.

## Open decisions

1. **Where agents look at pages.** Recommended: a free personal Azure DevOps organisation
   with made-up data. Agents can work unattended and nothing from work can leak into this
   public repository. Check the work organisation yourself before releases.
2. **Browser.** Development uses Chromium with a dedicated profile that you sign in to once.
   Its debugging port gives local processes that session, which is another reason for a demo
   organisation.
3. **Themes.** Assumed: light and dark, following the Azure DevOps setting.
