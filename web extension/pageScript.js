console.log("PAGE SCRIPT LOADED");

const CONTRACT_ADDRESS = "0x3fb95cDF6AEe4Ee91A13D81Fddd4619FD121587f";
const ABI = [
  { "inputs":[{"internalType":"bytes32","name":"githubUserHash","type":"bytes32"}],"name":"linkGitHub","outputs":[],"stateMutability":"nonpayable","type":"function" },
  { "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"},{"internalType":"bytes32","name":"githubUserHash","type":"bytes32"}],"name":"registerRepo","outputs":[],"stateMutability":"nonpayable","type":"function" },
  { "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"},{"internalType":"address","name":"user","type":"address"},{"internalType":"bytes32","name":"githubUserHash","type":"bytes32"}],"name":"canRegisterRepo","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function" },
  { "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"},{"internalType":"address","name":"user","type":"address"}],"name":"canReview","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function" },
  { "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"},{"internalType":"uint8","name":"score","type":"uint8"}],"name":"submitReview","outputs":[],"stateMutability":"nonpayable","type":"function" },
  { "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"}],"name":"getAverageScore","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function" },
  { "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"}],"name":"repoGithubOwner","outputs":[{"internalType":"bytes32","name":"","type":"bytes32"}],"stateMutability":"view","type":"function" },
  { "inputs":[{"internalType":"bytes32","name":"usernameHash","type":"bytes32"}],"name":"githubOwner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function" }
];

let provider, signer, contract, userAddress;

/* ================= HELPERS ================= */
function getRepoSlug() {
  const parts = location.pathname.split("/");
  if (parts.length < 3) return null;
  return `${parts[1]}/${parts[2]}`;
}
function getRepoId(slug) {
  return ethers.BigNumber.from(ethers.utils.keccak256(ethers.utils.toUtf8Bytes(slug)));
}
function hashUsername(username) {
  return ethers.utils.keccak256(ethers.utils.toUtf8Bytes(username));
}

/* ================= STYLE ================= */
function styleBtn(btn, color) {
  btn.style.marginRight = "6px";
  btn.style.marginTop = "6px";
  btn.style.padding = "6px 14px";
  btn.style.background = color;
  btn.style.color = "white";
  btn.style.border = "none";
  btn.style.borderRadius = "8px";
  btn.style.cursor = "pointer";
  btn.style.fontWeight = "500";
  btn.style.transition = "all 0.2s ease";
  btn.style.boxShadow = "0 2px 4px rgba(0,0,0,0.12)";
  btn.onmouseover = () => (btn.style.filter = "brightness(0.9)");
  btn.onmouseout = () => (btn.style.filter = "brightness(1)");
}

/* ================= WALLET CONNECT ================= */
window.addEventListener("message", async (e) => {
  if (e.source !== window) return;
  if (e.data.type !== "CONNECT_WALLET") return;

  if (!window.ethereum) {
    window.postMessage({ type: "ERROR", error: "MetaMask not found" }, "*");
    return;
  }

  provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = provider.getSigner();
  contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  userAddress = await signer.getAddress();

  window.postMessage({ type: "WALLET_CONNECTED", address: userAddress }, "*");

  await linkGitHubIfNeeded();
  injectRepoUI();
});

/* ================= LINK GITHUB ================= */
async function linkGitHubIfNeeded() {
  try {
    const ghUsernameEl = document.querySelector(".vcard-username") || document.querySelector(".p-nickname");
    const githubUsername = ghUsernameEl ? ghUsernameEl.innerText.trim() : "";
    const githubHash = hashUsername(githubUsername);

    const ownerWallet = await contract.githubOwner(githubHash);
    if (ownerWallet.toLowerCase() !== userAddress.toLowerCase()) {
      // link GitHub automatically
      const tx = await contract.linkGitHub(githubHash);
      await tx.wait();
      console.log("GitHub linked:", githubUsername);
    }
  } catch (err) {
    console.error("GitHub linking failed:", err);
  }
}

/* ================= UI ================= */
async function injectRepoUI() {
  if (!contract || !userAddress) return;
  if (document.getElementById("onchain-repo-ui")) return;

  const header = document.querySelector("#repository-container-header");
  if (!header) return;

  const box = document.createElement("div");
  box.id = "onchain-repo-ui";
  Object.assign(box.style, {
    marginTop: "12px",
    padding: "12px",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    background: "#f9fafb",
    maxWidth: "350px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
  });

  const title = document.createElement("div");
  title.innerText = "🔗 On-Chain Reputation";
  title.style.fontWeight = "600";
  title.style.fontSize = "15px";
  title.style.marginBottom = "8px";

  const score = document.createElement("div");
  score.id = "repo-score";
  score.innerText = "⭐ Score: loading...";
  score.style.marginBottom = "8px";

  const btnContainer = document.createElement("div");
  btnContainer.style.marginTop = "8px";

  const slug = getRepoSlug();
  const repoId = getRepoId(slug);

  try {
    const ghUsernameEl = document.querySelector(".vcard-username") || document.querySelector(".p-nickname");
    const githubUsername = ghUsernameEl ? ghUsernameEl.innerText.trim() : "";
    const githubHash = hashUsername(githubUsername);

    const ownerWallet = await contract.githubOwner(githubHash);
    const repoOwnerHash = await contract.repoGithubOwner(repoId);

    const canRegister = await contract.canRegisterRepo(repoId, githubHash, userAddress);
    const canReview = await contract.canReview(repoId, userAddress);

    if (canRegister) {
      const registerBtn = document.createElement("button");
      registerBtn.innerText = "Register / Allow Reviews";
      styleBtn(registerBtn, "#2563eb");
      registerBtn.onclick = async () => {
        try {
          const tx = await contract.registerRepo(repoId, githubHash);
          registerBtn.innerText = "⏳ Registering...";
          await tx.wait();
          registerBtn.innerText = "✅ Registered";
          loadScore();
        } catch {
          alert("Already registered or error");
        }
      };
      btnContainer.appendChild(registerBtn);
    } else if (ownerWallet.toLowerCase() === userAddress.toLowerCase()) {
      const msg = document.createElement("div");
      msg.innerText = "✅ You are the owner";
      msg.style.color = "#2563eb";
      btnContainer.appendChild(msg);
    } else if (canReview) {
      const reviewLabel = document.createElement("div");
      reviewLabel.innerText = "Rate this repo:";
      reviewLabel.style.marginBottom = "4px";
      btnContainer.appendChild(reviewLabel);

      const stars = document.createElement("div");
      for (let i = 1; i <= 5; i++) {
        const b = document.createElement("button");
        b.innerText = `⭐ ${i}`;
        styleBtn(b, "#16a34a");
        b.onclick = async () => {
          try {
            const tx = await contract.submitReview(repoId, i);
            b.innerText = "⏳";
            await tx.wait();
            loadScore();
          } catch {
            alert("Already reviewed / not registered");
          }
        };
        stars.appendChild(b);
      }
      btnContainer.appendChild(stars);
    } else {
      const msg = document.createElement("div");
      msg.innerText = "✅ Already reviewed or cannot review";
      msg.style.color = "#6b7280";
      btnContainer.appendChild(msg);
    }
  } catch (err) {
    console.error("UI injection error:", err);
  }

  box.append(title, score, btnContainer);
  header.appendChild(box);
  loadScore();
}

/* ================= LOAD SCORE ================= */
async function loadScore() {
  try {
    const repoId = getRepoId(getRepoSlug());
    const scoreVal = await contract.getAverageScore(repoId);
    const scoreEl = document.getElementById("repo-score");
    if (scoreEl) scoreEl.innerText = "⭐ Score: " + scoreVal.toString();
  } catch {
    const scoreEl = document.getElementById("repo-score");
    if (scoreEl) scoreEl.innerText = "⭐ Score: 0";
  }
}

/* ================= SPA OBSERVER ================= */
new MutationObserver(() => {
  if (contract && userAddress) injectRepoUI();
}).observe(document.body, { childList: true, subtree: true });
