"use client";

import React, { useState } from "react";
import Navbar from "../components/navbar_home";
import { useWallet } from "../components/WalletContext";
import { useRouter } from "next/navigation";
import Signup from "../components/signup";
import { FaLinkedin, FaGithub } from "react-icons/fa";

// ---------- Updated Features ----------
const features = [
  {
    title: "Reputation-Weighted Peer Reviews",
    description:
      "Code reviews are ranked and weighted using on-chain ERC-20 reputation, ensuring trusted reviewers have greater influence."
  },
  {
    title: "ERC-20 Reputation Token",
    description:
      "Developer credibility is represented by a non-transferable ERC-20 token earned through accurate and consistent reviews."
  },
  {
    title: "Pull Request Trust Scoring",
    description:
      "Final PR approval scores are calculated as a reputation-weighted average of all submitted reviews."
  },
  {
    title: "Trust Amplification Engine",
    description:
      "High-reputation reviewers automatically surface the most reliable feedback and reduce noise or spam."
  },
  {
    title: "On-Chain Review History",
    description:
      "All reviews, scores, and reputation changes are recorded on-chain for transparency and auditability."
  },
  {
    title: "Modular Reputation Layer",
    description:
      "The peer review system plugs directly into CODEBLOCK without duplicating repository or file storage logic."
  },
  {
    title: "Spam-Resistant Reviews",
    description:
      "Low-reputation reviewers have limited influence, protecting the system from malicious or low-quality feedback."
  },
  {
    title: "Lightweight PoC Architecture",
    description:
      "Minimal contracts, no database, no backend—focused purely on demonstrating reputation logic."
  },
  {
    title: "GitHub-Inspired, Blockchain-Native",
    description:
      "Familiar PR-style workflow redesigned with programmable trust and decentralized reputation."
  }
];

// ---------- Component ----------
const Dashboard: React.FC = () => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { address } = useWallet();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0A0A] via-[#1E003E] to-[#4A0072] text-white font-sans flex flex-col py-4">
      <Navbar />

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 items-center px-6 md:px-20 gap-8 md:gap-12 flex-1">
        {/* Left Image */}
        <div className="flex justify-center">
          <div className="rounded-full p-2 bg-gradient-to-r from-[#9D00FF] to-[#0A0A0A] shadow-[0_0_40px_#9D00FF]">
            <img
              src="/CODE BLOCK.png"
              alt="CODE BLOCK Logo"
              className="rounded-full w-64 h-64 sm:w-80 sm:h-80 md:w-[450px] md:h-[450px] lg:w-[550px] lg:h-[550px] object-cover border-4 border-[#0A0A0A]"
            />
          </div>
        </div>

        {/* Right Text */}
        <div className="max-w-lg text-center md:text-left md:ml-20 lg:ml-32">
          <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold leading-tight">
            <span className="bg-gradient-to-r from-[#9D00FF] to-[#f6f5f5] bg-clip-text text-transparent drop-shadow-[0_0_20px_#1E003E]">
              CODE
            </span>
            <br />
            <span className="bg-gradient-to-r from-[#9D00FF] to-[#f6f5f5] bg-clip-text text-transparent drop-shadow-[0_0_20px_#1E003E] md:pl-20 lg:pl-28">
              BLOCK
            </span>
          </h1>

          <p className="mt-6 text-gray-300 leading-relaxed text-lg sm:text-xl md:text-2xl">
            A reputation-driven peer review system where trust is earned, measured, and enforced on-chain.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start mt-8 gap-6">
            <div className="px-4 py-2 bg-white/10 rounded-full text-sm text-gray-200 backdrop-blur-md border border-white/20">
              Presented By: Sahil Jain
            </div>
            <Signup />
          </div>
        </div>
      </div>

      {/* Intro Text */}
      <section id="about">
        <div className="mt-8 md:mt-12 text-gray-400 text-lg sm:text-xl md:text-3xl text-center px-6 md:px-20">
          CODEBLOCK introduces a reputation-weighted peer review layer inspired by GitHub pull requests, using ERC-20 tokens to amplify trust and surface high-quality code reviews—without building a full-scale platform.
        </div>
      </section>

      {/* Features Section */}
      <section id="features">
        <div className="mt-12 px-6 md:px-20">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-[#9D00FF] mb-8">
            Reputation-Driven Review Features
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white/5 rounded-xl p-6 border border-white/20 hover:scale-105 transition-transform shadow-lg"
              >
                <h3 className="text-xl md:text-2xl font-semibold text-[#E0C0FF] mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-300 text-sm md:text-base">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="text-center text-gray-500 text-sm mt-8 mb-4">
        <hr className="border-t border-gray-700 mx-6 md:mx-20 mb-4" />
        © 2024 CODE BLOCK. All rights reserved.
      </div>
    </div>
  );
};

export default Dashboard;
