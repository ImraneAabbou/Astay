// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @notice Pluggable eligibility check so Astay can move from open gate to
/// allowlist / proof-of-personhood / KYC without redesigning voting logic.
interface IEligibilityGate {
    function isEligible(address voter) external view returns (bool);
}
