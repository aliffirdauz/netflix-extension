(function() {
  let currentProfiles = {};
  let selectedProfile = null;
  let isAuthenticated = false;

  // Check authentication first
  chrome.storage.local.get(['authToken', 'expiresAt'], (result) => {
    if (result.authToken && result.expiresAt && Date.now() < result.expiresAt) {
      isAuthenticated = true;
      createUI();
    } else {
      // Not authenticated, don't show UI
      console.log("Not authenticated, UI hidden");
    }
  });

  // Create the profile selector UI
  function createUI() {
    const box = document.createElement("div");
    box.id = "netflix-profile-selector";
    box.innerHTML = `
      <div style="
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #141414 0%, #2f2f2f 100%);
        padding: 20px;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.8);
        font-family: 'Segoe UI', sans-serif;
        z-index: 99999;
        border: 1px solid #e50914;
        min-width: 280px;
      ">
        <h4 style="color: #e50914; margin: 0 0 15px 0; font-size: 16px;">
          🎬 Pilih Profil Netflix
        </h4>
        <div id="profileButtons" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 12px;">
        </div>
        <div id="statusMsg" style="
          margin-top: 12px;
          font-size: 12px;
          color: #999;
          text-align: center;
          padding: 8px;
          background: rgba(0,0,0,0.3);
          border-radius: 6px;
        ">Loading profiles...</div>
        <div id="activeInfo" style="
          margin-top: 10px;
          font-size: 11px;
          color: #666;
          text-align: center;
        "></div>
      </div>
    `;
    document.body.appendChild(box);

    // Add hover effects
    const style = document.createElement('style');
    style.textContent = `
      .pbtn {
        padding: 12px;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-weight: bold;
        font-size: 14px;
        transition: all 0.2s;
        position: relative;
      }
      .pbtn.available {
        background: #e50914;
      }
      .pbtn.available:hover {
        background: #b20710;
        transform: scale(1.05);
      }
      .pbtn.in-use {
        background: #666;
        cursor: not-allowed;
        opacity: 0.5;
      }
      .pbtn.in-use::after {
        content: '🔒';
        position: absolute;
        top: 2px;
        right: 2px;
        font-size: 10px;
      }
      .pbtn:disabled {
        cursor: not-allowed;
      }
    `;
    document.head.appendChild(style);

    // Load initial profiles
    loadProfiles();
  }

  // Load profiles from background
  function loadProfiles() {
    chrome.runtime.sendMessage({ action: "GET_PROFILES" }, (response) => {
      if (response && response.ok) {
        currentProfiles = response.profiles;
        updateUI();
      }
    });
  }

  // Update UI with current profile status
  function updateUI() {
    const container = document.getElementById("profileButtons");
    const statusMsg = document.getElementById("statusMsg");
    const activeInfo = document.getElementById("activeInfo");
    
    if (!container) return;

    container.innerHTML = '';

    // Count active profiles
    const activeCount = Object.values(currentProfiles).filter(p => p.active).length;
    const maxDevices = 4;

    ['A', 'B', 'C', 'D', 'E'].forEach(profileId => {
      const profile = currentProfiles[profileId] || { active: false };
      const btn = document.createElement('button');
      btn.className = profile.active ? 'pbtn in-use' : 'pbtn available';
      btn.textContent = profileId;
      btn.dataset.id = profileId;
      btn.disabled = profile.active;

      if (profile.active) {
        btn.title = `In use by ${profile.usedBy || 'someone'}`;
      } else {
        btn.title = 'Click to use this profile';
      }

      btn.onclick = () => {
        if (!profile.active) {
          selectProfile(profileId);
        }
      };

      container.appendChild(btn);
    });

    // Update status message
    if (activeCount >= maxDevices) {
      statusMsg.innerHTML = '⚠️ <strong>MAX DEVICES REACHED!</strong><br>Please wait for someone to logout';
      statusMsg.style.color = '#ff4444';
    } else {
      statusMsg.innerHTML = `✅ ${maxDevices - activeCount} slots available`;
      statusMsg.style.color = '#4CAF50';
    }

    // Show active profiles info
    const activeProfiles = Object.keys(currentProfiles)
      .filter(key => currentProfiles[key].active)
      .map(key => `${key} (${currentProfiles[key].usedBy || 'unknown'})`)
      .join(', ');
    
    if (activeProfiles) {
      activeInfo.textContent = `Active: ${activeProfiles}`;
    } else {
      activeInfo.textContent = 'No active profiles';
    }
  }

  // Select a profile
  function selectProfile(profileId) {
    const statusMsg = document.getElementById("statusMsg");
    const buttons = document.querySelectorAll('.pbtn');
    
    statusMsg.textContent = "Saving...";
    buttons.forEach(btn => btn.disabled = true);

    chrome.runtime.sendMessage({ 
      action: "SET_PROFILE",
      profile: profileId,
      usedBy: "user"
    }, (response) => {
      if (response && response.ok) {
        selectedProfile = profileId;
        statusMsg.innerHTML = `✅ <strong>Profile ${profileId} activated!</strong>`;
        statusMsg.style.color = '#4CAF50';
        
        // Remove the selector after 2 seconds
        setTimeout(() => {
          const box = document.getElementById("netflix-profile-selector");
          if (box) box.remove();
        }, 2000);
      } else {
        statusMsg.innerHTML = `❌ ${response?.error || 'Error!'}`;
        statusMsg.style.color = '#ff4444';
        buttons.forEach(btn => btn.disabled = false);
        
        // Reload profiles to get fresh data
        setTimeout(() => loadProfiles(), 1500);
      }
    });
  }

  // Listen for real-time profile updates from Firebase
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "PROFILES_UPDATED") {
      currentProfiles = msg.profiles;
      updateUI();
    }
  });

  // Start listening to Firebase changes
  const eventSource = new EventSource(
    "https://netflix-presence-system-default-rtdb.asia-southeast1.firebasedatabase.app/profiles.json"
  );

  eventSource.addEventListener('put', (event) => {
    const data = JSON.parse(event.data);
    if (data.data) {
      currentProfiles = data.data;
      updateUI();
    }
  });

  eventSource.addEventListener('patch', (event) => {
    const data = JSON.parse(event.data);
    if (data.data) {
      // Merge updates
      Object.assign(currentProfiles, data.data);
      updateUI();
    }
  });

  // Initialize
  // createUI(); is now called in auth check above
})();