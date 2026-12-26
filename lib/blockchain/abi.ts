// Minimal ABI placeholder for Astay voting contract.
// Replace with the real ABI once the contract is implemented (Open decisions #1-#6).
export const astayAbi = [
  {
    type: "function",
    name: "createProposal",
    stateMutability: "nonpayable",
    inputs: [
      { name: "metadataUri", type: "string" },
      { name: "metadataHash", type: "bytes32" },
      { name: "optionCount", type: "uint8" },
      { name: "start", type: "uint64" },
      { name: "end", type: "uint64" },
    ],
    outputs: [{ name: "proposalId", type: "uint256" }],
  },
  {
    type: "function",
    name: "vote",
    stateMutability: "nonpayable",
    inputs: [
      { name: "proposalId", type: "uint256" },
      { name: "optionIndex", type: "uint8" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "getProposal",
    stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }],
    outputs: [
      { name: "creator", type: "address" },
      { name: "createdAt", type: "uint64" },
      { name: "start", type: "uint64" },
      { name: "end", type: "uint64" },
      { name: "optionCount", type: "uint8" },
      { name: "metadataUri", type: "string" },
      { name: "metadataHash", type: "bytes32" },
      { name: "totalVotes", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "getTally",
    stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }],
    outputs: [{ name: "tallies", type: "uint256[]" }],
  },
  {
    type: "function",
    name: "hasVoted",
    stateMutability: "view",
    inputs: [
      { name: "proposalId", type: "uint256" },
      { name: "account", type: "address" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "event",
    name: "ProposalCreated",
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
  {
    type: "event",
    name: "VoteCast",
    inputs: [
      { name: "proposalId", type: "uint256", indexed: true },
      { name: "voter", type: "address", indexed: true },
      { name: "optionIndex", type: "uint8", indexed: false },
    ],
  },
] as const;
