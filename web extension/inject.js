console.log("INJECT.JS RUNNING");

/* ================= CONFIG ================= */

const PEER_REVIEW_ADDRESS = "0x3fb95cDF6AEe4Ee91A13D81Fddd4619FD121587f";

const PEER_REVIEW_ABI = [
  {
    "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"}],
    "name":"registerRepo",
    "outputs":[],
    "stateMutability":"nonpayable",
    "type":"function"
  },
  {
    "inputs":[
      {"internalType":"uint256","name":"repoId","type":"uint256"},
      {"internalType":"uint8","name":"score","type":"uint8"}
    ],
    "name":"submitReview",
    "outputs":[],
    "stateMutability":"nonpayable",
    "type":"function"
  },
  {
    "inputs":[{"internalType":"uint256","name":"repoId","type":"uint256"}],
    "name":"getAverageScore",
    "outputs":[{"internalType":"uint256","name":"","type":"uint256"}],
    "stateMutability":"view",
    "type":"function"
  }
];

/* ================= UTILS ================= */

function getRepoSlug() {
  const parts = location.pathname.split("/");
  if (parts.length < 3) return null;
  return `${parts[1]}/${parts[2]}`;
}

function getRepoId(slug) {
  return ethers.BigNumber.from(
    ethers.utils.keccak256(ethers.utils.toUtf8Bytes(slug))
  );
}

function getProvider() {
  return new ethers.providers.Web3Provider(window.ethereum);
}

function getContract(signer = false) {
  const provider = getProvider();
  return new ethers.Contract(
    PEER_REVIEW_ADDRESS,
    PEER_REVIEW_ABI,
    signer ? provider.getSigner() : provider
  );
}

/* ================= UI ================= */

function createUI(container) {
  if (document.getElementById("gh-peer-review-ui")) return;

  const box = document.createElement("div");
  box.id = "gh-peer-review-ui";

  Object.assign(box.style, {
    marginTop: "12px",
    padding: "10px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    background: "#f9fafb",
    maxWidth: "320px"
  });

  /* Title */
  const title = document.createElement("div");
  title.innerText = "🔗 On-Chain Repo Reputation";
  title.style.fontWeight = "600";
  title.style.marginBottom = "6px";

  /* Score */
  const score = document.createElement("div");
  score.id = "gh-repo-score";
  score.innerText = "⭐ Score: loading...";
  score.style.marginBottom = "8px";

  /* Register Button */
  const registerBtn = document.createElement("button");
  registerBtn.innerText = "Register Repo";
  styleButton(registerBtn, "#2563eb");

  registerBtn.onclick = async () => {
    try {
      await ethereum.request({ method: "eth_requestAccounts" });
      const slug = getRepoSlug();
      const repoId = getRepoId(slug);

      const contract = getContract(true);
      const tx = await contract.registerRepo(repoId);
      registerBtn.innerText = "⏳ Registering...";
      await tx.wait();
      registerBtn.innerText = "✅ Registered";
      loadScore();
    } catch (e) {
      alert("Already registered or not owner");
    }
  };

  /* Review Buttons */
  const reviewBox = document.createElement("div");
  reviewBox.style.marginTop = "8px";

  const reviewLabel = document.createElement("div");
  reviewLabel.innerText = "Rate this repo:";
  reviewLabel.style.marginBottom = "4px";

  const stars = document.createElement("div");

  for (let i = 1; i <= 5; i++) {
    const starBtn = document.createElement("button");
    starBtn.innerText = `⭐ ${i}`;
    styleButton(starBtn, "#16a34a", "4px");

    starBtn.onclick = async () => {
      try {
        await ethereum.request({ method: "eth_requestAccounts" });
        const slug = getRepoSlug();
        const repoId = getRepoId(slug);

        const contract = getContract(true);
        const tx = await contract.submitReview(repoId, i);
        starBtn.innerText = "⏳";
        await tx.wait();
        loadScore();
      } catch (e) {
        alert("Already reviewed / not registered / rejected");
      }
    };

    stars.appendChild(starBtn);
  }

  reviewBox.appendChild(reviewLabel);
  reviewBox.appendChild(stars);

  box.appendChild(title);
  box.appendChild(score);
  box.appendChild(registerBtn);
  box.appendChild(reviewBox);

  container.appendChild(box);

  loadScore();
}

function styleButton(btn, color, margin = "0") {
  Object.assign(btn.style, {
    padding: "6px 10px",
    background: color,
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
    marginRight: margin
  });
}

/* ================= LOAD SCORE ================= */

async function loadScore() {
  const scoreEl = document.getElementById("gh-repo-score");
  if (!scoreEl) return;

  try {
    const slug = getRepoSlug();
    const repoId = getRepoId(slug);
    const contract = getContract(false);
    const score = await contract.getAverageScore(repoId);
    scoreEl.innerText = `⭐ Score: ${score.toString()}`;
  } catch {
    scoreEl.innerText = "⭐ Score: 0";
  }
}

/* ================= DOM OBSERVER ================= */

function tryInject() {
  // Repo page main header
  const container = document.querySelector("#repository-container-header");
  if (!container) return;

  createUI(container);
}

tryInject();
new MutationObserver(tryInject).observe(document.body, {
  childList: true,
  subtree: true
});
