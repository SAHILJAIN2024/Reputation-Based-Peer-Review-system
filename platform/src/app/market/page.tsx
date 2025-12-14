"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../../components/navbar";
import { useQuery } from "@tanstack/react-query";
import { gql, request } from "graphql-request";
import { useWallet } from "../../components/WalletContext";
import { ethers } from "ethers";
import PEER_REVIEW_ABI from "../../contractABI/peerReviewABI.json";

// ---------- Types ----------
type Repository = {
  id: string;
  repoId: string;
  owner: string;
  metadataURI: string;
};

type GraphResponse = {
  repositoryCreateds: Repository[];
};

// ---------- Constants ----------
const GRAPH_URL =
  "https://api.studio.thegraph.com/query/117940/codeblock/version/latest";

const QUERY = gql`
  {
    repositoryCreateds(first: 50, orderBy: blockTimestamp, orderDirection: desc) {
      id
      repoId
      owner
      metadataURI
    }
  }
`;

const PEER_REVIEW_CONTRACT = "0x06CBCb8C086CA9706c16736c3bcb26A6D700a2cE";

// ---------- Helpers ----------
const toUint = (id: string) => BigInt(id);

// ---------- Component ----------
export default function MarketPage() {
  const { address, connectWallet } = useWallet();

  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [registered, setRegistered] = useState<Record<string, boolean>>({});
  const [repoIdInput, setRepoIdInput] = useState("");
  const [score, setScore] = useState(1);
  const [message, setMessage] = useState<string | null>(null);

  // ---------- Fetch repos ----------
  const { data } = useQuery<GraphResponse>({
    queryKey: ["repos"],
    queryFn: async () => request(GRAPH_URL, QUERY),
  });

  useEffect(() => {
    if (data) setRepositories(data.repositoryCreateds);
  }, [data]);

  // ---------- Check registration ----------
  useEffect(() => {
    if (!repositories.length) return;

    const loadRegistration = async () => {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(
        PEER_REVIEW_CONTRACT,
        PEER_REVIEW_ABI.abi,
        provider
      );

      const map: Record<string, boolean> = {};

      for (const repo of repositories) {
        const owner = await contract.repoOwner(toUint(repo.repoId));
        map[repo.repoId] = owner !== ethers.ZeroAddress;
      }

      setRegistered(map);
    };

    loadRegistration();
  }, [repositories]);

  // ---------- Register repo (OWNER ONLY) ----------
  const registerRepo = async (repoId: string) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const contract = new ethers.Contract(
        PEER_REVIEW_CONTRACT,
        PEER_REVIEW_ABI.abi,
        signer
      );

      const tx = await contract.registerRepo(toUint(repoId));
      await tx.wait();

      setRegistered((p) => ({ ...p, [repoId]: true }));
      setMessage(`✅ Repo ${repoId} registered`);
    } catch (err: any) {
      setMessage(err.reason || err.message);
    }
  };

  // ---------- Submit review ----------
  const submitReview = async () => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const contract = new ethers.Contract(
        PEER_REVIEW_CONTRACT,
        PEER_REVIEW_ABI.abi,
        signer
      );

      const tx = await contract.submitReview(
        toUint(repoIdInput),
        score
      );
      await tx.wait();

      setMessage("✅ Review submitted");
      setRepoIdInput("");
      setScore(1);
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  // ---------- UI ----------
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-900 to-purple-700 text-white">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-4xl font-bold mb-6">Marketplace & Peer Review</h1>

        {!address && (
          <button
            onClick={connectWallet}
            className="bg-purple-600 px-6 py-2 rounded mb-6"
          >
            Connect Wallet
          </button>
        )}

        {/* Submit Review */}
        {address && (
          <div className="bg-white/10 p-4 rounded mb-8 max-w-md">
            <input
              placeholder="Repo ID"
              value={repoIdInput}
              onChange={(e) => setRepoIdInput(e.target.value)}
              className="w-full mb-2 p-2 bg-black/40 rounded"
            />
            <input
              type="number"
              min={1}
              max={5}
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="w-full mb-2 p-2 bg-black/40 rounded"
            />
            <button
              disabled={!registered[repoIdInput]}
              onClick={submitReview}
              className="w-full bg-purple-600 py-2 rounded disabled:opacity-40"
            >
              Submit Review
            </button>
            {message && <p className="mt-2">{message}</p>}
          </div>
        )}

        {/* Repo Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {repositories.map((repo) => (
            <div key={repo.id} className="bg-white/10 p-4 rounded">
              <p className="font-bold text-purple-400">Repo #{repo.repoId}</p>
              <p className="text-sm">Owner: {repo.owner}</p>

              {address?.toLowerCase() === repo.owner.toLowerCase() &&
                !registered[repo.repoId] && (
                  <button
                    onClick={() => registerRepo(repo.repoId)}
                    className="mt-3 w-full bg-green-600 py-1 rounded"
                  >
                    Register Repo
                  </button>
                )}

              {registered[repo.repoId] && (
                <p className="mt-2 text-green-400 text-sm">
                  ✔ Registered for reviews
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
