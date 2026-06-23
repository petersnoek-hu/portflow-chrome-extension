// Luister naar network requests op de achtergrond.
// Dit is veel betrouwbaarder dan het proberen te patchen van window.fetch.
chrome.webRequest.onSendHeaders.addListener(
  function(details) {
    if (details.requestHeaders) {
      for (let header of details.requestHeaders) {
        if (header.name.toLowerCase() === 'authorization' && header.value.startsWith('Bearer ')) {
          console.log("[Portflow Ext] Bearer token onderschept via webRequest API!");
          const token = header.value.slice(7);

          chrome.storage.local.set({ portflow_token: { token, timestamp: Date.now() } });
          try { chrome.storage.session.set({ portflow_token: { token, timestamp: Date.now() } }); } catch(e) {}
          break;
        }
      }
    }
  },
  { urls: ["*://*.portflow.io/*", "*://*.hu.nl/*", "*://*.drieam.app/*"] },
  ["requestHeaders"]
);
