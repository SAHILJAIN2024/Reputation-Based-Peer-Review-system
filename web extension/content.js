console.log("CONTENT SCRIPT LOADED");

/* Inject ethers */
const ethersScript = document.createElement("script");
ethersScript.src = chrome.runtime.getURL("ethers.min.js");
document.documentElement.appendChild(ethersScript);

/* Inject page logic AFTER ethers loads */
ethersScript.onload = () => {
  const pageScript = document.createElement("script");
  pageScript.src = chrome.runtime.getURL("pageScript.js");
  document.documentElement.appendChild(pageScript);
};

/* Inject Connect Wallet Button */
function injectButton() {
  if (document.getElementById("connect-wallet")) return;

  const target =
    document.querySelector(".vcard-names-container") ||
    document.querySelector(".h-card");

  if (!target) return;

  const btn = document.createElement("button");
  btn.id = "connect-wallet";
  btn.innerText = "🔗 Connect Wallet";

  Object.assign(btn.style, {
    marginTop: "8px",
    padding: "6px 12px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  });

  btn.onclick = () => {
    window.postMessage({ type: "CONNECT_WALLET" }, "*");
  };

  target.appendChild(btn);
}

/* Listen for page script responses */
window.addEventListener("message", (e) => {
  if (e.source !== window) return;

  if (e.data.type === "WALLET_CONNECTED") {
    document.getElementById("connect-wallet").innerText = "✅ Connected";
    console.log("Wallet:", e.data.address);
  }

  if (e.data.type === "ERROR") {
    alert(e.data.error);
  }
});

/* Observe GitHub SPA */
new MutationObserver(injectButton).observe(document.body, {
  childList: true,
  subtree: true
});

injectButton();
