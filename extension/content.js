// In-page command palette for McMaster sites Macify is active on.
// Opens with Ctrl/Cmd+K or the floating launcher button, and lets students
// jump straight to a shortcut without hunting through nested site menus.
//
// Sites like Mosaic (PeopleSoft) don't expose real deep links - clicking a
// menu item POSTs back to the same URL and swaps in new content, so there's
// no URL to hardcode. To handle that, this also supports "recorded"
// shortcuts: watch the student click through to a page once, remember the
// labels they clicked, and re-click the same labels on request. Replay only
// ever reproduces exactly what was recorded (exact-match, abort on any
// ambiguity) and narrates each click with a visible toast, since this can
// run on pages with real enrollment/financial actions.
(function () {
  if (window.__macifyInjected) return;
  window.__macifyInjected = true;

  const RECENTS_KEY = 'macifyRecentIds';
  const CUSTOM_KEY = 'macifyCustomShortcuts';
  const RECORDING_KEY = 'macifyRecording';
  const REPLAY_KEY = 'macifyReplay';
  const MAX_RECENTS = 4;

  const MATCH_TIMEOUT_MS = 8000;
  const MATCH_POLL_MS = 300;
  const SETTLE_DEBOUNCE_MS = 400;
  const SETTLE_MAX_MS = 4000;
  const TOAST_BEFORE_CLICK_MS = 450;

  const builtinShortcuts = window.MACIFY_SHORTCUTS;
  const fuzzy = window.MACIFY_FUZZY;
  const recorder = window.MACIFY_RECORDER;

  let recentIds = [];
  let customShortcuts = [];
  let visible = [];
  let selectedIndex = 0;
  let isOpen = false;

  let activeRecording = null; // {active, host, steps}
  let pendingSave = null; // {steps, host}
  let activeReplay = null; // {shortcutId, host, label, steps, stepIndex}
  let recordingClickHandler = null;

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
        gap: 8px;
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
        min-width: 0;
      }
      .hint {
        font-size: 11px;
        color: #9ca3af;
        white-space: nowrap;
      }
      .record-btn {
        border: none;
        background: #f3f4f6;
        color: #4b5563;
        font-size: 11px;
        font-weight: 600;
        padding: 5px 8px;
        border-radius: 6px;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .record-btn:hover { background: #fde8ec; color: #7b001f; }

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

      .recorder-bar {
        position: fixed;
        left: 20px;
        bottom: 20px;
        display: flex;
        align-items: center;
        gap: 10px;
        background: #1f2937;
        color: white;
        padding: 10px 12px;
        border-radius: 10px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
        font-size: 12px;
        z-index: 2147483002;
        max-width: 380px;
      }
      .recorder-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #e11d48;
        flex-shrink: 0;
        animation: macify-pulse 1.2s ease-in-out infinite;
      }
      @keyframes macify-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      .recorder-text { flex: 1; }
      .recorder-stop, .recorder-save, .recorder-discard {
        border: none;
        background: rgba(255, 255, 255, 0.15);
        color: white;
        font-size: 11px;
        font-weight: 600;
        padding: 5px 9px;
        border-radius: 6px;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .recorder-stop:hover, .recorder-save:hover, .recorder-discard:hover { background: rgba(255, 255, 255, 0.3); }
      .recorder-name-form { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 0; }
      .recorder-name-input {
        flex: 1;
        min-width: 0;
        border: none;
        border-radius: 6px;
        padding: 5px 8px;
        font-size: 12px;
        color: #1f2937;
      }

      .toast {
        position: fixed;
        left: 50%;
        bottom: 78px;
        transform: translateX(-50%);
        background: #1f2937;
        color: white;
        padding: 8px 14px;
        border-radius: 8px;
        font-size: 12px;
        z-index: 2147483003;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        white-space: nowrap;
      }
    </style>

    <button class="launcher" type="button" title="Open Macify (Ctrl/Cmd+K)">M</button>
    <div class="overlay">
      <div class="card" role="dialog" aria-label="Macify shortcuts">
        <div class="search-row">
          <span class="search-icon">🔎</span>
          <input class="search-input" type="text" placeholder="Search McMaster shortcuts…" autocomplete="off">
          <button class="record-btn" type="button" title="Record a new shortcut on this page">⏺ Record</button>
          <span class="hint">Esc to close</span>
        </div>
        <div class="results" role="listbox"></div>
        <div class="empty-state" hidden>No shortcuts match your search.</div>
      </div>
    </div>

    <div class="recorder-bar" hidden>
      <span class="recorder-dot"></span>
      <span class="recorder-text"></span>
      <span class="recorder-name-form" hidden>
        <input class="recorder-name-input" type="text" placeholder="Name this shortcut…">
        <button class="recorder-save" type="button">Save</button>
        <button class="recorder-discard" type="button">Discard</button>
      </span>
      <button class="recorder-stop" type="button">Stop</button>
    </div>
    <div class="toast" hidden></div>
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
  const recordBtnEl = shadow.querySelector('.record-btn');

  const recorderBarEl = shadow.querySelector('.recorder-bar');
  const recorderTextEl = shadow.querySelector('.recorder-text');
  const recorderStopEl = shadow.querySelector('.recorder-stop');
  const recorderNameFormEl = shadow.querySelector('.recorder-name-form');
  const recorderNameInputEl = shadow.querySelector('.recorder-name-input');
  const recorderSaveEl = shadow.querySelector('.recorder-save');
  const recorderDiscardEl = shadow.querySelector('.recorder-discard');
  const toastEl = shadow.querySelector('.toast');

  // ---- shortcut list (built-in + recorded) ----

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
    return fuzzy.filter(query, all, shortcutFields).map((s) => ({ ...s, section: s.category }));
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
    if (shortcut.steps) {
      startReplay(shortcut);
    } else {
      closePalette();
      window.location.href = shortcut.url;
    }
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

  // ---- recording ----

  function attachRecordingCapture() {
    if (recordingClickHandler) return;
    recordingClickHandler = function (event) {
      if (event.target === host) return; // ignore clicks on our own UI
      const interactive = recorder.findInteractiveAncestor(event.target);
      if (!interactive) return;
      const described = recorder.describeElement(interactive);
      if (!described || !activeRecording) return;
      activeRecording.steps.push(described);
      chrome.storage.local.set({ [RECORDING_KEY]: activeRecording });
      syncRecorderBarUI();
    };
    document.addEventListener('click', recordingClickHandler, true);
  }

  function detachRecordingCapture() {
    if (!recordingClickHandler) return;
    document.removeEventListener('click', recordingClickHandler, true);
    recordingClickHandler = null;
  }

  function startRecording() {
    if (activeRecording || activeReplay) return;
    closePalette();
    activeRecording = { active: true, host: location.hostname, startUrl: location.href, steps: [] };
    chrome.storage.local.set({ [RECORDING_KEY]: activeRecording });
    attachRecordingCapture();
    syncRecorderBarUI();
  }

  function stopRecording() {
    detachRecordingCapture();
    const steps = activeRecording ? activeRecording.steps : [];
    const startUrl = activeRecording ? activeRecording.startUrl : location.href;
    activeRecording = null;
    chrome.storage.local.remove(RECORDING_KEY);
    if (steps.length) {
      pendingSave = { steps, host: location.hostname, startUrl };
    }
    syncRecorderBarUI();
  }

  function discardRecording() {
    pendingSave = null;
    syncRecorderBarUI();
  }

  function saveRecording(rawName) {
    if (!pendingSave) return;
    const name = (rawName || '').trim();
    if (!name) {
      recorderNameInputEl.focus();
      return;
    }
    const entry = {
      id: 'custom-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      label: name,
      description: pendingSave.steps.map((s) => s.text).join(' → '),
      category: 'My Shortcuts',
      keywords: [],
      host: pendingSave.host,
      startUrl: pendingSave.startUrl,
      steps: pendingSave.steps
    };
    customShortcuts = [...customShortcuts, entry];
    chrome.storage.local.set({ [CUSTOM_KEY]: customShortcuts });
    pendingSave = null;
    syncRecorderBarUI();
  }

  recordBtnEl.addEventListener('click', startRecording);
  recorderDiscardEl.addEventListener('click', discardRecording);
  recorderSaveEl.addEventListener('click', () => saveRecording(recorderNameInputEl.value));
  recorderNameInputEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveRecording(recorderNameInputEl.value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      discardRecording();
    }
  });

  // ---- replay ----

  function startReplay(shortcut) {
    if (activeRecording || activeReplay) return;
    closePalette();
    const replayState = {
      shortcutId: shortcut.id,
      host: shortcut.host,
      label: shortcut.label,
      steps: shortcut.steps,
      stepIndex: 0
    };
    // Always restart from exactly where the recording began, even if
    // already on this host: a recorded step's target may only exist
    // starting from that page (Mosaic's real "home" is a specific
    // login/landing URL, not just the bare domain root), and re-running
    // from an arbitrary page deeper in the site won't reliably match.
    chrome.storage.local.set({ [REPLAY_KEY]: replayState }, function () {
      window.location.href = shortcut.startUrl;
    });
  }

  function runReplayStep() {
    if (!activeReplay) return;
    if (activeReplay.stepIndex >= activeReplay.steps.length) {
      finishReplay(true);
      return;
    }
    pollForMatch(activeReplay.steps[activeReplay.stepIndex], Date.now());
  }

  function pollForMatch(step, startedAt) {
    if (!activeReplay) return; // cancelled
    const el = recorder.findMatch(step, document);
    if (el) {
      clickReplayStep(el, step);
      return;
    }
    if (Date.now() - startedAt > MATCH_TIMEOUT_MS) {
      finishReplay(false, `Couldn't find "${step.text}" — stopped.`);
      return;
    }
    setTimeout(() => pollForMatch(step, startedAt), MATCH_POLL_MS);
  }

  function clickReplayStep(el, step) {
    showToast(`Clicking "${step.text}"…`, TOAST_BEFORE_CLICK_MS + 400);
    setTimeout(() => {
      if (!activeReplay) return; // cancelled while the toast was showing
      // Advance before clicking, so a reload mid-click can't repeat this step.
      activeReplay.stepIndex += 1;
      chrome.storage.local.set({ [REPLAY_KEY]: activeReplay });
      syncRecorderBarUI();
      el.click();
      waitForSettleThenContinue();
    }, TOAST_BEFORE_CLICK_MS);
  }

  // After a click, either the page reloads (new content-script injection
  // picks up REPLAY_KEY and continues on its own) or content updates in
  // place (this waits for DOM mutations to settle, then continues here).
  // The `finished` guard keeps the two paths from both firing in a still-
  // live document.
  function waitForSettleThenContinue() {
    let finished = false;
    let debounceTimer = null;
    const observer = new MutationObserver(() => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(finalize, SETTLE_DEBOUNCE_MS);
    });

    function finalize() {
      if (finished) return;
      finished = true;
      clearTimeout(debounceTimer);
      clearTimeout(maxTimer);
      observer.disconnect();
      if (!activeReplay) return; // cancelled, or page is navigating away
      runReplayStep();
    }

    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    debounceTimer = setTimeout(finalize, SETTLE_DEBOUNCE_MS);
    const maxTimer = setTimeout(finalize, SETTLE_MAX_MS);
  }

  function finishReplay(success, message) {
    chrome.storage.local.remove(REPLAY_KEY);
    activeReplay = null;
    showToast(success ? 'Done ✓' : message || 'Replay stopped.', success ? 1200 : 3500);
    syncRecorderBarUI();
  }

  function cancelReplay() {
    chrome.storage.local.remove(REPLAY_KEY);
    activeReplay = null;
    syncRecorderBarUI();
  }

  function showToast(text, duration) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.hidden = true;
    }, duration || 1500);
  }

  function syncRecorderBarUI() {
    if (pendingSave) {
      recorderBarEl.hidden = false;
      recorderTextEl.textContent = `Recorded ${pendingSave.steps.length} step${pendingSave.steps.length === 1 ? '' : 's'}`;
      recorderStopEl.hidden = true;
      recorderNameFormEl.hidden = false;
      recorderNameInputEl.value = '';
      recorderNameInputEl.focus();
      return;
    }
    recorderNameFormEl.hidden = true;
    recorderStopEl.hidden = false;

    if (activeRecording) {
      recorderBarEl.hidden = false;
      recorderTextEl.textContent = `Recording… ${activeRecording.steps.length} step${activeRecording.steps.length === 1 ? '' : 's'}`;
      recorderStopEl.textContent = 'Stop';
      recorderStopEl.onclick = stopRecording;
    } else if (activeReplay) {
      recorderBarEl.hidden = false;
      const step = Math.min(activeReplay.stepIndex + 1, activeReplay.steps.length);
      recorderTextEl.textContent = `Replaying "${activeReplay.label}" — step ${step}/${activeReplay.steps.length}`;
      recorderStopEl.textContent = 'Cancel';
      recorderStopEl.onclick = cancelReplay;
    } else {
      recorderBarEl.hidden = true;
    }
  }

  // ---- startup ----

  chrome.storage.local.get([RECENTS_KEY, CUSTOM_KEY, RECORDING_KEY, REPLAY_KEY], function (result) {
    recentIds = result[RECENTS_KEY] || [];
    customShortcuts = result[CUSTOM_KEY] || [];

    const recording = result[RECORDING_KEY];
    if (recording && recording.active && recording.host === location.hostname) {
      activeRecording = recording;
      attachRecordingCapture();
    }

    const replay = result[REPLAY_KEY];
    if (replay && replay.host === location.hostname) {
      activeReplay = replay;
      runReplayStep();
    }

    syncRecorderBarUI();
  });
})();
