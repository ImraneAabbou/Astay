// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {Astay} from "../src/Astay.sol";
import {OpenGate} from "../src/OpenGate.sol";
import {AllowlistGate} from "../src/AllowlistGate.sol";

contract AstayTest is Test {
    Astay internal astay;
    OpenGate internal openGate;
    AllowlistGate internal allowlist;

    address internal admin = makeAddr("admin");
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");

    bytes32 internal constant HASH = keccak256("canonical-metadata");

    function setUp() public {
        openGate = new OpenGate();
        astay = new Astay(admin, address(openGate));
        vm.warp(1_700_000_000);
    }

    function _create(uint8 optionCount) internal returns (uint256 id) {
        vm.prank(alice);
        id = astay.createProposal("ipfs://bafytest", HASH, optionCount, uint64(block.timestamp + 1 days));
    }

    function test_createAndGetProposal() public {
        uint256 id = _create(3);
        (address creator, uint64 createdAt, uint64 start, uint64 end, uint8 optionCount, string memory uri, bytes32 hash, uint256 total) = astay.getProposal(id);
        assertEq(creator, alice);
        assertEq(createdAt, block.timestamp);
        assertEq(start, block.timestamp);
        assertEq(end, block.timestamp + 1 days);
        assertEq(optionCount, 3);
        assertEq(uri, "ipfs://bafytest");
        assertEq(hash, HASH);
        assertEq(total, 0);
    }

    function test_voteUpdatesTallyAndBlocksDoubleVote() public {
        uint256 id = _create(2);
        vm.prank(alice);
        astay.vote(id, 0); // creator can vote
        vm.prank(bob);
        astay.vote(id, 1);

        uint256[] memory tallies = astay.getTally(id);
        assertEq(tallies.length, 2);
        assertEq(tallies[0], 1);
        assertEq(tallies[1], 1);
        assertTrue(astay.hasVoted(id, alice));
        assertTrue(astay.hasVoted(id, bob));

        vm.prank(bob);
        vm.expectRevert(Astay.Astay__AlreadyVoted.selector);
        astay.vote(id, 0);
    }

    function test_rejectsInvalidOptionAndExpiredVoting() public {
        uint256 id = _create(2);
        vm.prank(bob);
        vm.expectRevert(Astay.Astay__InvalidOption.selector);
        astay.vote(id, 2);

        vm.warp(block.timestamp + 1 days + 1);
        vm.prank(bob);
        vm.expectRevert(Astay.Astay__VotingClosed.selector);
        astay.vote(id, 0);
    }

    function test_allowsOpenEndedProposal() public {
        vm.prank(alice);
        uint256 id = astay.createProposal("ipfs://bafytest", HASH, 2, 0);
        vm.warp(block.timestamp + 365 days);
        vm.prank(bob);
        astay.vote(id, 1);
        assertEq(astay.getOptionTally(id, 1), 1);
        (, , , uint64 end, , , , ) = astay.getProposal(id);
        assertEq(end, 0);
    }

    function test_gateCanBeSwappedWithoutRedeploy() public {
        uint256 id = _create(2);
        allowlist = new AllowlistGate(admin);
        vm.prank(admin);
        astay.setGate(address(allowlist));

        vm.prank(bob);
        vm.expectRevert(Astay.Astay__NotEligible.selector);
        astay.vote(id, 0);

        vm.prank(admin);
        allowlist.setAllowed(bob, true);
        vm.prank(bob);
        astay.vote(id, 0);
        assertEq(astay.getOptionTally(id, 0), 1);
    }

    function test_onlyAdminCanSwapGate() public {
        allowlist = new AllowlistGate(admin);
        vm.prank(bob);
        vm.expectRevert(Astay.Astay__Unauthorized.selector);
        astay.setGate(address(allowlist));
    }

    function test_customOptionCounts() public {
        uint256 id = _create(5);
        vm.prank(bob);
        astay.vote(id, 4);
        assertEq(astay.getOptionTally(id, 4), 1);
        assertEq(astay.getTally(id).length, 5);
    }
}
