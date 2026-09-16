// DOM-facing helpers for recording a click path on Mosaic-style pages that
// swap "components" in place under a single URL (classic PeopleSoft/Fluid
// postback navigation), and later re-finding the same elements by their
// visible label to replay that path.
//
// Matching is deliberately conservative: a step only matches when exactly
// one element on the page has the same label, tag, and role as when it was
// recorded. Ambiguous or missing matches are treated as "no match" rather
// than guessed at, since replay may run unattended on pages with real
// enrollment/financial actions.
(function (root) {
  const INTERACTIVE_SELECTOR =
    'a, button, input[type="button"], input[type="submit"], [role="button"], [role="link"], [role="menuitem"], [onclick]';

  function findInteractiveAncestor(el) {
    return el && el.closest ? el.closest(INTERACTIVE_SELECTOR) : null;
  }

  function labelFor(el) {
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (text) return text;
    const aria = el.getAttribute && el.getAttribute('aria-label');
    if (aria && aria.trim()) return aria.trim();
    const title = el.getAttribute && el.getAttribute('title');
    if (title && title.trim()) return title.trim();
    if ('value' in el && el.value) return String(el.value).trim();
    return '';
  }

  // A step is {text, tag, role} - just enough to re-find the element by
  // what a human would recognize it by, not by brittle generated IDs.
  function describeElement(el) {
    const text = labelFor(el);
    if (!text) return null;
    return {
      text,
      tag: el.tagName.toLowerCase(),
      role: (el.getAttribute && el.getAttribute('role')) || ''
    };
  }

  function stepsEqual(a, b) {
    return a.text === b.text && a.tag === b.tag && a.role === b.role;
  }

  // Returns the single matching element, or null if there is none or more
  // than one - never guesses between multiple candidates.
  function findMatch(step, searchRoot) {
    const scope = searchRoot || document;
    const candidates = Array.from(scope.querySelectorAll(INTERACTIVE_SELECTOR));
    let found = null;
    for (const el of candidates) {
      const described = describeElement(el);
      if (described && stepsEqual(described, step)) {
        if (found) return null; // ambiguous
        found = el;
      }
    }
    return found;
  }

  const api = { INTERACTIVE_SELECTOR, findInteractiveAncestor, describeElement, stepsEqual, findMatch };
  root.MACIFY_RECORDER = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
