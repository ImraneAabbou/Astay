# Astay Contracts

Foundry project for the Astay voting/proposal platform.

## Setup

```bash
cd contracts
forge install foundry-rs/forge-std --no-git
forge test -vv
```

## Deploy (local / testnet)

```bash
cd contracts
anvil # in another terminal for local dev
forge script script/Deploy.s.sol:DeployAstay \
  --rpc-url http://127.0.0.1:8545 --broadcast
```

For Base Sepolia / Base, pass `--rpc-url <RPC_URL>` and set `ADMIN_ADDRESS` (defaults to deployer).
Copy the deployed `Astay` address into `NEXT_PUBLIC_CONTRACT_ADDRESS` in the app's `.env.local`.

## Design

- `Astay.sol`: immutable proposals (`creator`, `createdAt`, `start`, `end`, `optionCount`, `metadataUri`, `metadataHash`), live per-option tallies, `hasVoted`. Custom 2–32 options per proposal, single-choice, final vote, creator can vote, open results.
- `IEligibilityGate` / `OpenGate` / `AllowlistGate`: swappable eligibility via `setGate` (admin only). Dev/v1 uses `OpenGate`; production can swap to an allowlist or proof-of-personhood/KYC verifier without redeploying `Astay`.
