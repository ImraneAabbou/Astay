import { createPublicClient, http } from "viem";
import { RPC_URL, TARGET_CHAIN } from "./config";

// Server-side/public read client. Uses RPC_URL (server env) when imported in server code.
export const publicClient = createPublicClient({
  chain: TARGET_CHAIN,
  transport: http(RPC_URL),
});
