// In-page command palette for McMaster sites Macify is active on.
// Opens with Ctrl/Cmd+K or the floating launcher button, and lets students
// jump straight to a shortcut without hunting through nested site menus.
(function () {
  if (window.__macifyInjected) return;
  window.__macifyInjected = true;

  const RECENTS_KEY = 'macifyRecentIds';
  const MAX_RECENTS = 4;

  const shortcuts = window.MACIFY_SHORTCUTS;
  const shortcutsById = new Map(shortcuts.map((s) => [s.id, s]));
  const fuzzy = window.MACIFY_FUZZY;

  let recentIds = [];
  let visible = [];
  let selectedIndex = 0;
  let isOpen = false;

  const host = document.createElement('div');
  host.id = 'macify-palette-host';
  const shadow = host.attachShadow({ mode: 'open' });

  shadow.innerHTML = `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }

      .launcher {
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 46px;
        height: 46px;
        border-radius: 50%;
        background: linear-gradient(135deg, #7b001f 0%, #9d0026 100%);
        color: white;
        border: none;
        cursor: pointer;
        font-size: 18px;
        font-weight: 700;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
        z-index: 2147483000;
        transition: transform 0.15s ease;
      }
      .launcher:hover { transform: scale(1.08); }

      .overlay {
        position: fixed;
        inset: 0;
        background: rgba(15, 15, 20, 0.55);
        display: none;
        align-items: flex-start;
        justify-content: center;
        padding-top: 12vh;
        z-index: 2147483001;
      }
      .overlay.open { display: flex; }

      .card {
        width: 92%;
        max-width: 480px;
        max-height: 60vh;
        background: white;
        border-radius: 12px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }

      .search-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
        border-bottom: 1px solid #eee;
        flex-shrink: 0;
      }
      .search-icon { opacity: 0.5; font-size: 15px; }
      .search-input {
        flex: 1;
        border: none;
        outline: none;
        font-size: 16px;
        color: #1f2937;
      }
      .hint {
        font-size: 11px;
        color: #9ca3af;
        white-space: nowrap;
      }

      .results { overflow-y: auto; padding: 6px 8px 10px; }

      .section-title {
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: #6b7280;
        margin: 10px 8px 4px;
      }

      .result-row {
        width: 100%;
        padding: 9px 10px;
        background: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        text-align: left;
      }
      .result-row:hover, .result-row.selected {
        background: linear-gradient(135deg, #fff5f7 0%, #ffffff 100%);
      }
      .result-label { font-size: 14px; font-weight: 600; color: #1f2937; }
      .result-row:hover .result-label, .result-row.selected .result-label { color: #7b001f; }
      .result-description { font-size: 12px; color: #6b7280; }

      .empty-state {
        padding: 28px 8px;
        text-align: center;
        font-size: 13px;
        color: #9ca3af;
      }
    </style>

    <button class="launcher" type="button" title="Open Macify (Ctrl/Cmd+K)">M</button>
    <div class="overlay">
      <div class="card" role="dialog" aria-label="Macify shortcuts">
        <div class="search-row">
          <span class="search-icon">🔎</span>
          <input class="search-input" type="text" placeholder="Search McMaster shortcuts…" autocomplete="off">
          <span class="hint">Esc to close</span>
        </div>
        <div class="results" role="listbox"></div>
        <div class="empty-state" hidden>No shortcuts match your search.</div>
      </div>
    </div>
  `;

  function mount() {
    document.documentElement.appendChild(host);
  }
  if (document.body) {
    mount();
  } else {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  }

  const launcherEl = shadow.querySelector('.launcher');
  const overlayEl = shadow.querySelector('.overlay');
  const inputEl = shadow.querySelector('.search-input');
  const resultsEl = shadow.querySelector('.results');
  const emptyStateEl = shadow.querySelector('.empty-state');

  function shortcutFields(shortcut) {
    return [shortcut.label, shortcut.category, shortcut.description, ...shortcut.keywords];
  }

  function getRecents() {
    return recentIds.map((id) => shortcutsById.get(id)).filter(Boolean);
  }

  function computeVisible(query) {
    if (!query.trim()) {
      const recents = getRecents();
      const recentIdSet = new Set(recents.map((s) => s.id));
      const rest = shortcuts.filter((s) => !recentIdSet.has(s.id));
      return [...recents.map((s) => ({ ...s, section: 'Recent' })), ...rest.map((s) => ({ ...s, section: s.category }))];
    }
    return fuzzy.filter(query, shortcuts, shortcutFields).map((s) => ({ ...s, section: s.category }));
  }

  function renderList() {
    resultsEl.innerHTML = '';
    emptyStateEl.hidden = visible.length !== 0;

    let lastSection = null;
    visible.forEach((shortcut, index) => {
      if (shortcut.section !== lastSection) {
        const heading = document.createElement('div');
        heading.className = 'section-title';
        heading.textContent = shortcut.section;
        resultsEl.appendChild(heading);
        lastSection = shortcut.section;
      }

      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'result-row' + (index === selectedIndex ? ' selected' : '');
      row.dataset.index = String(index);
      row.setAttribute('role', 'option');

      const label = document.createElement('span');
      label.className = 'result-label';
      label.textContent = shortcut.label;

      const description = document.createElement('span');
      description.className = 'result-description';
      description.textContent = shortcut.description;

      row.appendChild(label);
      row.appendChild(description);
      row.addEventListener('click', () => go(shortcut));
      row.addEventListener('mouseenter', () => {
        selectedIndex = index;
        updateSelectionClasses();
      });

      resultsEl.appendChild(row);
    });
  }

  function updateSelectionClasses() {
    resultsEl.querySelectorAll('.result-row').forEach((row) => {
      row.classList.toggle('selected', Number(row.dataset.index) === selectedIndex);
    });
    const selectedRow = resultsEl.querySelector('.result-row.selected');
    if (selectedRow) selectedRow.scrollIntoView({ block: 'nearest' });
  }

  function render() {
    visible = computeVisible(inputEl.value);
    selectedIndex = visible.length ? 0 : -1;
    renderList();
  }

  function moveSelection(delta) {
    if (!visible.length) return;
    selectedIndex = (selectedIndex + delta + visible.length) % visible.length;
    updateSelectionClasses();
  }

  function go(shortcut) {
    recentIds = [shortcut.id, ...recentIds.filter((id) => id !== shortcut.id)].slice(0, MAX_RECENTS);
    chrome.storage.local.set({ [RECENTS_KEY]: recentIds });
    closePalette();
    window.location.href = shortcut.url;
  }

  function openPalette() {
    isOpen = true;
    overlayEl.classList.add('open');
    inputEl.value = '';
    render();
    inputEl.focus();
  }

  function closePalette() {
    isOpen = false;
    overlayEl.classList.remove('open');
  }

  function togglePalette() {
    if (isOpen) closePalette();
    else openPalette();
  }

  launcherEl.addEventListener('click', togglePalette);
  overlayEl.addEventListener('click', (event) => {
    if (event.target === overlayEl) closePalette();
  });
  inputEl.addEventListener('input', render);
  inputEl.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSelection(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelection(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (selectedIndex >= 0) go(visible[selectedIndex]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    }
  });

  document.addEventListener('keydown', (event) => {
    const isToggleShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
    if (isToggleShortcut) {
      event.preventDefault();
      togglePalette();
    } else if (event.key === 'Escape' && isOpen) {
      closePalette();
    }
  });

  chrome.storage.local.get([RECENTS_KEY], function (result) {
    recentIds = result[RECENTS_KEY] || [];
  });
})();
