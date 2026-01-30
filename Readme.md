# ChatGPT Timestamps

A Chrome extension that displays timestamps for ChatGPT conversations and individual messages.

## Features

- Shows conversation creation date/time in the top-right corner
- Displays timestamps on each user and assistant message
- Works on both `chatgpt.com` and `chat.openai.com`
- Automatically updates when navigating between conversations

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the folder containing these files

## How It Works

The extension intercepts ChatGPT's API responses to extract timestamp metadata that isn't normally visible in the UI. A background service worker injects a fetch interceptor into the page context, which captures conversation data and passes it to the content script for display.

## Files

| File | Description |
|------|-------------|
| `manifest.json` | Extension configuration (Manifest V3) |
| `background.js` | Service worker that injects the fetch interceptor |
| `content.js` | Handles timestamp display and DOM manipulation |
| `styles.css` | Styling for timestamp badges |

## License

MIT
