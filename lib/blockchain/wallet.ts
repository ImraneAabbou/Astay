"use client";

import { createWalletClient, custom } from "viem";
import { TARGET_CHAIN, CONTRACT_ADDRESS } from "./config";
import { astayAbi } from "./abi";
import type { Address, CreateProposalInput } from "@/types";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

function walletClient() {
  if (!window.ethereum) throw new Error("No injected wallet found");
  return createWalletClient({
    chain: TARGET_CHAIN,
    transport: custom(window.ethereum as never),
  });
}

export async function connectWallet(): Promise<{ address: Address; chainId: number }> {
  const eth = window.ethereum;
  if (!eth) throw new Error("No injected wallet found. Install MetaMask or use a wallet browser.");
  const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
  const chainId = (await eth.request({ method: "eth_chainId" })) as string;
  return { address: accounts[0] as Address, chainId: Number(chainId) };
}

export async function sendCreateProposal(params: {
  account: Address;
  metadataUri: string;
  metadataHash: `0x${string}`;
  optionCount: number;
  start: bigint;
  end: bigint;
}): Promise<`0x${string}`> {
  return walletClient().writeContract({
    account: params.account,
    address: CONTRACT_ADDRESS,
    abi: astayAbi,
    functionName: "createProposal",
    args: [params.metadataUri, params.metadataHash, params.optionCount, params.start, params.end],
  });
}

export async function sendVote(params: {
  account: Address;
  proposalId: bigint;
  optionIndex: number;
}): Promise<`0x${string}`> {
  return walletClient().writeContract({
    account: params.account,
    address: CONTRACT_ADDRESS,
    abi: astayAbi,
    functionName: "vote",
    args: [params.proposalId, params.optionIndex],
  });
}

export type { CreateProposalInput };
