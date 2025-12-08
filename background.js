import { db } from "./firebase.js";

// Track active Netflix tabs
const activeNetflixTabs = new Map(); // tabId -> profileId

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "SET_PROFILE") {
        const profileData = {
            active: true,
            usedBy: msg.usedBy || "unknown",
            lastActiveAt: Date.now(),
            tabId: sender.tab?.id || null
        };

        // Check if profile is already in use
        db.get("profiles").then(profiles => {
            const targetProfile = profiles?.[msg.profile];
            
            // If profile is active and not by this tab, reject
            if (targetProfile?.active && targetProfile.tabId !== sender.tab?.id) {
                sendResponse({ 
                    ok: false, 
                    error: "Profile is currently in use by someone else" 
                });
                return;
            }

            // Deactivate all profiles first
            const updates = {};
            if (profiles) {
                Object.keys(profiles).forEach(key => {
                    updates[`profiles/${key}/active`] = false;
                });
            }
            
            // Activate the selected profile
            updates[`profiles/${msg.profile}`] = profileData;
            
            // Apply updates
            return db.update("profiles", {
                [msg.profile]: profileData,
                ...Object.keys(profiles || {}).reduce((acc, key) => {
                    if (key !== msg.profile) {
                        acc[key] = { ...profiles[key], active: false };
                    }
                    return acc;
                }, {})
            });
        }).then(() => {
            // Track this tab
            if (sender.tab?.id) {
                activeNetflixTabs.set(sender.tab.id, msg.profile);
            }
            sendResponse({ ok: true });
        }).catch(err => {
            console.error("Firebase error:", err);
            sendResponse({ ok: false, error: err.message });
        });

        return true;
    }

    if (msg.action === "RELEASE_PROFILE") {
        const profileId = msg.profile;
        
        db.get(`profiles/${profileId}`).then(profile => {
            if (profile && profile.active) {
                return db.update(`profiles/${profileId}`, {
                    active: false,
                    lastActiveAt: Date.now()
                });
            }
        }).then(() => {
            // Remove from tracking
            if (msg.tabId) {
                activeNetflixTabs.delete(msg.tabId);
            }
            sendResponse({ ok: true });
        }).catch(err => {
            console.error("Firebase error:", err);
            sendResponse({ ok: false, error: err.message });
        });

        return true;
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

    if (msg.action === "LOGOUT_AND_CLOSE") {
        const profileId = msg.profile;
        
        // Release profile
        db.get(`profiles/${profileId}`).then(profile => {
            if (profile && profile.active) {
                return db.update(`profiles/${profileId}`, {
                    active: false,
                    lastActiveAt: Date.now()
                });
            }
        }).then(() => {
            // Find and close Netflix tabs
            chrome.tabs.query({ url: "https://www.netflix.com/*" }, (tabs) => {
                tabs.forEach(tab => {
                    chrome.tabs.remove(tab.id);
                });
            });
            sendResponse({ ok: true });
        }).catch(err => {
            console.error("Error:", err);
            sendResponse({ ok: false, error: err.message });
        });

        return true;
    }
});

// Monitor tab closures - auto release profile
chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
    if (activeNetflixTabs.has(tabId)) {
        const profileId = activeNetflixTabs.get(tabId);
        
        // Release the profile
        db.update(`profiles/${profileId}`, {
            active: false,
            lastActiveAt: Date.now()
        }).then(() => {
            console.log(`Auto-released profile ${profileId} from closed tab`);
            activeNetflixTabs.delete(tabId);
        }).catch(err => {
            console.error("Error releasing profile:", err);
        });
    }
});

// Monitor tab updates - detect Netflix navigation away
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.url && activeNetflixTabs.has(tabId)) {
        // If navigated away from Netflix, release profile
        if (!changeInfo.url.includes("netflix.com")) {
            const profileId = activeNetflixTabs.get(tabId);
            
            db.update(`profiles/${profileId}`, {
                active: false,
                lastActiveAt: Date.now()
            }).then(() => {
                console.log(`Auto-released profile ${profileId} - navigated away from Netflix`);
                activeNetflixTabs.delete(tabId);
            }).catch(err => {
                console.error("Error releasing profile:", err);
            });
        }
    }
});

// Initialize profiles structure if it doesn't exist
db.get("profiles").then(profiles => {
    if (!profiles) {
        const initialProfiles = {
            A: { active: false, lastActiveAt: null, usedBy: null, tabId: null },
            B: { active: false, lastActiveAt: null, usedBy: null, tabId: null },
            C: { active: false, lastActiveAt: null, usedBy: null, tabId: null },
            D: { active: false, lastActiveAt: null, usedBy: null, tabId: null },
            E: { active: false, lastActiveAt: null, usedBy: null, tabId: null }
        };
        return db.set("profiles", initialProfiles);
    }
}).catch(err => {
    console.error("Failed to initialize profiles:", err);
});