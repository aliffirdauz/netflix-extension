chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "SET_PROFILE") {
        const profileData = {
            active: true,
            usedBy: msg.usedBy || "unknown",
            lastActiveAt: Date.now()
        };

        // Save to Chrome storage
        chrome.storage.local.get(['profiles'], (result) => {
            const profiles = result.profiles || {};
            
            // Set all profiles to inactive first
            Object.keys(profiles).forEach(key => {
                profiles[key].active = false;
            });
            
            // Set the selected profile as active
            profiles[msg.profile] = profileData;
            
            chrome.storage.local.set({ profiles }, () => {
                if (chrome.runtime.lastError) {
                    console.error("Storage error:", chrome.runtime.lastError);
                    sendResponse({ ok: false, error: chrome.runtime.lastError.message });
                } else {
                    sendResponse({ ok: true });
                }
            });
        });

        return true; // Keep the message channel open for async response
    }
    
    if (msg.action === "GET_PROFILES") {
        chrome.storage.local.get(['profiles'], (result) => {
            sendResponse({ ok: true, profiles: result.profiles || {} });
        });
        return true;
    }
});