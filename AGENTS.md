# Astay — AI Agent Instructions

> This file is the entry point for AI agents working on this repo. It summarizes the agreed project decisions. For full context, see [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Project

- **Name:** Astay
- **Type:** Web3 voting/proposal platform (blockchain project).
- **Status:** Implemented v1: Foundry contracts + tests, Next.js typed modular UI, i18n, dark/light, server-side IPFS pin + RPC reads, wallet-signed create/vote. Decisions below are the source of truth unless updated.

## Stack & Conventions (must follow)

- **Frontend:** Next.js (App Router) + React + **TSX**, typed.
- **Architecture (modular):**
  - `components/icons` — icons
  - `components/layout` — layouts
  - `components/ui` — UI elements
- **Styling:** TailwindCSS + dark/light mode support.
- **Types:** app types in `types/` via the `@/types` alias (strict typing everywhere).
- **i18n:** i18next + react-i18next, language content/objects in `i18n/` via the `@/i18n` alias (`EnMessages` defines the shape every locale must satisfy).
- **Secrets:** hide API keys server-side (Next.js server components / server actions / route handlers, env vars). Do not expose keys to the client.
- **Frontend focus note:** frontend will be built later; core design focus is blockchain + how it connects to the frontend.

## Routes / Product Behavior

- `/` — home: proposal ID input + create proposal + entry to "my proposals". **No default proposal list.**
- `/proposals/:id` — proposal view (canonical, shareable). Same view for everyone.
- `/proposals/mine` — proposals created by the connected wallet.

**Rules:**
- Same proposal view for everyone (walleted or not, creator or not).
- Creator is allowed to vote.
- Non-walleted users can **view only** (no create/vote). Prompt to connect wallet for actions.
- Show tally/results (live while voting is open).
- No quorum for now (open gate).
- Voting allowed only when: connected, eligible, not expired, and not already voted.

## Blockchain (summary)

- **Chain:** EVM-compatible (default target: local → Base Sepolia testnet → Base prod; confirm before deploy).
- **Identity:** wallet address is the canonical user ID. Connection is a per-wallet browser session (not traditional login). No KYC/personal info required for wallet.
- **Reads:** via RPC (no wallet needed). **Writes:** wallet signs transaction.
- **Eligibility:** open gate for now (any wallet). Designed as a pluggable gate for later (allowlist / proof-of-personhood / KYC).
- **Data:** on-chain = source of truth for proposals/votes/tallies (immutable after creation). Off-chain = IPFS metadata (`title`, `desc?`, `options[{title,img?,desc?}]`) referenced by on-chain hash/CID. No DB/comments/profiles for v1.
- **Integrity:** on-chain stores fingerprint (hash/CID) of canonical proposal metadata (including options). Verify on read. Votes/tally integrity comes from on-chain state.

## Where to read more

- [`docs/DECISIONS.md`](docs/DECISIONS.md) — full architecture, data model, flows, glossary, and open decisions.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
