// Blur Ads on LinkedIn Content Script
class LinkedInAdBlocker {
  constructor() {
    this.observer = null;
    this.blurredElements = new Set();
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
    this.currentPage = this.detectCurrentPage();
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.start());
    } else {
      this.start();
    }
  }

  async start() {
    // Load settings from storage
    await this.loadSettings();
    
    // Check if extension should run on current page
    if (!this.shouldRunOnCurrentPage()) {
      console.log('Blur Ads on LinkedIn: Not enabled for', this.currentPage);
      return;
    }
    
    // Set active flag
    window.linkedinAdBlockerActive = true;
    
    // Ensure dynamic blur intensity style is applied early
    this.updateBlurIntensity();

    // Initial scan if enabled
    if (this.settings.enabled) {
      this.blurPromotedContent();
    }
    
    // Schedule follow-up scans to catch late/hydrated content (reduced frequency)
    if (this.settings.enabled) {
      [500, 2000].forEach(delay => {
        setTimeout(() => this.blurPromotedContent(), delay);
      });
    }
    
    // Set up mutation observer for dynamic content
    this.setupObserver();
    
    // Set up message listener
    this.setupMessageListener();
    
    console.log('Blur Ads on LinkedIn: Started on', this.currentPage);
  }

  async loadSettings() {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ type: 'getSettings' }, (response) => {
          if (chrome.runtime.lastError) {
            console.log('Blur Ads on LinkedIn: Could not connect to background script, using defaults');
            resolve();
            return;
          }
          if (response) {
            this.settings = response;
          }
          resolve();
        });
      } catch (error) {
        console.log('Blur Ads on LinkedIn: Error loading settings, using defaults:', error);
        resolve();
      }
    });
  }

  detectCurrentPage() {
    const path = window.location.pathname.toLowerCase();
    
    if (path.includes('/jobs')) return 'jobs';
    if (path.includes('/feed')) return 'feed';
    if (path.includes('/messaging')) return 'messages';
    if (path.includes('/mynetwork')) return 'mynetwork';
    if (path.includes('/notifications')) return 'notifications';
    if (path.includes('/in/') || path.includes('/profile')) return 'profile';
    
    return 'other';
  }

  shouldRunOnCurrentPage() {
    if (!this.settings.enabled) return false;
    
    const page = this.currentPage;
    return this.settings.activePages && this.settings.activePages[page] === true;
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      switch (message.type) {
        case 'settingsUpdated':
          this.settings = message.settings;
          this.currentPage = this.detectCurrentPage();
          
          // Check if should run on current page
          if (!this.shouldRunOnCurrentPage()) {
            this.unblurAll();
            return;
          }
          
          this.updateBlurIntensity();
          if (this.settings.enabled) {
            this.blurPromotedContent();
          } else {
            this.unblurAll();
          }
          break;
        case 'toggleEnabled':
          this.settings.enabled = message.enabled;
          if (this.settings.enabled && this.shouldRunOnCurrentPage()) {
            this.blurPromotedContent();
          } else {
            this.unblurAll();
          }
          break;
        case 'rescan':
          // Update current page on navigation
          this.currentPage = this.detectCurrentPage();
          
          // Rescan on navigation events from background
          if (this.settings.enabled && this.shouldRunOnCurrentPage()) {
            this.blurPromotedContent();
          }
          break;
        case 'getStats':
          sendResponse({ blockedCount: this.blockedCount });
          break;
      }
    });
  }

  updateBlurIntensity() {
    const style = document.getElementById('linkedin-adblock-dynamic-style');
    if (style) {
      style.remove();
    }
    
    const newStyle = document.createElement('style');
    newStyle.id = 'linkedin-adblock-dynamic-style';
    newStyle.textContent = `
      .linkedin-adblock-blurred {
        filter: blur(${this.settings.blurIntensity}px) !important;
      }
    `;
    document.head.appendChild(newStyle);
  }

  unblurAll() {
    this.blurredElements.forEach(element => {
      element.classList.remove('linkedin-adblock-blurred');
      const indicator = element.querySelector('.linkedin-adblock-indicator');
      if (indicator) {
        indicator.remove();
      }
    });
    this.blurredElements.clear();
    this.blockedCount = 0;
    this.updateStats();
  }

  blurPromotedContent() {
    const selectors = [
      // Job cards with promoted labels
      '[data-test-job-card]',
      '[data-job-id]',
      '.job-card-container',
      '.jobs-search-results__list-item',
      '.scaffold-layout__list-item',
      
      // Feed posts
      '[data-urn*="activity"]',
      '.feed-shared-update-v2',
      '.feed-shared-article',
      
      // General containers that might contain ads
      '[data-ad]',
      '.ad-banner',
      '.sponsored-content',
      
      // Right rail ads
      '.ad-banner-container',
      '.right-rail',
      
      // Other potential ad containers
      '.artdeco-card',
      '.pv-profile-section'
    ];

    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => this.checkAndBlurElement(element));
    });
  }

  checkAndBlurElement(element) {
    if (!element || this.blurredElements.has(element)) {
      return;
    }

    const textContent = element.textContent?.toLowerCase() || '';
    const innerHTML = element.innerHTML?.toLowerCase() || '';
    
    // Use keywords from settings
    const promotedKeywords = this.settings.keywords;

    // Check for promoted keywords
    const hasPromotedKeyword = promotedKeywords.some(keyword => 
      textContent.includes(keyword) || innerHTML.includes(keyword)
    );

    // Check for specific LinkedIn promoted indicators
    const hasPromotedIndicator = 
      element.querySelector('.job-card__promoted-label') ||
      element.querySelector('[data-test="job-promoted-label"]') ||
      element.querySelector('.jobs-premium-upsell') ||
      element.querySelector('.job-card__easy-apply-badge') ||
      element.querySelector('.feed-shared-actor__sub-description')?.textContent?.includes('Promoted') ||
      element.querySelector('.update-components-actor__sub-description')?.textContent?.includes('Promoted');

    // Check for ad-specific attributes
    const hasAdAttributes = 
      element.hasAttribute('data-ad') ||
      element.hasAttribute('data-sponsored') ||
      element.classList.contains('ad-banner') ||
      element.classList.contains('sponsored-content');

    if (hasPromotedKeyword || hasPromotedIndicator || hasAdAttributes) {
      this.blurElement(element);
    }
  }

  blurElement(element) {
    if (this.blurredElements.has(element)) {
      return;
    }

    element.classList.add('linkedin-adblock-blurred');
    this.blurredElements.add(element);
    this.blockedCount++;
    
    // Add indicator if enabled
    if (this.settings.showIndicators) {
      const indicator = document.createElement('div');
      indicator.className = 'linkedin-adblock-indicator';
      indicator.textContent = '🚫 Promoted Content Hidden';
      
      // Make the parent position relative if it's not already positioned
      const computedStyle = window.getComputedStyle(element);
      if (computedStyle.position === 'static') {
        element.style.position = 'relative';
      }

      element.appendChild(indicator);

      // Show indicator on hover
      element.addEventListener('mouseenter', () => {
        indicator.style.opacity = '1';
      });

      element.addEventListener('mouseleave', () => {
        indicator.style.opacity = '0';
      });
    }

    // Update stats
    this.updateStats();

    console.log('Blur Ads on LinkedIn: Blurred promoted content', element);
  }

  updateStats() {
    // Send stats to background script
    try {
      chrome.runtime.sendMessage({
        type: 'adBlocked',
        count: this.blockedCount
      }, (response) => {
        if (chrome.runtime.lastError) {
          // Background script not available, that's ok
          console.log('Blur Ads on LinkedIn: Background script not available for stats update');
        }
      });
    } catch (error) {
      console.log('Blur Ads on LinkedIn: Could not send stats to background:', error);
    }
  }

  setupObserver() {
    // Disconnect existing observer
    if (this.observer) {
      this.observer.disconnect();
    }

    // Create new observer
    this.observer = new MutationObserver((mutations) => {
      let shouldScan = false;
      
      mutations.forEach((mutation) => {
        // Check for added nodes
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              shouldScan = true;
            }
          });
        }
        
        // Check for attribute changes that might indicate new content
        if (mutation.type === 'attributes' && 
            (mutation.attributeName === 'class' || 
             mutation.attributeName === 'data-urn' ||
             mutation.attributeName === 'data-job-id')) {
          shouldScan = true;
        }
      });

      if (shouldScan) {
        // Debounce the scan to avoid excessive processing (increased from 100ms to 300ms)
        clearTimeout(this.scanTimeout);
        this.scanTimeout = setTimeout(() => {
          if (this.settings.enabled && this.shouldRunOnCurrentPage()) {
            this.blurPromotedContent();
          }
        }, 300);
      }
    });

    // Start observing
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'data-urn', 'data-job-id', 'data-ad']
    });
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    
    // Remove all blur effects
    this.blurredElements.forEach(element => {
      element.classList.remove('linkedin-adblock-blurred');
      const indicator = element.querySelector('.linkedin-adblock-indicator');
      if (indicator) {
        indicator.remove();
      }
    });
    
    this.blurredElements.clear();
    console.log('Blur Ads on LinkedIn: Destroyed');
  }
}

// Initialize the ad blocker
let adBlocker = null;

// Start when page loads
if (window.location.hostname.includes('linkedin.com')) {
  adBlocker = new LinkedInAdBlocker();
}

// Handle navigation changes (SPA) - robust body-safe observer
let currentUrl = location.href;
const urlObserver = new MutationObserver(() => {
  if (location.href !== currentUrl) {
    currentUrl = location.href;
    
    // Restart the ad blocker for new page
    if (adBlocker) {
      adBlocker.destroy();
    }
    
    setTimeout(() => {
      if (adBlocker) {
        adBlocker.currentPage = adBlocker.detectCurrentPage();
        if (adBlocker.shouldRunOnCurrentPage()) {
          adBlocker.start();
        }
      } else {
        adBlocker = new LinkedInAdBlocker();
      }
    }, 300);
  }
});

function startUrlObserverWhenReady() {
  if (document.body) {
    try {
      urlObserver.observe(document.body, { childList: true, subtree: true });
    } catch (e) {
      // no-op
    }
  } else {
    document.addEventListener('DOMContentLoaded', startUrlObserverWhenReady, { once: true });
  }
}

startUrlObserverWhenReady();

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  if (adBlocker) {
    adBlocker.destroy();
  }
  urlObserver.disconnect();
});
