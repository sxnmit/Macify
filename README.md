# Macify

**McMaster Platform Assistant**

A Chrome extension that gives McMaster students one fast, searchable way to jump to
the pages they actually need across OSCARplus, Mosaic, Avenue to Learn, and campus
services — instead of hunting through each site's own nested menus.

## Features

- **Searchable popup** — click the toolbar icon, type a few letters ("grades",
  "job board", "library"), hit Enter. Fuzzy matching means you don't need the exact
  title.
- **In-page command palette** — on OSCARplus, Mosaic, or Avenue to Learn, press
  `Ctrl+K` / `Cmd+K` (or click the floating "M" button in the corner) to open the
  same search without leaving the page. It renders in an isolated shadow DOM so it
  never clashes with the host site's styling.
- **Recents** — the last few shortcuts you've used surface at the top, shared
  between the popup and the in-page palette (`chrome.storage.local`).
- **Keyboard-first** — arrow keys to move, Enter to go, Esc to close, in both
  surfaces.

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked" and select the `extension` folder

## Where it's active

The popup works everywhere; the in-page command palette and floating launcher only
inject on:

- `oscarplusmcmaster.ca`
- `csprd.mcmaster.ca`
- `mosaic.mcmaster.ca`
- `avenue.mcmaster.ca`

## Adding a shortcut

All shortcuts live in one place: `extension/shortcuts.js`. Add an entry with a
`label`, `description`, `url`, `category`, and a few `keywords`, and it will
automatically show up in both the popup and the command palette — no other code
changes needed.

We only link to stable, top-level URLs. Mosaic's PeopleSoft pages use
session-specific deep links that break across logins, so avoid hardcoding a URL
copied from mid-session Mosaic navigation.

## Project structure

```
extension/
  manifest.json    Extension config, host permissions, content script matches
  shortcuts.js     Shared shortcut registry (data only)
  fuzzy.js         Shared fuzzy search/ranking used by both surfaces
  popup.js/html/css   Toolbar popup UI
  content.js       In-page command palette (shadow DOM, Ctrl/Cmd+K, floating launcher)
```

## Status

Prototype. The core navigation experience — searchable popup, in-page command
palette, recents — is implemented and tested against local fixtures (Chrome's
Mosaic/OSCARplus pages require McMaster SSO, which isn't reachable from an
automated test environment, so verify on the live sites before relying on it for a
demo). Ideas for where this could go next: pulling a student's real Mosaic
timetable into the popup, highlighting new co-op postings since your last visit,
or an options page for adding personal shortcuts without editing code.
