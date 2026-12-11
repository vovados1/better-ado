# better-ado

A Chrome extension that gives Azure DevOps a calmer, Notion-like look.

## Install

Needs Node 22.18 or later.

```sh
npm ci
npm run build
```

Open `chrome://extensions` (or `brave://extensions`), turn on Developer mode, choose
**Load unpacked** and pick the `dist/` folder. After rebuilding, press reload on the extension
and refresh Azure DevOps.

Development rules are in `AGENTS.md`.
