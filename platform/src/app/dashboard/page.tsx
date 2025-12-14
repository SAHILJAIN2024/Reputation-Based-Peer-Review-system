"use client";

import React, { useEffect, useState } from "react";
import Navbar from "../../components/navbar";
import { useWallet } from "../../components/WalletContext";
import { useQuery } from "@tanstack/react-query";
import { gql, request } from "graphql-request";

// ---------- Types ----------
type Repository = { id: string; repoId: string; owner: string; metadataURI: string };
type CommitType = { id: string; commitId: string; repoId: string; metadataURI: string };
type Fork = { id: string; forkId: string; repoId: string; forker: string; metadataURI: string };
type Issue = { id: string; issueId: string; repoId: string; metadataURI: string };
type PullRequest = { id: string; prId: string; repoId: string; metadataURI: string };
type Transfer = { id: string; from: string; to: string; internal_id: string; value: string };

type GraphResponse = {
  repositoryCreateds: Repository[];
  commitMinteds: CommitType[];
  forkMinteds: Fork[];
  issueMinteds: Issue[];
  pullRequestMinteds: PullRequest[];
  transferSingles: Transfer[];
};

// ---------- GraphQL ----------
const url = "https://api.studio.thegraph.com/query/117940/codeblock/version/latest";

const query = gql`
{
  repositoryCreateds(first: 20, orderBy: blockTimestamp, orderDirection: desc) {
    id repoId owner metadataURI
  }
  commitMinteds(first: 20, orderBy: blockTimestamp, orderDirection: desc) {
    id commitId repoId metadataURI
  }
  forkMinteds(first: 20, orderBy: blockTimestamp, orderDirection: desc) {
    id forkId repoId forker metadataURI
  }
  issueMinteds(first: 20, orderBy: blockTimestamp, orderDirection: desc) {
    id issueId repoId metadataURI
  }
  pullRequestMinteds(first: 20, orderBy: blockTimestamp, orderDirection: desc) {
    id prId repoId metadataURI
  }
}
`;

// ---------- IPFS / Metadata Fetch ----------
const fetchIPFS = async (cidOrUri: string) => {
  try {
    if (!cidOrUri) return null;

    // Determine the URL to fetch
    let urlToFetch: string;

    if (cidOrUri.startsWith("ipfs://")) {
      // Old ipfs:// URIs → convert to HTTP gateway
      urlToFetch = cidOrUri.replace("ipfs://", "https://ipfs.io/ipfs/");
    } else if (cidOrUri.startsWith("http")) {
      // Already an HTTP URL
      urlToFetch = cidOrUri;
    } else {
      // Raw CID → use default gateway
      urlToFetch = `https://gateway.pinata.cloud/ipfs/${cidOrUri}`;
    }

    console.log("🌐 Fetching IPFS:", urlToFetch);

    const res = await fetch(urlToFetch);
    if (!res.ok) throw new Error(`Failed to fetch IPFS data: ${res.status}`);

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) return await res.json();
    if (contentType.includes("text")) return await res.text();
    return await res.blob();
  } catch (err) {
    console.error("IPFS fetch error:", err, cidOrUri);
    return null;
  }
};



const RenderIPFSContent = ({ data }: { data: any }) => {
  if (!data) return <p className="text-gray-400 italic">No data</p>;

  // String / text content
  if (typeof data === "string") {
    return (
      <pre className="whitespace-pre-wrap bg-gray-900 text-green-300 p-2 rounded mt-2 overflow-x-auto">
        {data}
      </pre>
    );
  }

  // Blob / file content
  if (data instanceof Blob) {
    const objectUrl = URL.createObjectURL(data);
    return (
      <div className="mt-2">
        <a
          href={objectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded text-center"
        >
          Open File
        </a>
      </div>
    );
  }

  // JSON object (metadata)
  if (typeof data === "object") {
    const { name, description, image, file, attributes, ...rest } = data;

    // Convert non-http file/image to object URL if it's a Blob
    const getLink = (f: any, type: "File" | "Image") => {
  if (!f) return null;

  if (typeof f === "string") {
    let href = f;
    if (f.startsWith("ipfs://")) {
      href = f.replace("ipfs://", "https://ipfs.io/ipfs/");
    }
    return { href, label: `Open ${type}` };
  }

  if (f instanceof Blob) {
    return { href: URL.createObjectURL(f), label: `Open ${type}` };
  }

  return null;
};


    const imageLink = getLink(image, "Image");
    const fileLink = getLink(file, "File");

    return (
      <div className="bg-gray-900 p-4 rounded mt-2 overflow-x-auto">
        {name && <h3 className="text-center text-xl font-bold text-purple-400 mb-2">{name}</h3>}
        {description && <p className="text-white text-center mb-4">{description}</p>}

        {/* Render attributes array */}
        {Array.isArray(attributes) && attributes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-4">
            {attributes.map((attr, idx) => (
              <div
                key={idx}
                className="bg-gray-800 p-3 rounded shadow hover:shadow-lg transition-all duration-200"
              >
                <span className="text-purple-400 font-semibold">{attr.trait_type}</span>
                <p className="text-white mt-1 break-words">{attr.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Render other fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(rest).map(([key, value]) => (
            <div
              key={key}
              className="bg-gray-800 p-3 rounded shadow hover:shadow-lg transition-all duration-200"
            >
              <span className="text-purple-400 font-semibold">{key}</span>
              <p className="text-white mt-1 break-words">
                {Array.isArray(value)
                  ? value
                      .map((v) => (typeof v === "object" ? JSON.stringify(v) : v))
                      .join(", ")
                  : String(value)}
              </p>
            </div>
          ))}
        </div>

        {/* Render buttons for image / file */}
        <div className="mt-4 flex flex-col gap-2">
          {imageLink && (
            <a
              href={imageLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded text-center"
            >
              {imageLink.label}
            </a>
          )}
          {fileLink && (
            <a
              href={fileLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded text-center"
            >
              {fileLink.label}
            </a>
          )}
        </div>
      </div>
    );
  }

  return <p className="text-gray-400 mt-2">Unknown format</p>;
};



// ---------- Dashboard ----------
const Dashboard = () => {
  const { address, connectWallet } = useWallet();
  const [metadataMap, setMetadataMap] = useState<Record<string, any>>({});

  const fetchData = async (): Promise<GraphResponse> => request(url, query);
  const { data, isLoading, isError } = useQuery<GraphResponse>({
    queryKey: ["graph-data", address],
    queryFn: fetchData,
    enabled: !!address,
  });

  // Fetch all metadata for current user's items only
useEffect(() => {
  const loadAll = async () => {
    if (!data || !address) return;

    // Filter by current wallet
    const userRepos = (data.repositoryCreateds || []).filter(
      (r) => r.owner.toLowerCase() === address.toLowerCase()
    );
    const userCommits = (data.commitMinteds || []).filter(
      (c) => c.repoId && userRepos.find((r) => r.repoId === c.repoId)
    );
    const userForks = (data.forkMinteds || []).filter(
      (f) => f.forker.toLowerCase() === address.toLowerCase()
    );
    const userIssues = (data.issueMinteds || []).filter(
      (i) => i.repoId && userRepos.find((r) => r.repoId === i.repoId)
    );
    const userPRs = (data.pullRequestMinteds || []).filter(
      (pr) => pr.repoId && userRepos.find((r) => r.repoId === pr.repoId)
    );

    const allUserItems = [...userRepos, ...userCommits, ...userForks, ...userIssues, ...userPRs];

    const newMetadata: Record<string, any> = {};

    await Promise.all(
      allUserItems.map(async (item) => {
        if (item.metadataURI) {
          // Use merged fetchIPFS to normalize old and new URIs
          newMetadata[item.id] = await fetchIPFS(item.metadataURI);
        }
      })
    );

    setMetadataMap(newMetadata);
  };

  loadAll();
}, [data, address]);


  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0A0A] via-[#1E003E] to-[#4A0072] text-white font-sans flex flex-col py-4">
      <Navbar />

      <div className="flex-grow flex flex-col items-center px-4 text-center">
        <h1 className="text-3xl font-bold mb-8">🚀 Developer Dashboard</h1>

        {!address && (
          <button
            onClick={connectWallet}
            className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-lg shadow-md"
          >
            Connect Wallet
          </button>
        )}

        {isLoading && <div className="text-gray-400 mt-4">Loading data...</div>}
        {isError && <div className="text-red-400 mt-4">Error fetching data</div>}

        {address && !isLoading && !isError && (
          <div className="w-full max-w-5xl space-y-10 text-left mt-6">
            {/* ✅ Repositories */}
            <section>
  <h2 className="text-xl font-bold mb-2">📦 Repositories</h2>
  {data?.repositoryCreateds?.some(r => r.owner.toLowerCase() === address.toLowerCase()) ? (
    <ul className="space-y-4">
      {data.repositoryCreateds
        .filter(r => r.owner.toLowerCase() === address.toLowerCase())
        .map((r) => (
          <li
            key={r.id}
            className="p-4 bg-white/10 rounded-xl border border-purple-600 shadow-lg"
          >
            <p className="font-semibold">Repo #{r.repoId}</p>
            <p className="text-gray-300 text-sm mb-2">Owner: {r.owner}</p>
            <RenderIPFSContent data={metadataMap[r.id]}  />

            {/* ✅ Nested Commits for this Repo */}
            {data?.commitMinteds?.some(
              (c) =>
                c.repoId === r.repoId &&
                data.repositoryCreateds.find(
                  (repo) =>
                    repo.repoId === c.repoId &&
                    repo.owner.toLowerCase() === address.toLowerCase()
                )
            ) ? (
              <section className="mt-6">
                <h2 className="text-lg font-bold mb-2">📝 Commits</h2>
                <ul className="space-y-4">
                  {data.commitMinteds
                    .filter(
                      (c) =>
                        c.repoId === r.repoId &&
                        data.repositoryCreateds.find(
                          (repo) =>
                            repo.repoId === c.repoId &&
                            repo.owner.toLowerCase() === address.toLowerCase()
                        )
                    )
                    .map((c) => (
                      <li
                        key={c.id}
                        className="p-4 bg-white/10 rounded-xl border border-blue-600 shadow-lg"
                      >
                        <p className="font-semibold">Commit #{c.commitId}</p>
                        <p className="text-gray-300 text-sm mb-2">Repo ID: {c.repoId}</p>
                        <RenderIPFSContent data={metadataMap[c.id]} />
                      </li>
                    ))}
                </ul>
              </section>
            ) : (
              <p className="text-gray-400 mt-2">No commits found</p>
            )}
          </li>
        ))}
    </ul>
  ) : (
    <p className="text-gray-400">No repositories found</p>
  )}
</section>


            {/* ✅ Commits */}

          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
