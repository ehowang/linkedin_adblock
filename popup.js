// Blur Ads on LinkedIn Popup Script

class PopupController {
  constructor() {
    this.settings = {};
    this.blockedCount = 0;
    this.init();
  }

  async init() {
    // Load current settings
    await this.loadSettings();
    
    // Setup event listeners
    this.setupEventListeners();
    
    // Update UI
    this.updateUI();
    
    console.log('Blur Ads on LinkedIn Popup: Initialized');
  }

  async loadSettings() {
    return new Promise((resolve) => {
      if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.get([
          'enabled',
          'blurIntensity',
          'showIndicators',
          'activePages',
          'keywords',
          'blockedCount'
        ], (result) => {
          if (chrome.runtime.lastError) {
            console.log('Storage error:', chrome.runtime.lastError);
            this.useDefaultSettings();
          } else {
            this.settings = {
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
            };
            this.blockedCount = result.blockedCount || 0;
          }
          resolve();
        });
      } else {
        this.useDefaultSettings();
        resolve();
      }
    });
  }

  useDefaultSettings() {
    this.settings = {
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
    };
    this.blockedCount = 0;
  }

  async saveSettings() {
    return new Promise((resolve) => {
      if (chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.set(this.settings, () => {
          if (chrome.runtime.lastError) {
            console.log('Save error:', chrome.runtime.lastError);
          } else {
            // Notify content scripts about settings change
            chrome.tabs.query({ url: '*://*.linkedin.com/*' }, (tabs) => {
              tabs.forEach(tab => {
                chrome.tabs.sendMessage(tab.id, {
                  type: 'settingsUpdated',
                  settings: this.settings
                }).catch(err => {
                  console.log('Could not notify tab:', err);
                });
              });
            });
          }
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  setupEventListeners() {
    try {
      // Enable/disable toggle
      const enabledToggle = document.getElementById('enabledToggle');
      if (enabledToggle) {
        enabledToggle.addEventListener('change', async (e) => {
          this.settings.enabled = e.target.checked;
          await this.saveSettings();
          this.updateUI();
        });
      }

      // Blur intensity slider
      const blurIntensity = document.getElementById('blurIntensity');
      const blurValue = document.getElementById('blurValue');
      if (blurIntensity && blurValue) {
        blurIntensity.addEventListener('input', async (e) => {
          this.settings.blurIntensity = parseInt(e.target.value);
          blurValue.textContent = `${this.settings.blurIntensity}px`;
          await this.saveSettings();
        });
      }

      // Report issue
      const reportIssue = document.getElementById('reportIssue');
      if (reportIssue) {
        reportIssue.addEventListener('click', () => {
          chrome.tabs.create({
            url: 'https://github.com/yourusername/linkedin-adblock/issues/new'
          });
        });
      }

      // Help & Legal page
      const helpLegal = document.getElementById('helpLegal');
      if (helpLegal) {
        helpLegal.addEventListener('click', (e) => {
          e.preventDefault();
          chrome.tabs.create({
            url: chrome.runtime.getURL('help.html')
          });
        });
      }

      const githubLink = document.getElementById('githubLink');
      if (githubLink) {
        githubLink.addEventListener('click', (e) => {
          e.preventDefault();
          chrome.tabs.create({
            url: 'https://github.com/yourusername/linkedin-adblock'
          });
        });
      }
    } catch (error) {
      console.error('Blur Ads on LinkedIn: Error setting up event listeners:', error);
    }
  }

  updateUI() {
    try {
      // Update enabled/disabled state
      const container = document.querySelector('.popup-container');
      const statusDot = document.getElementById('statusDot');
      const statusText = document.getElementById('statusText');
      const enabledToggle = document.getElementById('enabledToggle');

      if (enabledToggle) {
        enabledToggle.checked = this.settings.enabled;
      }

      if (this.settings.enabled) {
        if (container) container.classList.remove('disabled');
        if (statusDot) statusDot.classList.remove('disabled');
        if (statusText) {
          statusText.classList.remove('disabled');
          statusText.textContent = 'Active';
        }
      } else {
        if (container) container.classList.add('disabled');
        if (statusDot) statusDot.classList.add('disabled');
        if (statusText) {
          statusText.classList.add('disabled');
          statusText.textContent = 'Disabled';
        }
      }

      // Update blur intensity
      const blurIntensity = document.getElementById('blurIntensity');
      const blurValue = document.getElementById('blurValue');
      if (blurIntensity && blurValue) {
        blurIntensity.value = this.settings.blurIntensity;
        blurValue.textContent = `${this.settings.blurIntensity}px`;
      }

    } catch (error) {
      console.error('Blur Ads on LinkedIn: Error updating UI:', error);
    }
  }

}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'statsUpdated':
      document.getElementById('blockedCount').textContent = message.count || 0;
      break;
  }
});
