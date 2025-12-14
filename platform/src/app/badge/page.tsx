"use client";

import React, { useState } from "react";
import Navbar from "@/components/navbar";

const BadgeMinter: React.FC = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [metadataUri, setMetadataUri] = useState("");

  const mintBadge = async () => {
    if (!title || !description || !file) {
      setStatus("⚠️ All fields are required.");
      return;
    }

    try {
      setLoading(true);
      setStatus("");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("description", description);

      const response = await fetch("http://localhost:5000/api/badge", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Upload failed.");

      setStatus("✅ Badge metadata uploaded successfully!");
      setMetadataUri(data.metadataUri);

      // Reset form
      setTitle("");
      setDescription("");
      setFile(null);
      (document.querySelector('input[type="file"]') as HTMLInputElement).value = "";
    } catch (err) {
      console.error(err);
      setStatus("❌ Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0A0A] via-[#1E003E] to-[#4A0072] text-white font-sans flex flex-col py-4">
      <Navbar />
      <h2 className="text-xl font-semibold text-center">🎖️ Request a Badge</h2>
        <h1 className="text-2xl font-bold mb-4 text-center">Badge Gallery</h1>

<div className="max-w-7xl mx-auto bg-opacity-10 backdrop-blur-md rounded-lg shadow-lg p-6 mt-6 grid gap-6 
                grid-cols-1 sm:grid-cols-2 lg:grid-cols-2">
  {/* Image 1 */}
  <div className="flex flex-col items-center">
    <img
      src="/repo.png"
      alt="25+ Repositories"
      className="w-full h-auto object-cover border-4 border-[#0A0A0A] rounded"
    />
    <p className="mt-2 text-center text-lg font-semibold">Building the future, one repo at a time!</p>
  </div>

  {/* Image 2 */}
  <div className="flex flex-col items-center">
    <img
      src="/fork.png"
      alt="10+ Forks"
      className="w-full h-auto object-cover border-4 border-[#0A0A0A] rounded"
    />
    <p className="mt-2 text-center text-lg font-semibold">Collaboration in action!</p>
  </div>

  {/* Image 3 */}
  <div className="flex flex-col items-center">
    <img
      src="/new.png"
      alt="Starting Code Block"
      className="w-full h-auto object-cover border-4 border-[#0A0A0A] rounded"
    />
    <p className="mt-2 text-center text-lg font-semibold">Where ideas come to life!</p>
  </div>

  {/* Image 4 */}
  <div className="flex flex-col items-center">
    <img
      src="/commit.png"
      alt="50+ Commits"
      className="w-full h-auto object-cover border-4 border-[#0A0A0A] rounded"
    />
    <p className="mt-2 text-center text-lg font-semibold">Progress, one commit at a time!</p>
  </div>
</div>

    </div>
  );
};

export default BadgeMinter;
