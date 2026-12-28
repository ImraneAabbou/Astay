import { baseSepolia, base, hardhat } from "viem/chains";
import type { Address } from "@/types";

const chains = {
  local: hardhat,
  baseSepolia,
  base,
} as const;

type ChainName = keyof typeof chains;

const defaultRpc: Record<ChainName, string> = {
  local: "http://127.0.0.1:8545",
  baseSepolia: "https://sepolia.base.org",
  base: "https://mainnet.base.org",
};

const envChain = process.env.NEXT_PUBLIC_CHAIN as ChainName | undefined;
const chainName: ChainName = envChain && envChain in chains ? envChain : "baseSepolia";

// Default target plan: local -> Base Sepolia -> Base (confirm before prod deploy)
export const TARGET_CHAIN = chains[chainName];

export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000") as Address;

// NEXT_PUBLIC_RPC_URL is needed for client-side reads/waits; RPC_URL works server-side.
export const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL ||
  process.env.RPC_URL ||
  defaultRpc[chainName];

export const SUPPORTED_CHAINS = [hardhat, baseSepolia, base] as const;
