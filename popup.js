document.getElementById("saveBtn").addEventListener("click", () => {
    const p = document.getElementById("profileSelect").value;

    chrome.runtime.sendMessage(
        { action: "SET_PROFILE", profile: p, usedBy: "user" },
        (res) => {
            if (res && res.ok) {
                alert("Profile saved successfully!");
            } else {
                alert("Error saving profile: " + (res?.error || "Unknown error"));
            }
        }
    );
});

// Load current profiles on popup open
chrome.runtime.sendMessage({ action: "GET_PROFILES" }, (res) => {
    if (res && res.ok) {
        console.log("Current profiles:", res.profiles);
        
        // Find the active profile
        const activeProfile = Object.keys(res.profiles || {}).find(
            key => res.profiles[key].active
        );
        
        if (activeProfile) {
            document.getElementById("profileSelect").value = activeProfile;
        }
    }
});