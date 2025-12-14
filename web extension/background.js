importScripts("ethers.min.js");

const provider = new ethers.providers.JsonRpcProvider(
  "https://rpc.ankr.com/eth"
);

const CONTRACT = "0x3fb95cDF6AEe4Ee91A13D81Fddd4619FD121587f";
const ABI = [
  "function githubToWallet(bytes32) view returns (address)",
  "function reputation(address) view returns (uint256)"
];

const contract = new ethers.Contract(CONTRACT, ABI, provider);

chrome.runtime.onMessage.addListener(async (msg, sender) => {
  if (msg.type === "FETCH_REPUTATION") {
    const hash = ethers.utils.keccak256(
      ethers.utils.toUtf8Bytes(msg.username)
    );

    const wallet = await contract.githubToWallet(hash);

    let rep = "0";
    if (wallet !== ethers.constants.AddressZero) {
      rep = (await contract.reputation(wallet)).toString();
    }

    chrome.runtime.sendMessage({
      type: "REPUTATION_RESULT",
      wallet,
      reputation: rep
    });
  }
});
