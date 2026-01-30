// ChatGPT Timestamps Extension
// Displays conversation and message creation times

(function() {
  'use strict';

  let messageTimestamps = [];

  // Listen for timestamp data from the injected fetch interceptor
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'GPT_TIMESTAMP_DATA') {
      console.log('GPT Timestamps: Received data', event.data);

      // Display conversation timestamp
      if (event.data.createTime) {
        displayConversationTimestamp(event.data.createTime);
      }

      // Store and display message timestamps - only if we got actual data
      if (event.data.messages && event.data.messages.length > 0) {
        messageTimestamps = event.data.messages;
        console.log('GPT Timestamps: Stored', messageTimestamps.length, 'timestamps');
        setTimeout(addMessageTimestamps, 500);
        setTimeout(addMessageTimestamps, 1500);
        setTimeout(addMessageTimestamps, 3000);
      }
    }
  });

  function formatTime(unixTimestamp) {
    const date = new Date(unixTimestamp * 1000);
    return date.toLocaleString(undefined, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatTimeShort(unixTimestamp) {
    const date = new Date(unixTimestamp * 1000);
    return date.toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function displayConversationTimestamp(unixTimestamp) {
    const existing = document.getElementById('gpt-timestamp-display');
    if (existing) existing.remove();

    const formatted = formatTime(unixTimestamp);
    const container = document.createElement('div');
    container.id = 'gpt-timestamp-display';
    container.innerHTML = `
      <span class="gpt-ts-label">Created:</span>
      <span class="gpt-ts-time">${formatted}</span>
    `;

    const tryInsert = () => {
      if (document.getElementById('gpt-timestamp-display')) return true;
      if (document.body) {
        document.body.appendChild(container);
        return true;
      }
      return false;
    };

    if (!tryInsert()) {
      setTimeout(tryInsert, 500);
    }
  }

  function addMessageTimestamps() {
    // Find all message containers - ChatGPT uses data-message-author-role attribute
    const messages = document.querySelectorAll('[data-message-author-role]');

    console.log('GPT Timestamps: Found', messages.length, 'messages,', messageTimestamps.length, 'timestamps');

    let timestampIndex = 0;
    messages.forEach((msgEl) => {
      // Skip if already has timestamp
      if (msgEl.querySelector('.gpt-msg-timestamp')) return;

      const role = msgEl.getAttribute('data-message-author-role');
      if (role !== 'user' && role !== 'assistant') return;

      // Find matching timestamp
      while (timestampIndex < messageTimestamps.length &&
             messageTimestamps[timestampIndex].role !== role) {
        timestampIndex++;
      }

      if (timestampIndex < messageTimestamps.length) {
        const ts = messageTimestamps[timestampIndex];
        const timeStr = formatTimeShort(ts.createTime);

        const badge = document.createElement('div');
        badge.className = 'gpt-msg-timestamp';
        badge.textContent = timeStr;

        // Insert at the end of the message
        msgEl.appendChild(badge);

        timestampIndex++;
      }
    });
  }

  // Watch for DOM changes to add timestamps to new messages
  const startObserver = () => {
    if (!document.body) {
      setTimeout(startObserver, 100);
      return;
    }

    let lastUrl = location.href;
    const observer = new MutationObserver(() => {
      // Check for URL change
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        messageTimestamps = [];
        document.querySelectorAll('.gpt-msg-timestamp').forEach(el => el.remove());
        const existing = document.getElementById('gpt-timestamp-display');
        if (existing) existing.remove();
      }

      // Add timestamps to any new messages
      if (messageTimestamps.length > 0) {
        addMessageTimestamps();
      }
    });

    observer.observe(document.body, { subtree: true, childList: true });
  };

  startObserver();

})();
