import { db } from "./firebase.js";

// Load current profiles when popup opens
async function loadProfiles() {
    try {
        const profiles = await db.get("profiles");
        console.log("Current profiles:", profiles);

        // Find the active profile
        const activeProfile = Object.keys(profiles || {}).find(
            key => profiles[key].active
        );

        if (activeProfile) {
            document.getElementById("profileSelect").value = activeProfile;
        }

        // Show profile status
        displayProfileStatus(profiles);
    } catch (error) {
        console.error("Error loading profiles:", error);
    }
}

// Display profile status in the popup
function displayProfileStatus(profiles) {
    const statusDiv = document.getElementById("profileStatus");
    if (!statusDiv || !profiles) return;

    let html = "<h4>Profile Status:</h4>";
    Object.keys(profiles).forEach(key => {
        const profile = profiles[key];
        const status = profile.active ? "🟢 Active" : "⚪ Inactive";
        const user = profile.usedBy || "nobody";
        const time = profile.lastActiveAt 
            ? new Date(profile.lastActiveAt).toLocaleString() 
            : "Never";
        
        html += `<div style="margin: 5px 0; font-size: 12px;">
            <strong>${key}:</strong> ${status} | ${user} | ${time}
        </div>`;
    });

    statusDiv.innerHTML = html;
}

// Save profile button
document.getElementById("saveBtn").addEventListener("click", async () => {
    const p = document.getElementById("profileSelect").value;
    const saveBtn = document.getElementById("saveBtn");
    
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {
        const response = await new Promise((resolve) => {
            chrome.runtime.sendMessage(
                { action: "SET_PROFILE", profile: p, usedBy: "user" },
                resolve
            );
        });

        if (response && response.ok) {
            alert("✅ Profile saved successfully!");
            loadProfiles(); // Reload to show updated status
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

// Load profiles on popup open
loadProfiles();

// Listen for real-time updates
chrome.runtime.sendMessage({ action: "LISTEN_PROFILES" });