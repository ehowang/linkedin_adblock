// Blur Ads on LinkedIn Background Script (Service Worker)

// Wait for Chrome APIs to be ready
function waitForChromeAPIs() {
  return new Promise((resolve) => {
    if (chrome && chrome.storage && chrome.storage.sync) {
      resolve();
    } else {
      setTimeout(() => {
        waitForChromeAPIs().then(resolve);
      }, 100);
    }
  });
}

// Extension installation/update handler
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Blur Ads on LinkedIn installed/updated:', details.reason);
  
  if (details.reason === 'install') {
    // Wait for APIs to be ready, then set default settings
    try {
      await waitForChromeAPIs();
      chrome.storage.sync.set({
        enabled: true,
        blurIntensity: 8,
        showIndicators: false,
        activePages: {
          jobs: true,
          feed: true,
          messages: true,
          mynetwork: true,
          notifications: true,
          profile: true,
          other: true
        },
        keywords: [
          'promoted',
          'sponsored',
          'advertisement',
          'ads by',
          '广告',
          '推广',
          '赞助'
        ]
      });
      
      console.log('Blur Ads on LinkedIn: Default settings applied');
    } catch (error) {
      console.log('Blur Ads on LinkedIn: Error setting default settings:', error);
    }
  }
});

// Ensure content script acts on SPA navigations as pages change without reload
if (chrome.webNavigation && chrome.webNavigation.onHistoryStateUpdated) {
  chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
    try {
      if (details.url && details.url.includes('linkedin.com')) {
        chrome.tabs.sendMessage(details.tabId, { type: 'rescan' }).catch(() => {});
      }
    } catch (_) {}
  }, { url: [{ hostContains: 'linkedin.com' }] });
}

// Handle messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Blur Ads on LinkedIn: Received message:', message);
  
  switch (message.type) {
    case 'adBlocked':
      // Update badge to show number of blocked ads
      updateBadge(sender.tab.id, message.count);
      sendResponse({ success: true });
      break;
      
    case 'getSettings':
      // Return current settings
      if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.get(['enabled', 'blurIntensity', 'showIndicators', 'activePages', 'keywords'], (result) => {
          sendResponse({
            enabled: result.enabled !== false,
            blurIntensity: result.blurIntensity || 8,
            showIndicators: false,
            activePages: result.activePages || {
              jobs: true,
              feed: true,
              messages: true,
              mynetwork: true,
              notifications: true,
              profile: true,
              other: true
            },
            keywords: result.keywords || [
              'promoted',
              'sponsored',
              'advertisement',
              'ads by',
              '广告',
              '推广',
              '赞助'
            ]
          });
        });
        return true; // Will respond asynchronously
      } else {
        // Fallback to defaults if storage not available
        sendResponse({
          enabled: true,
          blurIntensity: 8,
          showIndicators: false,
          activePages: {
            jobs: true,
            feed: true,
            messages: true,
            mynetwork: true,
            notifications: true,
            profile: true,
            other: true
          },
          keywords: [
            'promoted',
            'sponsored',
            'advertisement',
            'ads by',
            '广告',
            '推广',
            '赞助'
          ]
        });
      }
      break;
      
    case 'updateSettings':
      // Update settings
      if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.set(message.settings, () => {
          sendResponse({ success: true });
          
          // Notify all LinkedIn tabs about settings change
          chrome.tabs.query({ url: '*://*.linkedin.com/*' }, (tabs) => {
            tabs.forEach(tab => {
              chrome.tabs.sendMessage(tab.id, {
                type: 'settingsUpdated',
                settings: message.settings
              }).catch(err => {
                console.log('Blur Ads on LinkedIn: Could not notify tab:', err);
              });
            });
          });
        });
        return true; // Will respond asynchronously
      } else {
        sendResponse({ error: 'Storage not available' });
      }
      break;
      
    default:
      sendResponse({ error: 'Unknown message type' });
  }
});

// Update extension badge (disabled - no badge counter)
function updateBadge(tabId, count) {
  if (!chrome.action) return;
  
  // Keep badge empty, just update title
  chrome.action.setBadgeText({
    tabId: tabId,
    text: ''
  });
  
  if (count > 0) {
    chrome.action.setTitle({
      tabId: tabId,
      title: `Blur Ads on LinkedIn - Active (${count} items hidden)`
    });
  } else {
    chrome.action.setTitle({
      tabId: tabId,
      title: 'Blur Ads on LinkedIn - Active'
    });
  }
}

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Toggle extension enabled/disabled state
  if (chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(['enabled'], (result) => {
      const newState = !result.enabled;
      chrome.storage.sync.set({ enabled: newState }, () => {
        console.log('Blur Ads on LinkedIn: Extension', newState ? 'enabled' : 'disabled');
        
        // Notify content script
        if (tab.url && tab.url.includes('linkedin.com')) {
          chrome.tabs.sendMessage(tab.id, {
            type: 'toggleEnabled',
            enabled: newState
          }).catch(err => {
            console.log('Blur Ads on LinkedIn: Could not notify content script:', err);
          });
        }
        
        // Update badge
        if (chrome.action) {
          if (!newState) {
            chrome.action.setBadgeText({ tabId: tab.id, text: 'OFF' });
            chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: '#888888' });
          } else {
            chrome.action.setBadgeText({ tabId: tab.id, text: '' });
          }
        }
      });
    });
  } else {
    console.log('Blur Ads on LinkedIn: Storage not available for toggle');
  }
});

// Initialize storage listener when APIs are ready
async function initializeStorageListener() {
  try {
    await waitForChromeAPIs();
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'sync') {
        console.log('Blur Ads on LinkedIn: Storage changed:', changes);
      }
    });
    console.log('Blur Ads on LinkedIn: Storage listener initialized');
  } catch (error) {
    console.log('Blur Ads on LinkedIn: Error initializing storage listener:', error);
  }
}

// Initialize the storage listener
initializeStorageListener();

console.log('Blur Ads on LinkedIn: Service worker loaded');