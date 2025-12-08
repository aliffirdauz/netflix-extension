import { db } from "./firebase.js";

let currentProfiles = {};
let updateInterval = null;

// Load current profiles when popup opens
async function loadProfiles() {
    try {
        const profiles = await db.get("profiles");
        currentProfiles = profiles || {};
        console.log("Current profiles:", currentProfiles);

        // Find the active profile
        const activeProfile = Object.keys(currentProfiles).find(
            key => currentProfiles[key].active
        );

        if (activeProfile) {
            document.getElementById("profileSelect").value = activeProfile;
        }

        // Show profile status
        displayProfileStatus();
    } catch (error) {
        console.error("Error loading profiles:", error);
    }
}

// Display profile status in the popup
function displayProfileStatus() {
    const statusDiv = document.getElementById("profileStatus");
    if (!statusDiv) return;

    let html = "<h4>Profile Status:</h4>";
    
    const activeCount = Object.values(currentProfiles).filter(p => p.active).length;
    const maxDevices = 4;
    
    html += `<div style="margin-bottom: 12px; padding: 8px; background: ${activeCount >= maxDevices ? '#ff4444' : '#4CAF50'}22; border-radius: 6px; text-align: center;">
        <strong>${activeCount}/${maxDevices} devices active</strong>
        ${activeCount >= maxDevices ? '<br><span style="color: #ff4444;">⚠️ MAX REACHED!</span>' : ''}
    </div>`;

    Object.keys(currentProfiles).forEach(key => {
        const profile = currentProfiles[key];
        const status = profile.active ? "🟢 Active" : "⚪ Inactive";
        const user = profile.usedBy || "nobody";
        const time = profile.lastActiveAt 
            ? new Date(profile.lastActiveAt).toLocaleString('id-ID', { 
                hour: '2-digit', 
                minute: '2-digit',
                day: '2-digit',
                month: 'short'
              })
            : "Never";
        
        html += `<div style="
            margin: 8px 0; 
            font-size: 12px; 
            padding: 8px; 
            background: ${profile.active ? '#e5091422' : '#2f2f2f'};
            border-radius: 6px;
            border-left: 3px solid ${profile.active ? '#e50914' : '#666'};
        ">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong style="font-size: 14px;">Profile ${key}</strong>
                <span>${status}</span>
            </div>
            <div style="color: #999; font-size: 11px; margin-top: 4px;">
                User: ${user} | Last: ${time}
            </div>
        </div>`;
    });

    statusDiv.innerHTML = html;
}

// Save profile button
document.getElementById("saveBtn").addEventListener("click", async () => {
    const p = document.getElementById("profileSelect").value;
    const saveBtn = document.getElementById("saveBtn");
    
    // Check if max devices reached
    const activeCount = Object.values(currentProfiles).filter(prof => prof.active).length;
    if (activeCount >= 4) {
        alert("⚠️ Maximum 4 devices reached! Please wait for someone to logout.");
        return;
    }
    
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {
        const response = await new Promise((resolve) => {
            chrome.runtime.sendMessage(
                { action: "SET_PROFILE", profile: p, usedBy: "popup-user" },
                resolve
            );
        });

        if (response && response.ok) {
            alert("✅ Profile saved successfully!\nDon't forget to logout when done.");
            await loadProfiles();
        } else {
            alert("❌ Error: " + (response?.error || "Unknown error"));
        }
    } catch (error) {
        alert("❌ Error: " + error.message);
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Profile";
    }
});

// Logout button
document.getElementById("logoutBtn").addEventListener("click", async () => {
    const p = document.getElementById("profileSelect").value;
    const logoutBtn = document.getElementById("logoutBtn");
    
    // Check if this profile is actually active
    if (!currentProfiles[p]?.active) {
        alert("⚠️ This profile is not currently active.");
        return;
    }
    
    const confirmLogout = confirm(
        `🚪 Logout from Profile ${p}?\n\nThis will:\n✅ Release the profile\n✅ Close all Netflix tabs\n\nContinue?`
    );
    
    if (!confirmLogout) return;
    
    logoutBtn.disabled = true;
    logoutBtn.textContent = "Logging out...";

    try {
        const response = await new Promise((resolve) => {
            chrome.runtime.sendMessage(
                { action: "LOGOUT_AND_CLOSE", profile: p },
                resolve
            );
        });

        if (response && response.ok) {
            alert("✅ Logged out successfully!\nAll Netflix tabs closed.");
            await loadProfiles();
        } else {
            alert("❌ Error: " + (response?.error || "Unknown error"));
        }
    } catch (error) {
        alert("❌ Error: " + error.message);
    } finally {
        logoutBtn.disabled = false;
        logoutBtn.textContent = "Logout & Close Netflix";
    }
});

// Refresh button
document.getElementById("refreshBtn").addEventListener("click", () => {
    loadProfiles();
});

// Auto-refresh every 3 seconds
updateInterval = setInterval(() => {
    loadProfiles();
}, 3000);

// Load profiles on popup open
loadProfiles();

// Listen for real-time updates via EventSource
const eventSource = new EventSource(
    "https://netflix-presence-system-default-rtdb.asia-southeast1.firebasedatabase.app/profiles.json"
);

eventSource.addEventListener('put', (event) => {
    const data = JSON.parse(event.data);
    if (data.data) {
        currentProfiles = data.data;
        displayProfileStatus();
    }
});

eventSource.addEventListener('patch', (event) => {
    const data = JSON.parse(event.data);
    if (data.data) {
        Object.assign(currentProfiles, data.data);
        displayProfileStatus();
    }
});

// Cleanup on popup close
window.addEventListener('unload', () => {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    eventSource.close();
});