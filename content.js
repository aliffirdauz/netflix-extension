(function() {
  const box = document.createElement("div");
  box.innerHTML = `
    <div style="
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: white;
      padding: 16px;
      border-radius: 12px;
      box-shadow: 0 0 10px rgba(0,0,0,0.2);
      font-family: sans-serif;
      z-index: 99999;
    ">
      <h4>Pake profil mana bro?</h4>
      <button class="pbtn" data-id="A">A</button>
      <button class="pbtn" data-id="B">B</button>
      <button class="pbtn" data-id="C">C</button>
      <button class="pbtn" data-id="D">D</button>
      <button class="pbtn" data-id="E">E</button>
    </div>
  `;

  document.body.appendChild(box);

  box.querySelectorAll(".pbtn").forEach(btn => {
    btn.onclick = () => {
      chrome.runtime.sendMessage({ profile: btn.dataset.id });
      box.remove();
    };
  });
})();
