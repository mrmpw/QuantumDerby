const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying QuantumDerby contract with Chainlink VRF...");

  // Chainlink VRF V2 Configuration for Sepolia Testnet
  // See: https://docs.chain.link/vrf/v2/subscription/supported-networks
  const VRF_COORDINATOR_SEPOLIA = "0x8103B0A8A00be2DDC778e6e7eaa21791Cd364625";
  const KEY_HASH_SEPOLIA = "0x474e34a077df58807dbe9c96d3c009b23b3c6d0cce433e59bbf5b34f823bc56c"; // 30 gwei
  const SUBSCRIPTION_ID = process.env.VRF_SUBSCRIPTION_ID || "0"; // You need to create a subscription at vrf.chain.link
  const CALLBACK_GAS_LIMIT = 500000;

  console.log("\n📋 VRF Configuration:");
  console.log("  VRF Coordinator:", VRF_COORDINATOR_SEPOLIA);
  console.log("  Key Hash:", KEY_HASH_SEPOLIA);
  console.log("  Subscription ID:", SUBSCRIPTION_ID);
  console.log("  Callback Gas Limit:", CALLBACK_GAS_LIMIT);

  if (SUBSCRIPTION_ID === "0") {
    console.log("\n⚠️  WARNING: VRF_SUBSCRIPTION_ID not set!");
    console.log("  You need to:");
    console.log("  1. Go to https://vrf.chain.link/");
    console.log("  2. Create a new subscription");
    console.log("  3. Fund it with LINK tokens");
    console.log("  4. Set VRF_SUBSCRIPTION_ID in .env");
    console.log("  5. Add your deployed contract as a consumer");
    console.log("\n  Deploying anyway for testing...");
  }

  const QuantumDerby = await hre.ethers.getContractFactory("QuantumDerby");
  const quantumDerby = await QuantumDerby.deploy(
    VRF_COORDINATOR_SEPOLIA,
    KEY_HASH_SEPOLIA,
    SUBSCRIPTION_ID,
    CALLBACK_GAS_LIMIT
  );

  await quantumDerby.waitForDeployment();

  const contractAddress = await quantumDerby.getAddress();

  console.log("\n✅ QuantumDerby deployed to:", contractAddress);
  console.log("\n📝 Next steps:");
  console.log("1. Update .env with:");
  console.log(`   QUANTUM_DERBY_ADDRESS=${contractAddress}`);
  console.log("2. Update frontend/.env with:");
  console.log(`   VITE_QUANTUM_DERBY_ADDRESS=${contractAddress}`);
  console.log("3. Add this contract as a consumer in your VRF subscription at https://vrf.chain.link/");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
