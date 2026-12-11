---
name: ado-design
description: The better-ado design system - Notion-inspired colours, type, spacing and component rules for restyling Azure DevOps. Use before choosing any visual value.
---

# Design system

Notion-inspired: quiet surfaces, one accent, content before chrome. These values are our own
choices modelled on Notion's look, not an official Notion specification.

## Principles

1. Remove before adding. Drop a border, fill or shadow before restyling it.
2. Separate with space first, a hairline second, a card last.
3. One accent colour, for primary actions, links, focus and selection only. The left
   navigation is the exception: each section has its own hue (`--bado-nav-*`) for its icon,
   guide line and current page.
4. Status colour carries meaning (build, PR vote, work item type). Never remove it or
   replace it with decoration.
5. Keep density. This is a work tool: rows stay scannable and nothing gets hidden.
6. Everything that was reachable stays reachable, including hover-only actions and keyboard focus.

## Tokens

Defined once in `src/core/tokens.css`. Pages use tokens only, never literal colours.

| Token | Light | Dark |
| --- | --- | --- |
| `--bado-bg` | `#ffffff` | `#191919` |
| `--bado-bg-subtle` | `#f7f7f5` | `#202020` |
| `--bado-bg-raised` | `#ffffff` | `#252525` |
| `--bado-hover` | `rgb(55 53 47 / 0.06)` | `rgb(255 255 255 / 0.055)` |
| `--bado-selected` | `rgb(55 53 47 / 0.09)` | `rgb(255 255 255 / 0.09)` |
| `--bado-line` | `rgb(55 53 47 / 0.09)` | `rgb(255 255 255 / 0.09)` |
| `--bado-text` | `#37352f` | `rgb(255 255 255 / 0.81)` |
| `--bado-text-muted` | `rgb(55 53 47 / 0.7)` | `rgb(255 255 255 / 0.55)` |
| `--bado-accent` | `#1a6fc4` | `#529cca` |
| `--bado-danger` | `#c4372f` | `#ff7369` |

Text must reach 4.5:1 against its background; large text and control edges 3:1. Measure it,
since translucent values depend on what is underneath.

## Type

- Font: `ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`.
  No web fonts.
- Code: `ui-monospace, "SF Mono", Menlo, Consolas, monospace`. Leave syntax colours alone.
- Sizes: 12px meta, 14px body, 16px section title, 20px figures and prose headings, 24px page
  title.
- Weights: 400 body, 500 controls and row titles, 600 headings. Nothing bolder.
- Line height 1.5 for prose, 1.3 for rows and controls. Tabular numbers in columns.
- Sentence case. No uppercase headings.

## Space and shape

- Spacing steps: 2, 4, 6, 8, 12, 16, 24, 32, 48px.
- Radius: 4px controls and pills, 6px cards and menus, 10px dialogs.
- Heights: controls 28-32px, table rows 36px or more.
- Shadows only for things that float (menus, dialogs, dragged cards):
  `0 0 0 1px var(--bado-line), 0 4px 12px rgb(15 15 15 / 0.1)`.

## Components

- **Buttons:** one filled primary per view; the rest are borderless with a hover fill.
- **Tables and lists:** no vertical rules or zebra stripes; hairline between rows; muted,
  12px, normal-case headers; hover fill on the row.
- **Tabs:** text with a 2px underline in `--bado-text` on the active one.
- **Pills:** soft tinted fill, 12px, no border.
- **Cards (boards):** `--bado-bg-raised`, 1px line, 6px radius, 8-12px padding. Keep the
  work item type colour as a small mark.
- **Inputs:** keep a visible 1px border; focus is a 2px accent ring.
- **Motion:** colour and background transitions of 100-150ms, nothing else. Respect
  `prefers-reduced-motion`.
