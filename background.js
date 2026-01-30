// Background service worker
// Injects fetch interceptor into page's MAIN world to bypass CSP

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && tab.url?.includes('chatgpt.com')) {
    chrome.scripting.executeScript({
      target: { tabId },
      world: 'MAIN',
      func: injectFetchInterceptor
    }).catch(() => {});
  }
});

function injectFetchInterceptor() {
  if (window.__gptTimestampInjected) return;
  window.__gptTimestampInjected = true;

  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const response = await originalFetch.apply(this, args);
    const url = args[0]?.url || args[0];

    if (typeof url === 'string' && url.includes('/backend-api/conversation/') && !url.includes('gen_title')) {
      try {
        const clone = response.clone();
        const data = await clone.json();

        // Extract conversation create_time
        const conversationTime = data.create_time;

        // Extract all message timestamps
        const messageTimestamps = [];
        if (data.mapping) {
          for (const [id, node] of Object.entries(data.mapping)) {
            const msg = node.message;
            if (msg && msg.create_time && msg.author?.role &&
                (msg.author.role === 'user' || msg.author.role === 'assistant') &&
                !msg.metadata?.is_visually_hidden_from_conversation) {
              messageTimestamps.push({
                id: msg.id,
                role: msg.author.role,
                createTime: msg.create_time
              });
            }
          }
          // Sort by create_time
          messageTimestamps.sort((a, b) => a.createTime - b.createTime);
        }

        window.postMessage({
          type: 'GPT_TIMESTAMP_DATA',
          createTime: conversationTime,
          messages: messageTimestamps
        }, '*');
      } catch (e) {}
    }
    return response;
  };
}
