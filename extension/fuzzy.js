// Lightweight fuzzy matcher shared by popup.js and content.js.
// No dependencies so it can run in the popup page, an injected content
// script, and plain Node (for tests) without a build step.
(function (root) {
  // Score a single (query, text) pair. Higher is better; -1 means "no match".
  // Prefix match > substring match > in-order subsequence match.
  function matchScore(query, text) {
    if (!query) return 0;
    const idx = text.indexOf(query);
    if (idx === 0) return 1000 - text.length;
    if (idx > 0) return 500 - idx;

    let textIndex = 0;
    let queryIndex = 0;
    let gaps = 0;
    let firstMatchIndex = -1;
    while (textIndex < text.length && queryIndex < query.length) {
      if (text[textIndex] === query[queryIndex]) {
        if (firstMatchIndex === -1) firstMatchIndex = textIndex;
        queryIndex += 1;
      } else if (queryIndex > 0) {
        gaps += 1;
      }
      textIndex += 1;
    }
    if (queryIndex === query.length) {
      return 100 - gaps - firstMatchIndex;
    }
    return -1;
  }

  // Filter+rank `items` against `query`. `getFields(item)` returns the
  // array of strings on that item to search (label, category, keywords...).
  function filter(query, items, getFields) {
    const normalizedQuery = (query || '').trim().toLowerCase();
    if (!normalizedQuery) return items.slice();

    const ranked = [];
    for (const item of items) {
      let best = -1;
      for (const field of getFields(item)) {
        const score = matchScore(normalizedQuery, String(field).toLowerCase());
        if (score > best) best = score;
      }
      if (best > -1) ranked.push({ item, score: best });
    }
    ranked.sort((a, b) => b.score - a.score);
    return ranked.map((entry) => entry.item);
  }

  const api = { matchScore, filter };
  root.MACIFY_FUZZY = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
