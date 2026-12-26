// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {Astay} from "../src/Astay.sol";
import {OpenGate} from "../src/OpenGate.sol";

/// @notice Deploy with:
/// forge script script/Deploy.s.sol:DeployAstay --rpc-url <RPC> --broadcast
contract DeployAstay is Script {
    function run() external returns (Astay astay, OpenGate gate) {
        address admin = vm.envOr("ADMIN_ADDRESS", msg.sender);
        vm.startBroadcast();
        gate = new OpenGate();
        astay = new Astay(admin, address(gate));
        vm.stopBroadcast();
    }
}
