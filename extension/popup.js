document.addEventListener('DOMContentLoaded', function () {
  const RECENTS_KEY = 'macifyRecentIds';
  const CUSTOM_KEY = 'macifyCustomShortcuts';
  const REPLAY_KEY = 'macifyReplay';
  const MAX_RECENTS = 4;

  const searchInput = document.getElementById('search-input');
  const resultsEl = document.getElementById('results');
  const emptyStateEl = document.getElementById('empty-state');

  const builtinShortcuts = window.MACIFY_SHORTCUTS;

  let customShortcuts = [];
  let recentIds = [];
  let visible = [];
  let selectedIndex = 0;

  function getAllShortcuts() {
    return [...builtinShortcuts, ...customShortcuts];
  }

  function shortcutFields(shortcut) {
    return [shortcut.label, shortcut.category, shortcut.description, ...shortcut.keywords];
  }

  function getRecents() {
    const map = new Map(getAllShortcuts().map((s) => [s.id, s]));
    return recentIds.map((id) => map.get(id)).filter(Boolean);
  }

  function computeVisible(query) {
    const all = getAllShortcuts();
    if (!query.trim()) {
      const recents = getRecents();
      const recentIdSet = new Set(recents.map((s) => s.id));
      const rest = all.filter((s) => !recentIdSet.has(s.id));
      return [...recents.map((s) => ({ ...s, section: 'Recent' })), ...rest.map((s) => ({ ...s, section: s.category }))];
    }
    return window.MACIFY_FUZZY.filter(query, all, shortcutFields).map((s) => ({ ...s, section: s.category }));
  }

  function render() {
    const query = searchInput.value;
    visible = computeVisible(query);
    selectedIndex = visible.length ? 0 : -1;
    renderList();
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
      row.setAttribute('role', 'option');
      row.dataset.index = String(index);
      row.innerHTML =
        '<span class="result-text">' +
        '<span class="result-label"></span>' +
        '<span class="result-description"></span>' +
        '</span>';
      row.querySelector('.result-label').textContent = shortcut.label;
      row.querySelector('.result-description').textContent = shortcut.description;

      row.addEventListener('click', () => openShortcut(shortcut));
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

  function moveSelection(delta) {
    if (!visible.length) return;
    selectedIndex = (selectedIndex + delta + visible.length) % visible.length;
    updateSelectionClasses();
  }

  function openShortcut(shortcut) {
    recentIds = [shortcut.id, ...recentIds.filter((id) => id !== shortcut.id)].slice(0, MAX_RECENTS);
    chrome.storage.local.set({ [RECENTS_KEY]: recentIds });

    if (shortcut.steps) {
      // Recorded shortcuts have no real URL - navigate back to exactly
      // where the recording began and let the content script's replay
      // engine (storage-driven, so it survives the reload) re-click the
      // recorded steps from there.
      const replayState = {
        shortcutId: shortcut.id,
        host: shortcut.host,
        label: shortcut.label,
        steps: shortcut.steps,
        stepIndex: 0
      };
      chrome.storage.local.set({ [REPLAY_KEY]: replayState }, function () {
        goToTab(shortcut.startUrl);
      });
      return;
    }

    goToTab(shortcut.url);
  }

  function goToTab(url) {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.update(tabs[0].id, { url });
      }
      window.close();
    });
  }

  searchInput.addEventListener('input', render);
  searchInput.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSelection(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelection(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (selectedIndex >= 0) openShortcut(visible[selectedIndex]);
    }
  });

  chrome.storage.local.get([RECENTS_KEY, CUSTOM_KEY], function (result) {
    recentIds = result[RECENTS_KEY] || [];
    customShortcuts = result[CUSTOM_KEY] || [];
    render();
  });
});
