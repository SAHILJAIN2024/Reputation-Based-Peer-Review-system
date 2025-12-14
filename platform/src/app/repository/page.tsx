"use client";

import React, { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { ethers } from "ethers";
import Navbar from "../../components/navbar";
import { useWallet } from "../../components/WalletContext";
import CONTRACT_ABI from "../../contractABI/contractABI.json";
import Commit from "../../components/commit";

interface RepoMetadata {
  metadataUri: string;
}

export default function Repository() {
  const { address } = useWallet();
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [repoName, setRepoName] = useState<string>("");
  const [repoDesc, setRepoDesc] = useState<string>("");
  const [repoTech, setRepoTech] = useState<string>("");
  const [repoContributor, setRepoContributor] = useState<string>("");
  const [repoFile, setRepoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<string>("");

  // Initialize contract
  useEffect(() => {
    if (!address) return;

    const setupContract = async () => {
      try {
        const contractAddress = "0xc6F7B0E1265b8D3201F20fC3EE832654D1a21850";
        if (!(window as any).ethereum) {
          alert("⚠️ Please install MetaMask!");
          return;
        }

        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const signer = await provider.getSigner();
        const contractInstance = new ethers.Contract(
          contractAddress,
          CONTRACT_ABI.abi,
          signer
        );
        setContract(contractInstance);
        console.log("✅ Contract initialized");
      } catch (err) {
        console.error("❌ Error initializing contract:", err);
      }
    };

    setupContract();
  }, [address]);

  // Handle form submission
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!address) return alert("⚠️ Connect your wallet first");
    if (!repoFile) return alert("⚠️ Select a file to upload");

    setLoading(true);
    setStatus("Uploading to IPFS...");

    try {
      const formData = new FormData();
      formData.append("ownerAddress", address);
      formData.append("name", repoName);
      formData.append("description", repoDesc);
      formData.append("tech", repoTech);
      formData.append("contributor", repoContributor);
      formData.append("file", repoFile);

      const res = await fetch("http://localhost:5000/api/repo", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Backend upload failed");
      const data: RepoMetadata = await res.json();

      setStatus("Minting on blockchain...");

      if (!contract) return alert("⚠️ Contract not initialized yet");

      const tx = await contract.mintRepository(data.metadataUri);
      console.log("📦 Metadata URI from backend:", data.metadataUri);
      await tx.wait();

      setStatus("✅ Repository minted successfully!");
      alert(`Repository minted!\nTx Hash: ${tx.hash}`);
    } catch (err: any) {
      console.error("❌ Error:", err);
      const errorMessage = err?.reason || err?.message || "Unknown error";
      alert(`Operation failed: ${errorMessage}`);
      setStatus("❌ Operation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0A0A] via-[#1E003E] to-[#4A0072] text-white font-sans flex flex-col py-4">
      <Navbar />

      <div className="text-center mt-10">
        <h1 className="text-4xl font-bold mb-4">Create New Repository</h1>
        <p className="text-gray-300">
          Mint your code repository as an NFT on the blockchain.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-md mx-auto mt-10 bg-[#0A0A0A] p-6 rounded-xl border border-gray-200 shadow-[0_0_20px_#9D00FF]"
      >
        <input
          type="text"
          placeholder="Repository Name"
          value={repoName}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setRepoName(e.target.value)
          }
          className="border p-2 m-2 w-full"
          required
          disabled={loading}
        />
        <textarea
          placeholder="Description"
          value={repoDesc}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
            setRepoDesc(e.target.value)
          }
          className="border p-2 m-2 w-full"
          required
          disabled={loading}
        />
        <input
          type="text"
          placeholder="Tech Used"
          value={repoTech}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setRepoTech(e.target.value)
          }
          className="border p-2 m-2 w-full"
          disabled={loading}
        />
        <input
          type="text"
          placeholder="Contributor"
          value={repoContributor}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setRepoContributor(e.target.value)
          }
          className="border p-2 m-2 w-full"
          disabled={loading}
        />
        <input
          type="file"
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setRepoFile(e.target.files?.[0] || null)
          }
          className="border p-2 m-2 w-full"
          required
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          className={`p-2 m-2 w-full text-white ${
            loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-500"
          }`}
        >
          {loading ? "Minting..." : "Create Repository"}
        </button>

        {status && <p className="text-center text-sm mt-2">{status}</p>}
      </form>
      <div className="text-center mt-10">
        <h1 className="text-4xl font-bold mb-4">Create New Commit</h1>
        <p className="text-gray-300">
          Mint your commits .
        </p>
      </div>
      <Commit/>
    </div>
  );
}
