# Blur Ads on LinkedIn (Unofficial)

[English](README.md) | [中文](README.zh.md)

> Visual helper that softly blurs sponsored items on LinkedIn. It does **not** bypass LinkedIn’s advertising systems.

## Features

- 🚫 **Visual Blur for Promotions**: Detects promoted job cards, feed updates, and banner units, then applies a blur overlay to reduce distraction.
- 🎚️ **Adjustable Intensity**: Change the blur strength (2-15px) directly from the popup.
- 🔄 **Real-time Updates**: Mutation observers keep newly loaded content blurred as the LinkedIn SPA updates.
- 🧭 **LinkedIn Surfaces Covered**: Runs on feed, jobs, messaging, My Network, notifications, profiles, and other LinkedIn pages when enabled.
- 📴 **Quick Toggle**: Turn the blur effect on or off at any time from the popup.

## Unofficial & Privacy Notice

- Unofficial project — not created, endorsed, or supported by LinkedIn.
- Operates only on LinkedIn domains you visit.
- Processes everything locally; no personal data is collected or transmitted.
- Settings are stored in your own Chrome sync storage.
- Please follow LinkedIn’s Terms of Service while using this visual tool.

The same notice appears inside the extension. Open the popup and choose **Help & Legal** to read it anytime.

## Keywords Detected

By default the extension looks for these keywords:

- **English**: promoted, sponsored, advertisement, ads by
- **Chinese**: 广告, 推广, 赞助

To support additional languages or phrases, update the `keywords` array in `content.js` (and matching defaults in `background.js` and `popup.js`) before loading the unpacked extension.

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension will be installed and ready to use

### From Chrome Web Store

*Coming soon...*

## Usage

1. **Install the extension** following the instructions above
2. **Navigate to LinkedIn** – the extension automatically activates on LinkedIn pages
3. **Use the popup**:
   - Toggle the blur effect on/off
   - Adjust blur intensity (2-15px)
   - Open Help & Legal or GitHub quick links

## Extension Structure

```
linkedin_adblock/
├── manifest.json          # Extension configuration
├── content.js             # Main content script for detection + blur
├── background.js          # Service worker for extension management
├── styles.css             # CSS for blur effects and styling
├── popup.html             # Extension popup interface
├── popup.css              # Popup styling
├── popup.js               # Popup functionality
├── help.html              # In-extension Help & Legal page
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── icon.svg
└── README.md              # This file
```

## How It Works

1. **Content Detection**: The extension scans LinkedIn pages for promoted content using:
   - Text analysis for the configured promotional keywords
   - DOM attribute checks for ad-specific markers
   - LinkedIn-specific selectors for job cards and feed posts

2. **Blur Application**: When promotional content is detected:
   - A blur filter is applied with the intensity you've chosen
   - An optional indicator can be shown when the `showIndicators` setting is manually enabled
   - Hovering temporarily reduces the blur so you can preview the hidden content

3. **Dynamic Updates**: The extension uses mutation observers to:
   - Detect newly loaded content (infinite scroll, SPA navigation)
   - Process dynamic content updates
   - Maintain consistent visual filtering across page changes

## Advanced Configuration

Settings are stored in Chrome sync storage. Developers can manually adjust values such as `showIndicators`, `activePages`, or custom keyword lists by editing the stored settings (e.g., via the background console) and reloading the extension.

## Development

1. Make your changes to the source files
2. Reload the extension in `chrome://extensions/`
3. Test on LinkedIn pages
4. Submit a pull request

### Testing

- Test on different LinkedIn pages (jobs, feed, profiles)
- Verify functionality with different languages
- Check performance with large pages
- Test settings persistence across browser sessions

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

Blur Ads on LinkedIn is an unofficial visual helper and is not affiliated with LinkedIn. Use it responsibly and in accordance with LinkedIn's Terms of Service.
