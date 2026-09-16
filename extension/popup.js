document.addEventListener('DOMContentLoaded', function () {
  const RECENTS_KEY = 'macifyRecentIds';
  const MAX_RECENTS = 4;

  const searchInput = document.getElementById('search-input');
  const resultsEl = document.getElementById('results');
  const emptyStateEl = document.getElementById('empty-state');

  const allShortcuts = window.MACIFY_SHORTCUTS;
  const shortcutsById = new Map(allShortcuts.map((s) => [s.id, s]));

  let recentIds = [];
  let visible = [];
  let selectedIndex = 0;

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
      const rest = allShortcuts.filter((s) => !recentIdSet.has(s.id));
      return [...recents.map((s) => ({ ...s, section: 'Recent' })), ...rest.map((s) => ({ ...s, section: s.category }))];
    }
    return window.MACIFY_FUZZY.filter(query, allShortcuts, shortcutFields).map((s) => ({ ...s, section: s.category }));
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

    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs[0]) {
        chrome.tabs.update(tabs[0].id, { url: shortcut.url });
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

  chrome.storage.local.get([RECENTS_KEY], function (result) {
    recentIds = result[RECENTS_KEY] || [];
    render();
  });
});
