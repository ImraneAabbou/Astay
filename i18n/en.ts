const en = {

  app: {
    name: "Astay",
    tagline: "On-chain proposals. Verifiable votes.",
  },
  nav: {
    home: "Home",
    myProposals: "My proposals",
    connectWallet: "Connect wallet",
    disconnect: "Disconnect",
    wrongNetwork: "Wrong network",
  },
  home: {
    title: "Find a proposal",
    subtitle: "Enter a proposal ID to view it, or create a new one.",
    idLabel: "Proposal ID",
    idPlaceholder: "e.g. 1",
    openProposal: "Open proposal",
    createProposal: "Create proposal",
    myProposals: "My proposals",
    myProposalsHint: "View proposals you created.",
  },
  proposal: {
    title: "Proposal",
    by: "By",
    createdAt: "Created",
    endsAt: "Ends",
    ended: "Ended",
    open: "Open",
    results: "Results",
    vote: "Vote",
    voting: "Submitting vote...",
    connectToVote: "Connect your wallet to vote.",
    alreadyVoted: "You already voted.",
    notEligible: "You are not eligible to vote.",
    expired: "Voting has ended.",
    notFound: "Proposal not found.",
    invalidMetadata: "Metadata does not match the on-chain fingerprint. Content may be tampered.",
    option: "Option",
    votes: "votes",
    youVoted: "Your vote",
    viewOnly: "View only — connect a wallet to interact.",
  },
  create: {
    title: "Create proposal",
    proposalTitle: "Title",
    proposalTitlePlaceholder: "What are we deciding?",
    description: "Description (optional)",
    descriptionPlaceholder: "Add context for voters",
    options: "Options",
    optionTitle: "Option title",
    optionDescription: "Helper text (optional)",
    optionImage: "Image URL (optional)",
    addOption: "Add option",
    removeOption: "Remove",
    endDate: "Voting ends at (optional)",
    endDateHint: "Leave empty for no end date (open-ended).",
    submit: "Create proposal",
    submitting: "Creating...",
    success: "Proposal created.",
    minOptions: "Add at least 2 options.",
  },
  mine: {
    title: "My proposals",
    empty: "No proposals created by this wallet yet.",
    connectHint: "Connect your wallet to see your proposals.",
    loading: "Loading proposals...",
  },
  wallet: {
    connect: "Connect wallet",
    connecting: "Connecting...",
    connected: "Connected",
    disconnect: "Disconnect",
    notConnected: "Not connected",
    viewOnlyNotice: "You can view proposals without a wallet. Connect to create or vote.",
  },
  common: {
    loading: "Loading...",
    error: "Something went wrong.",
    back: "Back",
    cancel: "Cancel",
    confirm: "Confirm",
    copy: "Copy",
    copied: "Copied",
  },
  errors: {
    generic: "Something went wrong.",
    endTimeFuture: "End time must be in the future.",
    connectFailed: "Failed to connect wallet.",
    noWalletProvider: "No wallet found. Install MetaMask or use a wallet browser.",
    proposalEventNotFound: "Proposal was not created on-chain (transaction reverted or wrong contract address).",
    unexpectedEvent: "Unexpected transaction event.",
    txRejected: "Transaction was rejected in your wallet.",
    txReverted: "Transaction reverted on-chain.",
  },
};

export type EnMessages = {
  app: { name: string; tagline: string };
  nav: { home: string; myProposals: string; connectWallet: string; disconnect: string; wrongNetwork: string };
  home: { title: string; subtitle: string; idLabel: string; idPlaceholder: string; openProposal: string; createProposal: string; myProposals: string; myProposalsHint: string };
  proposal: { title: string; by: string; createdAt: string; endsAt: string; ended: string; open: string; results: string; vote: string; voting: string; connectToVote: string; alreadyVoted: string; notEligible: string; expired: string; notFound: string; invalidMetadata: string; option: string; votes: string; youVoted: string; viewOnly: string };
  create: { title: string; proposalTitle: string; proposalTitlePlaceholder: string; description: string; descriptionPlaceholder: string; options: string; optionTitle: string; optionDescription: string; optionImage: string; addOption: string; removeOption: string; endDate: string; endDateHint: string; submit: string; submitting: string; success: string; minOptions: string };
  mine: { title: string; empty: string; connectHint: string; loading: string };
  wallet: { connect: string; connecting: string; connected: string; disconnect: string; notConnected: string; viewOnlyNotice: string };
  common: { loading: string; error: string; back: string; cancel: string; confirm: string; copy: string; copied: string };
  errors: { generic: string; endTimeFuture: string; connectFailed: string; noWalletProvider: string; proposalEventNotFound: string; unexpectedEvent: string; txRejected: string; txReverted: string };
};
export default en;
