import { db } from "./firebase.js";

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "SET_PROFILE") {
        const profileData = {
            active: true,
            usedBy: msg.usedBy || "unknown",
            lastActiveAt: Date.now()
        };

        // First, set all profiles to inactive
        db.get("profiles").then(profiles => {
            const updates = {};
            
            // Deactivate all profiles
            if (profiles) {
                Object.keys(profiles).forEach(key => {
                    updates[`profiles/${key}/active`] = false;
                });
            }
            
            // Activate the selected profile
            updates[`profiles/${msg.profile}`] = profileData;
            
            // Apply all updates
            return Promise.all(
                Object.keys(updates).map(path => 
                    db.update(path.includes('/') ? path.split('/')[0] : path, 
                              path.includes('/') ? { [path.split('/').slice(1).join('/')]: updates[path] } : updates[path])
                )
            );
        }).then(() => {
            sendResponse({ ok: true });
        }).catch(err => {
            console.error("Firebase error:", err);
            sendResponse({ ok: false, error: err.message });
        });

        return true; // Keep message channel open for async response
    }

    if (msg.action === "GET_PROFILES") {
        db.get("profiles").then(profiles => {
            sendResponse({ ok: true, profiles: profiles || {} });
        }).catch(err => {
            console.error("Firebase error:", err);
            sendResponse({ ok: false, error: err.message });
        });

        return true;
    }

    if (msg.action === "LISTEN_PROFILES") {
        // Start listening to profile changes
        const eventSource = db.listen("profiles", (data, path) => {
            // Broadcast changes to all tabs
            chrome.tabs.query({}, (tabs) => {
                tabs.forEach(tab => {
                    chrome.tabs.sendMessage(tab.id, {
                        action: "PROFILES_UPDATED",
                        profiles: data
                    }).catch(() => {
                        // Ignore errors for tabs that don't have content script
                    });
                });
            });
        });

        // Store the event source reference
        chrome.storage.local.set({ eventSourceActive: true });

        sendResponse({ ok: true });
        return true;
    }
});

// Initialize profiles structure if it doesn't exist
db.get("profiles").then(profiles => {
    if (!profiles) {
        const initialProfiles = {
            A: { active: false, lastActiveAt: null, usedBy: null },
            B: { active: false, lastActiveAt: null, usedBy: null },
            C: { active: false, lastActiveAt: null, usedBy: null },
            D: { active: false, lastActiveAt: null, usedBy: null },
            E: { active: false, lastActiveAt: null, usedBy: null }
        };
        return db.set("profiles", initialProfiles);
    }
}).catch(err => {
    console.error("Failed to initialize profiles:", err);
});