import { baseSepolia, base, hardhat } from "viem/chains";
import type { Address } from "@/types";

// Default target plan: local -> Base Sepolia -> Base (confirm before prod deploy)
export const TARGET_CHAIN = baseSepolia;

export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000") as Address;

// Server-side RPC URL (kept out of client bundle when used in server code)
export const RPC_URL = process.env.RPC_URL || "https://sepolia.base.org";

export const SUPPORTED_CHAINS = [hardhat, baseSepolia, base] as const;
