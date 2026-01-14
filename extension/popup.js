// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function () {
  // Get view elements
  const mainMenu = document.getElementById('main-menu');
  const shortcutsView = document.getElementById('shortcuts-view');

  // Main menu buttons
  const shortcutsBtn = document.getElementById('shortcuts-btn');
  const visitSiteBtn = document.getElementById('visit-site-btn');
  const backBtn = document.getElementById('back-btn');

  // Show shortcuts view
  if (shortcutsBtn) {
    shortcutsBtn.addEventListener('click', function () {
      mainMenu.classList.remove('active');
      shortcutsView.classList.add('active');
    });
  }

  // Show main menu (back button)
  if (backBtn) {
    backBtn.addEventListener('click', function () {
      shortcutsView.classList.remove('active');
      mainMenu.classList.add('active');
    });
  }

  // Visit Our Site button (placeholder)
  if (visitSiteBtn) {
    visitSiteBtn.addEventListener('click', function () {
      // TODO: Add website URL
      console.log('Visit Our Site clicked');
      alert('Website coming soon!');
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
