export type Address = `0x${string}`;

export interface ProposalOption {
  index: number;
  title: string;
  img?: string;
  desc?: string;
}

export interface ProposalMetadata {
  title: string;
  desc?: string;
  createdAt: string; // ISO string; on-chain createdAt (block time) is source of truth
  options: ProposalOption[];
}

export interface Proposal {
  id: bigint;
  creator: Address;
  createdAt: bigint; // unix seconds (block timestamp)
  start: bigint; // unix seconds
  end: bigint; // unix seconds
  optionCount: number;
  metadataUri: string; // IPFS CID / URI
  metadataHash: string; // fingerprint of canonical metadata
  tallies: bigint[]; // per option index
  totalVotes: bigint;
}

export interface ProposalView extends Proposal {
  metadata?: ProposalMetadata;
  metadataValid: boolean;
}

export interface VoteState {
  hasVoted: boolean;
  selectedOption?: number;
}

export type WalletStatus = "disconnected" | "connecting" | "connected";

export interface WalletState {
  status: WalletStatus;
  address?: Address;
  chainId?: number;
}

export interface CreateProposalInput {
  title: string;
  desc?: string;
  options: Array<{
    title: string;
    img?: string;
    desc?: string;
  }>;
  /** unix seconds */
  end: number;
}
