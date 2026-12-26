import { fetchMetadata, verifyMetadataFingerprint } from "@/lib/ipfs";
import { CONTRACT_ADDRESS } from "./config";
import { publicClient } from "./client";
import { astayAbi } from "./abi";
import type { Address, ProposalView } from "@/types";

export async function readProposal(id: bigint): Promise<ProposalView | null> {
  const exists = await publicClient.readContract({
    address: CONTRACT_ADDRESS,
    abi: astayAbi,
    functionName: "exists",
    args: [id],
  });
  if (!exists) return null;

  const [p, tallies] = await Promise.all([
    publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: astayAbi,
      functionName: "getProposal",
      args: [id],
    }),
    publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: astayAbi,
      functionName: "getTally",
      args: [id],
    }),
  ]);

  let metadata;
  let metadataValid = false;
  try {
    metadata = await fetchMetadata(p[5]);
    metadataValid = verifyMetadataFingerprint(metadata, p[6]);
  } catch {
    metadataValid = false;
  }

  return {
    id,
    creator: p[0],
    createdAt: p[1],
    start: p[2],
    end: p[3],
    optionCount: p[4],
    metadataUri: p[5],
    metadataHash: p[6],
    totalVotes: p[7],
    tallies: [...tallies],
    metadata,
    metadataValid,
  };
}

export async function readHasVoted(id: bigint, voter: Address): Promise<boolean> {
  return publicClient.readContract({
    address: CONTRACT_ADDRESS,
    abi: astayAbi,
    functionName: "hasVoted",
    args: [id, voter],
  });
}

export interface CreatedProposalSummary {
  id: string;
  creator: Address;
  metadataUri: string;
  metadataHash: string;
  optionCount: number;
  start: string;
  end: string;
}

/// @dev v1: client-side/RPC event scan filtered by creator; no DB.
export async function readProposalsByCreator(creator: Address): Promise<CreatedProposalSummary[]> {
  const logs = await publicClient.getLogs({
    address: CONTRACT_ADDRESS,
    event: {
      type: "event",
      name: "ProposalCreated",
      anonymous: false,
      inputs: [
        { name: "proposalId", type: "uint256", indexed: true },
        { name: "creator", type: "address", indexed: true },
        { name: "metadataUri", type: "string", indexed: false },
        { name: "metadataHash", type: "bytes32", indexed: false },
        { name: "optionCount", type: "uint8", indexed: false },
        { name: "start", type: "uint64", indexed: false },
        { name: "end", type: "uint64", indexed: false },
      ],
    },
    args: { creator },
    fromBlock: 0n,
  });

  return logs.map((l) => ({
    id: l.args.proposalId!.toString(),
    creator: l.args.creator!,
    metadataUri: l.args.metadataUri!,
    metadataHash: l.args.metadataHash!,
    optionCount: Number(l.args.optionCount),
    start: l.args.start!.toString(),
    end: l.args.end!.toString(),
  }));
}
