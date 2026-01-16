// Allowed hosts for McMaster platforms
const allowedHosts = [
  'www.oscarplusmcmaster.ca',
  'oscarplusmcmaster.ca',
  'www.csprd.mcmaster.ca',
  'csprd.mcmaster.ca'
];

// Check if current tab is on an allowed site
function isOnAllowedSite(url) {
  if (!url) return false;
  try {
    const { hostname } = new URL(url);
    return allowedHosts.includes(hostname);
  } catch (_) {
    return false;
  }
}

// Show the appropriate view based on current tab
function showInitialView() {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const currentUrl = tabs[0]?.url || '';
    const mainMenu = document.getElementById('main-menu');
    const navigationView = document.getElementById('navigation-view');

    // Hide all views first
    mainMenu.classList.remove('active');
    navigationView.classList.remove('active');

    // Show appropriate view
    if (isOnAllowedSite(currentUrl)) {
      mainMenu.classList.add('active');
    } else {
      navigationView.classList.add('active');
    }
  });
}

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function () {
  // Get view elements
  const mainMenu = document.getElementById('main-menu');
  const navigationView = document.getElementById('navigation-view');
  const shortcutsView = document.getElementById('shortcuts-view');

  // Show initial view based on current tab
  showInitialView();

  // Main menu buttons
  const shortcutsBtn = document.getElementById('shortcuts-btn');
  const visitSiteBtn = document.getElementById('visit-site-btn');
  const backBtn = document.getElementById('back-btn');

  // Show shortcuts view
  if (shortcutsBtn) {
    shortcutsBtn.addEventListener('click', function () {
      mainMenu.classList.remove('active');
      navigationView.classList.remove('active');
      shortcutsView.classList.add('active');
    });
  }

  // Show main menu (back button)
  if (backBtn) {
    backBtn.addEventListener('click', function () {
      shortcutsView.classList.remove('active');
      showInitialView(); // Show appropriate initial view
    });
  }

  // Visit Our Site button (opens in new tab)
  if (visitSiteBtn) {
    visitSiteBtn.addEventListener('click', function () {
      chrome.tabs.create({
        url: 'http://localhost:3000'
      });
    });
  }

  // Navigation buttons (when not on allowed sites) - open in new tabs
  const goToOscarBtn = document.getElementById('go-to-oscar-btn');
  if (goToOscarBtn) {
    goToOscarBtn.addEventListener('click', function () {
      chrome.tabs.create({
        url: 'https://www.oscarplusmcmaster.ca'
      });
    });
  }

  const goToMosaicBtn = document.getElementById('go-to-mosaic-btn');
  if (goToMosaicBtn) {
    goToMosaicBtn.addEventListener('click', function () {
      chrome.tabs.create({
        url: 'https://mosaic.mcmaster.ca'
      });
    });
  }

  // Job Board button
  const jobBoardBtn = document.getElementById('job-board-btn');
  if (jobBoardBtn) {
    jobBoardBtn.addEventListener('click', function () {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) {
          chrome.tabs.update(tabs[0].id, {
            url: 'https://www.oscarplusmcmaster.ca/myAccount/eng/coop/postings.htm'
          });
        }
      });
    });
  }

  // Events button
  const eventsBtn = document.getElementById('events-btn');
  if (eventsBtn) {
    eventsBtn.addEventListener('click', function () {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) {
          chrome.tabs.update(tabs[0].id, {
            url: 'https://www.oscarplusmcmaster.ca/myAccount/eng/engevents.htm'
          });
        }
      });
    });
  }

  // Engagement Opportunities button
  const engagementOpportunitiesBtn = document.getElementById('engagement-opportunities-btn');
  if (engagementOpportunitiesBtn) {
    engagementOpportunitiesBtn.addEventListener('click', function () {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) {
          chrome.tabs.update(tabs[0].id, {
            url: 'https://www.oscarplusmcmaster.ca/myAccount/eng/enginvolved/expOpp.htm'
          });
        }
      });
    });
  }
});
