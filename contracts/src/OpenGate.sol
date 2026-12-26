// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IEligibilityGate} from "./IEligibilityGate.sol";

/// @notice Dev / v1 gate: any address is eligible.
contract OpenGate is IEligibilityGate {
    function isEligible(address) external pure override returns (bool) {
        return true;
    }
}
