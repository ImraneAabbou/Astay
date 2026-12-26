// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IEligibilityGate} from "./IEligibilityGate.sol";

/// @notice Example real gate for controlled rollout: one verified credential per address.
/// A production proof-of-personhood / KYC verifier can replace this via Astay.setGate.
contract AllowlistGate is IEligibilityGate {
    address public admin;
    mapping(address => bool) public allowed;

    event Allowed(address indexed account, bool allowed);

    constructor(address admin_) {
        admin = admin_;
    }

    function setAllowed(address account, bool value) external {
        if (msg.sender != admin) revert();
        allowed[account] = value;
        emit Allowed(account, value);
    }

    function isEligible(address voter) external view override returns (bool) {
        return allowed[voter];
    }
}
