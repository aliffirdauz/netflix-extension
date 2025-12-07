(function() {
  const box = document.createElement("div");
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
      min-width: 250px;
    ">
      <h4 style="color: #e50914; margin: 0 0 15px 0; font-size: 16px;">
        🎬 Pake profil mana bro?
      </h4>
      <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px;">
        <button class="pbtn" data-id="A" style="
          padding: 12px;
          background: #e50914;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: bold;
          font-size: 14px;
          transition: all 0.2s;
        ">A</button>
        <button class="pbtn" data-id="B" style="
          padding: 12px;
          background: #e50914;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: bold;
          font-size: 14px;
          transition: all 0.2s;
        ">B</button>
        <button class="pbtn" data-id="C" style="
          padding: 12px;
          background: #e50914;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: bold;
          font-size: 14px;
          transition: all 0.2s;
        ">C</button>
        <button class="pbtn" data-id="D" style="
          padding: 12px;
          background: #e50914;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: bold;
          font-size: 14px;
          transition: all 0.2s;
        ">D</button>
        <button class="pbtn" data-id="E" style="
          padding: 12px;
          background: #e50914;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: bold;
          font-size: 14px;
          transition: all 0.2s;
        ">E</button>
      </div>
      <div id="statusMsg" style="
        margin-top: 12px;
        font-size: 12px;
        color: #999;
        text-align: center;
      ">Select your profile</div>
    </div>
  `;

  document.body.appendChild(box);

  // Add hover effects
  const style = document.createElement('style');
  style.textContent = `
    .pbtn:hover {
      background: #b20710 !important;
      transform: scale(1.05);
    }
  `;
  document.head.appendChild(style);

  const statusMsg = box.querySelector("#statusMsg");

  box.querySelectorAll(".pbtn").forEach(btn => {
    btn.onclick = () => {
      statusMsg.textContent = "Saving...";
      btn.disabled = true;
      
      chrome.runtime.sendMessage({ 
        action: "SET_PROFILE",
        profile: btn.dataset.id,
        usedBy: "content-script"
      }, (response) => {
        if (response && response.ok) {
          statusMsg.textContent = "✅ Saved!";
          setTimeout(() => box.remove(), 1000);
        } else {
          statusMsg.textContent = "❌ Error!";
          btn.disabled = false;
        }
      });
    };
  });

  // Listen for profile updates from background
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "PROFILES_UPDATED") {
      console.log("Profiles updated:", msg.profiles);
      // You can update UI here if needed
    }
  });
})();