import { keccak256, toHex } from "viem";
import type { ProposalMetadata } from "@/types";

// Canonical serialization: stable key order, no whitespace variance.
export function canonicalMetadataJson(metadata: ProposalMetadata): string {
  return JSON.stringify({
    title: metadata.title,
    desc: metadata.desc ?? null,
    createdAt: metadata.createdAt,
    options: metadata.options.map((o) => ({
      index: o.index,
      title: o.title,
      img: o.img ?? null,
      desc: o.desc ?? null,
    })),
  });
}

export function metadataFingerprint(metadata: ProposalMetadata): `0x${string}` {
  return keccak256(toHex(canonicalMetadataJson(metadata)));
}

export function verifyMetadataFingerprint(
  metadata: ProposalMetadata,
  onChainHash: string,
): boolean {
  return metadataFingerprint(metadata).toLowerCase() === onChainHash.toLowerCase();
}

// Server-side IPFS upload via Pinata. Requires PINATA_JWT (server env only).
export async function uploadMetadataToIpfs(metadata: ProposalMetadata): Promise<{ uri: string; hash: `0x${string}` }> {
  const jwt = process.env.PINATA_JWT;
  if (!jwt) {
    throw new Error("PINATA_JWT is not configured on the server.");
  }
  const hash = metadataFingerprint(metadata);
  const body = JSON.stringify({
    pinataContent: metadata,
    pinataMetadata: { name: `astay-proposal-${hash}` },
  });
  const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` },
    body,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`IPFS pin failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { IpfsHash: string };
  return { uri: `ipfs://${data.IpfsHash}`, hash };
}

const IPFS_GATEWAY = process.env.IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/";

export async function fetchMetadata(uri: string): Promise<ProposalMetadata> {
  const cid = uri.replace(/^ipfs:\/\//, "").replace(/^ipfs\//, "");
  const res = await fetch(`${IPFS_GATEWAY}${cid}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch IPFS metadata: ${res.status}`);
  return (await res.json()) as ProposalMetadata;
}
