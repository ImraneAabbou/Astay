# Astay — Decisions & Technical Plan

This document captures the decisions made during planning so future AI agents (and contributors) have full context.

## 1) Overview

Astay is a Web3 voting/proposal platform.

- Users connect a crypto wallet (e.g. MetaMask / WalletConnect / Coinbase Wallet) to interact.
- **Wallet connection is a per-wallet browser session**, not a traditional username/password login.
- The wallet address is the canonical user identifier across the app/chain.
- No personal info/KYC is required to create a self-custodial wallet; wallet creation is instant (local keypair + seed phrase). On-chain transactions require gas and block confirmations.

## 2) Product / UX Decisions

### Routes
- `/` — Home: proposal ID input + "Create proposal" + entry to "My proposals". **No default proposal list.**
- `/proposals/:id` — Proposal detail view (canonical, shareable).
- `/proposals/mine` — Proposals created by the connected wallet.

### Behavior
- Proposal view is the **same for everyone** (walleted or not, creator or not).
- **Creator can vote** (no special exclusion).
- **Non-walleted users** can view proposals/results only; they cannot create or vote. Show a connect-wallet prompt for actions.
- **Show tally/results live** while voting is open (and after).
- Voting is allowed only when: user is connected, eligible, proposal not expired, and user has not already voted.
- **No quorum** for now (open gate means eligible set is unbounded).
- **Open gate** for now (any wallet can participate). Designed to be changeable later.

### Proposal / Option content shape
**Proposal metadata (off-chain):**
- `title`
- `desc?`
- `createdAt` (also sourced from on-chain block timestamp)
- `options[]`

**Option:**
- `title`
- `img?`
- `desc?` (helper text)

## 3) Frontend / App Conventions

- **Framework:** Next.js (App Router) + React + TSX, typed.
- **Modular folder architecture:**
  - `components/icons` — icons
  - `components/layout` — layouts
  - `components/ui` — UI elements
- **Styling:** TailwindCSS + dark/light mode.
- **Types:** app types in `@types/`.
- **i18n:** i18next; separate language content/objects in `@i18n/` (typed).
- **Server-side:** use Next.js server components / server actions / route handlers for RPC and IPFS calls to **hide API keys** (env vars). No API keys in client bundles.
- **Note:** React 18 has RSC APIs, but a framework (Next.js) is used to provide the runtime/routing/bundling.

## 4) How the Frontend Talks to the Blockchain

### Connection model
- **Not a traditional login.** User clicks "Connect Wallet" → wallet prompts approval → frontend gets `address` + `chainId`. This is a browser/session permission.
- No on-chain "account session" is created by connecting.

### Two channels
1. **Wallet provider (EIP-1193, e.g. injected wallet) — identity + signing**
   - Get accounts (`eth_requestAccounts`), chain (`eth_chainId`), handle network switch.
   - Sign messages / send transactions.
   - Required for state-changing actions (create proposal, vote).
2. **RPC provider / JSON-RPC node — reads & broadcast**
   - Read contract state, simulate calls, fetch receipts/events.
   - Reads do **not** require wallet connection.
   - RPC calls that need secrets go through Next.js server-side code.

### Optional auth (later, if needed)
- **SIWE (Sign-In With Ethereum, EIP-4361):** backend issues nonce → user signs → backend verifies and creates session (cookie/JWT) tied to address. Not required for v1 (no backend/DB/profiles).

## 5) On-chain vs Off-chain (Data Model)

### On-chain (smart contract, source of truth)
- `id`
- `creator` (wallet address)
- `createdAt` (block timestamp)
- `start/end` (expiry / voting period)
- `optionCount`
- `metadataHash/CID` (fingerprint pointer to off-chain metadata)
- `tally` per option (counts) + `totalVotes`
- `hasVoted[proposalId][address]`
- eligibility gate config/reference

**Rules enforced by contract:**
- vote allowed only when within period (not expired) and started
- `hasVoted == false` (no double vote)
- `isEligible` passes (pluggable gate; v1 = open gate)
- option index valid (`< optionCount`)
- **creator is NOT blocked** from voting
- **no edits** to metadata/options/hash after creation (immutable)

### Off-chain (IPFS)
- Proposal metadata JSON/content: `title`, `desc?`, `createdAt`, `options: [{ title, img?, desc? }]`
- Images/media (never on-chain)
- Referenced by hash/CID stored on-chain.

### Not used in v1
- No traditional DB.
- No comments.
- No profiles.

## 6) Integrity (Tamper Protection)

- **Fingerprint = hash/CID of canonical proposal metadata (including options).**
  - Example concept: `hash({ title, desc, createdAt, options: [...] })` (canonical serialization).
  - Store the resulting hash/CID on-chain at creation.
- **Options are covered** because they are inside the hashed metadata. `optionCount` is stored/fixed on-chain and tally array is sized to it.
- **Verification on read:** fetch metadata from IPFS → recompute/verify hash matches on-chain → render. If mismatch, flag as invalid/tampered.
- **Immutability:** contract has no setters for proposal metadata/options/hash; only `createProposal` writes them, `vote` only increments tallies.
- **Votes/tallies** are on-chain state (integrity provided by blockchain), not off-chain hashed records.
- **Protects against:** silent tampering of off-chain title/desc/options/images.
- **Does not protect against:** bad content submitted at creation time (moderation/UX concern).

## 7) Core Flows

### Create proposal
1. Client builds canonical metadata (title/desc/options).
2. Upload metadata (+ images) to IPFS → get CID/hash (pinning service; local node in dev).
3. Call contract `createProposal(metadataHash/CID, optionCount, start/end, ...)` (wallet signs tx).
4. Contract stores immutable record, initializes tallies, emits `ProposalCreated`.
5. UI reads `proposalId` from event/receipt and routes to `/proposals/:id`.

### Read proposal (no wallet required)
1. Resolve `/proposals/:id` by id.
2. Read on-chain proposal + tally (and `hasVoted` if connected).
3. Fetch off-chain metadata from IPFS.
4. Verify metadata hash/CID matches on-chain.
5. Render same view for everyone; compute `canVote = connected && eligible && !expired && !hasVoted && validOption`.

### Vote
1. Connected wallet calls `vote(proposalId, optionIndex)`.
2. Contract checks: within period, eligible, not already voted, valid option.
3. Contract records vote + increments tally + emits `VoteCast`.
4. UI watches tx receipt/event and refreshes tally/state.

### My proposals (`/proposals/mine`)
- Query `ProposalCreated` events filtered by `creator == connected address` (client-side/RPC event scan for v1; can move to indexer later).

## 8) Eligibility / Sybil (Pluggable)

- **Current:** open gate (any wallet can vote). No 1-person-1-vote guarantee (Sybil possible: one person can create many wallets).
- **Future (prod "real ones only") options:** allowlist, proof-of-personhood (e.g. World ID / Gitcoin Passport), or KYC. Each has different trust/privacy/compliance tradeoffs.
- **Design for change:** keep eligibility as a separate gate (`isEligible` / gate module) consulted by voting logic.
  - Recommended: **gate address configurable** by admin (simple) so gate can be swapped without redesign.
  - Alternative: fully upgradeable proxy (more flexible, more complexity).
- **Dev/prod pattern:** dev = open/allowlist test wallets; prod = real verifier gate. Admin key in dev; multisig/governance in prod.

## 9) Environment / Infra

- **Network (EVM/L2):** default plan `local (Anvil/Hardhat) → Base Sepolia (testnet) → Base (prod)` (confirm). EVM = Ethereum-compatible smart-contract runtime; L2 = cheaper/faster layer on top of Ethereum.
- **Local dev:** local chain + local IPFS node (Kubo). Data persists across restarts if node repo is kept; if only local node has content and it's off, content is unavailable until back on.
- **Prod:** public testnet/mainnet L2 + pinning service (Pinata/web3.storage/etc.) or always-on IPFS node for availability.
- **Keys:** API keys (RPC/pinning) hidden server-side in Next.js env vars for now.

## 10) Glossary

- **Tally:** the vote count/results (per option and/or total). Contract increments tally when a valid vote is cast.
- **Quorum:** minimum participation required for a result to be valid (not used now; irrelevant with open gate/unbounded eligible set).
- **EVM:** Ethereum Virtual Machine; EVM-compatible chains run Solidity-style contracts and work with MetaMask-style wallets.
- **L2:** Layer 2 network built on top of Ethereum; cheaper/faster, same general wallet/contract model.
- **Abstain:** a neutral vote choice (“participate but neither yes nor no”). Counts as voted; optional (not decided).
- **Fingerprint:** a hash/CID of canonical content used to detect tampering.

## 11) Locked Decisions (confirmed interactively)

1. **Network:** `local (Anvil) → Base Sepolia (testnet) → Base (prod)`.
2. **Vote options:** **custom options per proposal** (2..32), single-choice, final (no vote change). Created once, immutable.
3. **Proposal creation & timing:** **anyone connected** can create; **creator sets `end`** (start = creation time).
4. **Results timing:** **live results while voting is open** (and after).
5. **Toolchain:** **Foundry** (Solidity + Forge + Anvil), under `contracts/`.
6. **Contract change strategy:** **configurable gate address** (`Astay.setGate` by admin; `OpenGate` → `AllowlistGate`/verifier later). No upgradeable proxy.
7. **Frontend:** Next.js App Router + viem for wallet/RPC.

## 12) Implementation Notes

- Contracts live in `contracts/` (`foundry.toml`, `src/Astay.sol`, `src/IEligibilityGate.sol`, `src/OpenGate.sol`, `src/AllowlistGate.sol`, `test/Astay.t.sol`, `script/Deploy.s.sol`). Run `forge test` inside `contracts/`.
- `lib/blockchain/abi.ts` mirrors `Astay.sol`. `lib/blockchain/config.ts` uses `NEXT_PUBLIC_CONTRACT_ADDRESS` (public) and `RPC_URL` (server-only).
- `app/api/proposals` (POST) pins metadata to IPFS server-side with `PINATA_JWT` and returns `{ uri, hash, metadata }`.
- `app/api/proposals/[id]` (GET) reads proposal + tally + metadata from server and verifies the on-chain fingerprint.
- `app/api/proposals/mine` (GET) scans `ProposalCreated` logs filtered by `creator` (v1; RPC range limits may apply on busy chains — add an indexer later if needed).
- Writing (`createProposal`, `vote`) happens client-side via `lib/blockchain/wallet.ts` (injected wallet signs), so the frontend never needs private keys.
- `NEXT_PUBLIC_CONTRACT_ADDRESS` must be set (`.env.local`) after deploying `Astay.sol` before create/vote/read flows will work.
