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
- **Record your own shortcuts** — Mosaic doesn't have real deep links (every page
  is the same URL with different content swapped in after a click), so there's
  nothing to hardcode. Instead, hit "⏺ Record" in the command palette, click
  through to wherever you want (e.g. Enrollment → Class Search), then Stop and
  name it. Macify remembers the labels you clicked, not a URL, and re-clicks
  them the same way next time. Recorded shortcuts show up in "My Shortcuts" in
  both the popup and the palette, right alongside the built-in ones.

  Replay is deliberately conservative since this runs on pages with real
  enrollment/financial actions: it only ever re-clicks the exact elements you
  recorded, aborts instead of guessing if a label match is missing or
  ambiguous, and narrates every click with a visible toast rather than running
  silently in the background.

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
copied from mid-session Mosaic navigation — use the recorder instead (see above).

## Project structure

```
extension/
  manifest.json    Extension config, host permissions, content script matches
  shortcuts.js     Shared built-in shortcut registry (data only)
  fuzzy.js         Shared fuzzy search/ranking used by both surfaces
  recorder.js      DOM helpers: describe a clicked element, re-find it later by
                   label (used by both recording and replay)
  popup.js/html/css   Toolbar popup UI
  content.js       In-page command palette + record/replay engine (shadow DOM,
                   Ctrl/Cmd+K, floating launcher, recorder bar)
```

## How replay survives page reloads

Recording and replay state live in `chrome.storage.local`, not JS variables,
because a Mosaic-style postback click causes a full page reload that tears
down and re-injects the content script. Each click during recording is
persisted immediately; on replay, the step index is advanced *before* the
click fires, so if a reload interrupts mid-click, the next injection picks up
exactly where it left off rather than repeating a step.

## Status

Prototype. The core navigation experience — searchable popup, in-page command
palette, recents, and the record/replay engine — is implemented and tested,
including against a local fixture server that mimics Mosaic's same-URL
postback navigation (real Mosaic/OSCARplus pages require McMaster SSO, which
isn't reachable from an automated test environment, so verify on the live
sites before relying on this for a demo — in particular, confirm recorded
labels stay stable across a real login session). Ideas for where this could go
next: pulling a student's real Mosaic timetable into the popup, highlighting
new co-op postings since your last visit, or letting students export/share
recorded shortcuts with classmates.
