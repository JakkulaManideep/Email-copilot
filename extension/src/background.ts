chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set({
    apiBaseUrl: "http://localhost:4000",
    emailCopilotEnabled: true
  });
});
