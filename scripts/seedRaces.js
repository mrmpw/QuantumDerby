/**
 * Seed Races Script
 *
 * This script creates sample races on the QuantumDerby contract.
 * It checks for existing races and only creates new ones to avoid duplicates.
 *
 * Usage:
 *   npx hardhat run scripts/seedRaces.js --network sepolia
 *
 * Environment Variables:
 *   - QUANTUM_DERBY_ADDRESS: The deployed contract address
 *   - PRIVATE_KEY: The deployer's private key
 *   - SEPOLIA_RPC_URL: The RPC endpoint for Sepolia testnet
 */

const hre = require("hardhat");
const { parseEther } = hre.ethers;
require("dotenv").config();

const CONTRACT_ADDRESS = process.env.QUANTUM_DERBY_ADDRESS;

// Sample races to seed
const RACES = [
  {
    raceId: "quantum_championship_2025",
    title: "Quantum Derby Championship 2025",
    runners: ["Thunder Bolt", "Crypto Flash", "Digital Storm", "Neon Racer", "Plasma Dash", "Quantum Leap"],
    sharePrice: "0.0001", // ETH per share
    durationMins: 30 * 24 * 60, // 30 days in minutes
  },
];

async function main() {
  if (!CONTRACT_ADDRESS) {
    throw new Error("QUANTUM_DERBY_ADDRESS is missing in your environment variables.");
  }

  const [signer] = await hre.ethers.getSigners();
  const contract = await hre.ethers.getContractAt("QuantumDerby", CONTRACT_ADDRESS, signer);

  console.log(`\n📦 Seeding races to QuantumDerby contract`);
  console.log(`📍 Contract Address: ${CONTRACT_ADDRESS}`);
  console.log(`👤 Signer: ${await signer.getAddress()}\n`);

  // Check existing races to avoid duplicates
  const existing = await contract.listReplicaRaces();
  const pending = RACES.filter((race) => !existing.includes(race.raceId));

  if (pending.length === 0) {
    console.log("✅ All seed races already exist on-chain.");
    return;
  }

  console.log(`🏁 Creating ${pending.length} new race(s)...\n`);

  for (const race of pending) {
    console.log(`Creating race: ${race.raceId}`);
    console.log(`  Title: ${race.title}`);
    console.log(`  Runners: ${race.runners.join(", ")}`);
    console.log(`  Share Price: ${race.sharePrice} ETH`);
    console.log(`  Duration: ${race.durationMins / 60 / 24} days`);

    const tx = await contract.createReplicaRace(
      race.raceId,
      race.title,
      race.runners,
      parseEther(race.sharePrice),
      race.durationMins * 60 // Convert minutes to seconds
    );

    console.log(`  ➜ Transaction: ${tx.hash}`);
    await tx.wait();
    console.log(`  ✅ Confirmed\n`);
  }

  console.log("🎉 All races created successfully!");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exitCode = 1;
});
