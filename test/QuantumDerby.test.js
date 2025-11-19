const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("QuantumDerby", function () {
  let quantumDerby;
  let owner;
  let user1;
  let user2;
  let vrfCoordinatorMock;

  const SHARE_PRICE = ethers.parseEther("0.01");
  const LOCK_DURATION = 3600; // 1 hour

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy mock VRF Coordinator
    const VRFCoordinatorMock = await ethers.getContractFactory("VRFCoordinatorV2Mock");
    vrfCoordinatorMock = await VRFCoordinatorMock.deploy(
      ethers.parseEther("0.1"), // base fee
      1e9 // gas price link
    );
    await vrfCoordinatorMock.waitForDeployment();

    // Create subscription
    const tx = await vrfCoordinatorMock.createSubscription();
    const receipt = await tx.wait();
    const subscriptionId = 1; // First subscription ID

    // Fund subscription
    await vrfCoordinatorMock.fundSubscription(subscriptionId, ethers.parseEther("10"));

    // Deploy QuantumDerby
    const QuantumDerby = await ethers.getContractFactory("QuantumDerby");
    quantumDerby = await QuantumDerby.deploy(
      await vrfCoordinatorMock.getAddress(),
      ethers.keccak256(ethers.toUtf8Bytes("test")), // gasLane
      subscriptionId,
      500000 // callbackGasLimit
    );
    await quantumDerby.waitForDeployment();

    // Add consumer to subscription
    await vrfCoordinatorMock.addConsumer(subscriptionId, await quantumDerby.getAddress());
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await quantumDerby.owner()).to.equal(owner.address);
    });

    it("Should initialize with zero races", async function () {
      const races = await quantumDerby.listReplicaRaces();
      expect(races.length).to.equal(0);
    });
  });

  describe("Race Creation", function () {
    it("Should allow owner to create a race", async function () {
      const raceId = "TestRace1";
      const runnerNames = ["Thunder Bolt", "Crypto Flash", "Digital Storm"];
      const now = Math.floor(Date.now() / 1000);
      const lockTime = now + LOCK_DURATION;

      await expect(
        quantumDerby.createReplicaRace(raceId, runnerNames, SHARE_PRICE, lockTime)
      ).to.emit(quantumDerby, "RaceCreated");

      const races = await quantumDerby.listReplicaRaces();
      expect(races.length).to.equal(1);
      expect(races[0]).to.equal(raceId);
    });

    it("Should not allow duplicate race IDs", async function () {
      const raceId = "TestRace1";
      const runnerNames = ["Thunder Bolt", "Crypto Flash"];
      const now = Math.floor(Date.now() / 1000);
      const lockTime = now + LOCK_DURATION;

      await quantumDerby.createReplicaRace(raceId, runnerNames, SHARE_PRICE, lockTime);

      await expect(
        quantumDerby.createReplicaRace(raceId, runnerNames, SHARE_PRICE, lockTime)
      ).to.be.revertedWithCustomError(quantumDerby, "RaceAlreadyExists");
    });

    it("Should require at least 2 runners", async function () {
      const raceId = "TestRace1";
      const runnerNames = ["Thunder Bolt"];
      const now = Math.floor(Date.now() / 1000);
      const lockTime = now + LOCK_DURATION;

      await expect(
        quantumDerby.createReplicaRace(raceId, runnerNames, SHARE_PRICE, lockTime)
      ).to.be.revertedWithCustomError(quantumDerby, "InvalidRunnerCount");
    });

    it("Should require valid lock time", async function () {
      const raceId = "TestRace1";
      const runnerNames = ["Thunder Bolt", "Crypto Flash"];
      const now = Math.floor(Date.now() / 1000);
      const lockTime = now - 100; // Past time

      await expect(
        quantumDerby.createReplicaRace(raceId, runnerNames, SHARE_PRICE, lockTime)
      ).to.be.revertedWithCustomError(quantumDerby, "InvalidDuration");
    });
  });

  describe("Vault Operations", function () {
    it("Should allow users to deposit to vault", async function () {
      const depositAmount = ethers.parseEther("1");

      await expect(
        quantumDerby.connect(user1).depositToVault({ value: depositAmount })
      ).to.emit(quantumDerby, "VaultDeposit")
        .withArgs(user1.address, depositAmount);

      const balance = await quantumDerby.getVaultBalance(user1.address);
      expect(balance).to.equal(depositAmount);
    });

    it("Should allow users to withdraw from vault", async function () {
      const depositAmount = ethers.parseEther("1");
      const withdrawAmount = ethers.parseEther("0.5");

      await quantumDerby.connect(user1).depositToVault({ value: depositAmount });

      const balanceBefore = await ethers.provider.getBalance(user1.address);

      await expect(
        quantumDerby.connect(user1).withdrawFromVault(withdrawAmount)
      ).to.emit(quantumDerby, "VaultWithdraw")
        .withArgs(user1.address, withdrawAmount);

      const vaultBalance = await quantumDerby.getVaultBalance(user1.address);
      expect(vaultBalance).to.equal(depositAmount - withdrawAmount);
    });

    it("Should not allow withdrawal of more than balance", async function () {
      const depositAmount = ethers.parseEther("1");
      const withdrawAmount = ethers.parseEther("2");

      await quantumDerby.connect(user1).depositToVault({ value: depositAmount });

      await expect(
        quantumDerby.connect(user1).withdrawFromVault(withdrawAmount)
      ).to.be.revertedWithCustomError(quantumDerby, "InsufficientVaultBalance");
    });
  });

  describe("Race Queries", function () {
    beforeEach(async function () {
      const raceId = "TestRace1";
      const runnerNames = ["Thunder Bolt", "Crypto Flash", "Digital Storm"];
      const now = Math.floor(Date.now() / 1000);
      const lockTime = now + LOCK_DURATION;

      await quantumDerby.createReplicaRace(raceId, runnerNames, SHARE_PRICE, lockTime);
    });

    it("Should return race details", async function () {
      const raceId = "TestRace1";
      const race = await quantumDerby.getReplicaRace(raceId);

      expect(race[0]).to.equal(owner.address); // organizer
      expect(race[1]).to.equal(SHARE_PRICE); // sharePrice
      expect(race[4]).to.equal(false); // cancelled
      expect(race[5]).to.equal(false); // settled
    });

    it("Should return runner details", async function () {
      const raceId = "TestRace1";
      const runners = await quantumDerby.getReplicaRunners(raceId);

      expect(runners.length).to.equal(3);
      expect(runners[0].name).to.equal("Thunder Bolt");
      expect(runners[1].name).to.equal("Crypto Flash");
      expect(runners[2].name).to.equal("Digital Storm");
    });

    it("Should list all races", async function () {
      const races = await quantumDerby.listReplicaRaces();
      expect(races.length).to.equal(1);
      expect(races[0]).to.equal("TestRace1");
    });
  });

  describe("Race Cancellation", function () {
    let raceId;

    beforeEach(async function () {
      raceId = "TestRace1";
      const runnerNames = ["Thunder Bolt", "Crypto Flash"];
      const now = Math.floor(Date.now() / 1000);
      const lockTime = now + LOCK_DURATION;

      await quantumDerby.createReplicaRace(raceId, runnerNames, SHARE_PRICE, lockTime);
    });

    it("Should allow organizer to cancel race", async function () {
      await expect(
        quantumDerby.cancelReplicaRace(raceId)
      ).to.emit(quantumDerby, "RaceCancelled")
        .withArgs(raceId);

      const race = await quantumDerby.getReplicaRace(raceId);
      expect(race[4]).to.equal(true); // cancelled
    });

    it("Should not allow non-organizer to cancel race", async function () {
      await expect(
        quantumDerby.connect(user1).cancelReplicaRace(raceId)
      ).to.be.revertedWithCustomError(quantumDerby, "NotOrganizer");
    });

    it("Should not allow cancelling after lock time", async function () {
      // Fast forward time past lock time
      await ethers.provider.send("evm_increaseTime", [LOCK_DURATION + 100]);
      await ethers.provider.send("evm_mine");

      await expect(
        quantumDerby.cancelReplicaRace(raceId)
      ).to.be.revertedWithCustomError(quantumDerby, "RaceAlreadyLocked");
    });
  });

  describe("Gas Estimation", function () {
    it("Should estimate gas for race creation", async function () {
      const raceId = "GasTest1";
      const runnerNames = ["Runner1", "Runner2", "Runner3"];
      const now = Math.floor(Date.now() / 1000);
      const lockTime = now + LOCK_DURATION;

      const gasEstimate = await quantumDerby.createReplicaRace.estimateGas(
        raceId,
        runnerNames,
        SHARE_PRICE,
        lockTime
      );

      console.log("Gas estimate for createReplicaRace:", gasEstimate.toString());
      expect(gasEstimate).to.be.greaterThan(0);
    });

    it("Should estimate gas for vault deposit", async function () {
      const depositAmount = ethers.parseEther("1");

      const gasEstimate = await quantumDerby.connect(user1).depositToVault.estimateGas({
        value: depositAmount,
      });

      console.log("Gas estimate for depositToVault:", gasEstimate.toString());
      expect(gasEstimate).to.be.greaterThan(0);
    });
  });
});
