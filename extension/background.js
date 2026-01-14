const allowedHosts = [
  'www.oscarplusmcmaster.ca',
  'oscarplusmcmaster.ca',
  'www.csprd.mcmaster.ca',
  'csprd.mcmaster.ca'
];

function updateAction(tabId, changeInfo, tab) {
  const url = tab?.url || '';
  let enabled = false;
  try {
    const { hostname } = new URL(url);
    enabled = allowedHosts.includes(hostname);
  } catch (_) { }

  if (enabled) {
    chrome.action.enable(tabId);
  } else {
    chrome.action.disable(tabId);
  }
}

// Initialize and keep action state in sync
chrome.runtime.onInstalled.addListener(() => {
  chrome.action.disable(); // disable everywhere by default
});

chrome.tabs.onUpdated.addListener(updateAction);
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  const tab = await chrome.tabs.get(tabId);
  updateAction(tabId, null, tab);
});