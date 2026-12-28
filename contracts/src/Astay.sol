// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IEligibilityGate} from "./IEligibilityGate.sol";

/// @title Astay
/// @notice On-chain proposals with immutable metadata fingerprints and live tallies.
/// @dev Proposals and options are immutable after creation; tallies are on-chain state.
contract Astay {
    error Astay__InvalidOptionCount();
    error Astay__InvalidVotingPeriod();
    error Astay__ProposalNotFound();
    error Astay__VotingClosed();
    error Astay__VotingNotStarted();
    error Astay__InvalidOption();
    error Astay__AlreadyVoted();
    error Astay__NotEligible();
    error Astay__Unauthorized();
    error Astay__InvalidAddress();

    event ProposalCreated(
        uint256 indexed proposalId,
        address indexed creator,
        string metadataUri,
        bytes32 metadataHash,
        uint8 optionCount,
        uint64 start,
        uint64 end
    );
    event VoteCast(uint256 indexed proposalId, address indexed voter, uint8 optionIndex);
    event GateUpdated(address indexed oldGate, address indexed newGate);
    event AdminUpdated(address indexed oldAdmin, address indexed newAdmin);

    struct Proposal {
        address creator;
        uint64 createdAt;
        uint64 start;
        uint64 end;
        uint8 optionCount;
        string metadataUri;
        bytes32 metadataHash;
        uint256 totalVotes;
    }

    address public admin;
    IEligibilityGate public gate;
    uint256 public nextProposalId = 1;

    mapping(uint256 => Proposal) private _proposals;
    mapping(uint256 => mapping(uint8 => uint256)) private _tallies;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    constructor(address admin_, address gate_) {
        if (admin_ == address(0) || gate_ == address(0)) revert Astay__InvalidAddress();
        admin = admin_;
        gate = IEligibilityGate(gate_);
        emit GateUpdated(address(0), gate_);
    }

    modifier onlyAdmin() {
        if (msg.sender != admin) revert Astay__Unauthorized();
        _;
    }

    /// @notice Creates an immutable proposal. Metadata (title/desc/options incl. imgs) lives
    /// off-chain on IPFS; metadataHash is keccak256 of the canonical metadata JSON.
    /// @param end Voting end timestamp (unix seconds). Use 0 for no end date (open-ended).
    function createProposal(
        string calldata metadataUri,
        bytes32 metadataHash,
        uint8 optionCount,
        uint64 end
    ) external returns (uint256 proposalId) {
        if (optionCount < 2 || optionCount > 32) revert Astay__InvalidOptionCount();
        if (end != 0 && end <= block.timestamp) revert Astay__InvalidVotingPeriod();

        uint64 start = uint64(block.timestamp);
        proposalId = nextProposalId++;
        _proposals[proposalId] = Proposal({
            creator: msg.sender,
            createdAt: start,
            start: start,
            end: end,
            optionCount: optionCount,
            metadataUri: metadataUri,
            metadataHash: metadataHash,
            totalVotes: 0
        });

        emit ProposalCreated(proposalId, msg.sender, metadataUri, metadataHash, optionCount, start, end);
    }

    /// @notice Casts a single-choice vote. Creator may vote like anyone else.
    function vote(uint256 proposalId, uint8 optionIndex) external {
        Proposal storage p = _proposals[proposalId];
        if (p.creator == address(0)) revert Astay__ProposalNotFound();
        if (block.timestamp < p.start) revert Astay__VotingNotStarted();
        if (p.end != 0 && block.timestamp > p.end) revert Astay__VotingClosed();
        if (optionIndex >= p.optionCount) revert Astay__InvalidOption();
        if (hasVoted[proposalId][msg.sender]) revert Astay__AlreadyVoted();
        if (!gate.isEligible(msg.sender)) revert Astay__NotEligible();

        hasVoted[proposalId][msg.sender] = true;
        _tallies[proposalId][optionIndex] += 1;
        p.totalVotes += 1;

        emit VoteCast(proposalId, msg.sender, optionIndex);
    }

    function getProposal(
        uint256 proposalId
    )
        external
        view
        returns (
            address creator,
            uint64 createdAt,
            uint64 start,
            uint64 end,
            uint8 optionCount,
            string memory metadataUri,
            bytes32 metadataHash,
            uint256 totalVotes
        )
    {
        Proposal storage p = _proposals[proposalId];
        if (p.creator == address(0)) revert Astay__ProposalNotFound();
        return (
            p.creator,
            p.createdAt,
            p.start,
            p.end,
            p.optionCount,
            p.metadataUri,
            p.metadataHash,
            p.totalVotes
        );
    }

    function exists(uint256 proposalId) external view returns (bool) {
        return _proposals[proposalId].creator != address(0);
    }

    function getOptionTally(uint256 proposalId, uint8 optionIndex) external view returns (uint256) {
        return _tallies[proposalId][optionIndex];
    }

    function getTally(uint256 proposalId) external view returns (uint256[] memory tallies) {
        uint8 count = _proposals[proposalId].optionCount;
        if (_proposals[proposalId].creator == address(0)) revert Astay__ProposalNotFound();
        tallies = new uint256[](count);
        for (uint8 i = 0; i < count; ++i) {
            tallies[i] = _tallies[proposalId][i];
        }
    }

    /// @notice Swap eligibility gate (e.g. OpenGate -> Allowlist / ProofOfPersonhood).
    function setGate(address newGate) external onlyAdmin {
        if (newGate == address(0) || newGate.code.length == 0) revert Astay__InvalidAddress();
        address old = address(gate);
        gate = IEligibilityGate(newGate);
        emit GateUpdated(old, newGate);
    }

    function setAdmin(address newAdmin) external onlyAdmin {
        if (newAdmin == address(0)) revert Astay__InvalidAddress();
        address old = admin;
        admin = newAdmin;
        emit AdminUpdated(old, newAdmin);
    }
}
