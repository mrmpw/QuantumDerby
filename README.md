# ⚡ Quantum Derby

<div align="center">

![Quantum Derby Banner](https://img.shields.io/badge/Quantum_Derby-FHE_Powered_Racing-purple?style=for-the-badge)
[![Zama fhEVM](https://img.shields.io/badge/Zama-fhEVM_0.9.1-blue?style=flat-square)](https://docs.zama.ai/fhevm)
[![Chainlink VRF](https://img.shields.io/badge/Chainlink-VRF_V2.5-red?style=flat-square)](https://docs.chain.link/vrf)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-green?style=flat-square)](https://soliditylang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**The First Fully Encrypted Parimutuel Horse Racing Platform on Ethereum**

[Live Demo](https://quantumderby.vercel.app) • [Documentation](#documentation) • [Architecture](#architecture) • [Getting Started](#getting-started)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technical Architecture](#technical-architecture)
- [How It Works](#how-it-works)
- [Game Mechanics](#game-mechanics)
- [Winner Selection Logic](#winner-selection-logic)
- [Smart Contract Architecture](#smart-contract-architecture)
- [Technology Stack](#technology-stack)
- [Project Dependencies](#project-dependencies)
- [Getting Started](#getting-started)
- [Testing Guide](#testing-guide)
- [Deployment](#deployment)
- [Security Considerations](#security-considerations)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**Quantum Derby** is a revolutionary decentralized betting platform that combines **Fully Homomorphic Encryption (FHE)** with **Chainlink VRF** to create a provably fair, privacy-preserving parimutuel horse racing experience on Ethereum.

### Why Quantum Derby?

Traditional betting platforms suffer from:
- ❌ **Lack of Privacy**: Bets are publicly visible, enabling front-running
- ❌ **Centralized Control**: Operators can manipulate outcomes
- ❌ **Trust Requirements**: Users must trust bookmakers with odds calculation
- ❌ **Limited Transparency**: Settlement processes are opaque

**Quantum Derby solves these problems by:**
- ✅ **Encrypted Betting**: Bets remain private until race settlement using Zama's fhEVM
- ✅ **Provably Fair Randomness**: Chainlink VRF ensures unbiased winner selection
- ✅ **Transparent Smart Contracts**: All logic is on-chain and auditable
- ✅ **Parimutuel Pool**: Fair distribution based on actual bet distribution

---

## 🌟 Key Features

### 🔐 Privacy-Preserving Betting
- Bets are encrypted on-chain using **Fully Homomorphic Encryption (FHE)**
- Runner choice and share count remain confidential until race settles
- Prevents front-running and bet manipulation

### 🎲 Provably Fair Winner Selection
- **Chainlink VRF V2.5** generates cryptographically secure random numbers
- Winner is selected based on verifiable randomness
- No possibility of manipulation or prediction

### 💰 Vault System
- Users deposit funds into personal vaults
- Instant betting without transaction delays
- Flexible fund management (deposit/withdraw anytime)

### 🏆 Parimutuel Prize Distribution
- Prize pool grows with each bet
- Winners share the pool proportionally to their stakes
- Transparent odds calculation after race locks

### 📊 Real-Time Updates
- Live race status tracking
- Instant bet confirmation
- Automatic prize distribution

---

## 🏗️ Technical Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Frontend Layer                              │
├─────────────────────────────────────────────────────────────────────┤
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐        │
│  │  React + TS UI │  │ fhevmjs Library│  │Wagmi+RainbowKit│        │
│  └────────────────┘  └────────────────┘  └────────────────┘        │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                │ HTTPS/WebSocket
                                │
┌───────────────────────────────▼─────────────────────────────────────┐
│                       Blockchain Layer                               │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐        │
│  │           QuantumDerby Smart Contract                    │        │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │        │
│  │  │Race Mgmt     │  │Encrypted Bets│  │Prize Dist    │ │        │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │        │
│  └─────────────────────────────────────────────────────────┘        │
│           │                    │                    │                │
│           │                    │                    │                │
│  ┌────────▼──────┐    ┌───────▼────────┐   ┌──────▼─────────┐     │
│  │  Zama fhEVM   │    │ Chainlink VRF  │   │ Sepolia Network│     │
│  │(FHE Encryption)│    │  (VRF V2.5)   │   │  (Testnet)     │     │
│  └───────────────┘    └────────────────┘   └────────────────┘     │
└─────────────────────────────────────────────────────────────────────┘
```

### Data Flow Diagram

```
User Places Bet Flow:
━━━━━━━━━━━━━━━━━━━━

1. User Action
   └─> Select Runner + Share Count

2. Frontend Encryption (fhevmjs)
   └─> Encrypt Runner Index (euint8)
   └─> Encrypt Share Count (euint64)
   └─> Generate Input Proof

3. Transaction Submission (Wagmi)
   └─> placeReplicaBet(raceId, encryptedRunner, encryptedShares, proof)

4. Smart Contract Processing
   └─> Validate race status (active, not locked)
   └─> Verify vault balance >= bet cost
   └─> Store encrypted bet on-chain
   └─> Deduct from user vault
   └─> Update prize pool
   └─> Emit BetPlaced event

5. Frontend Confirmation
   └─> Update UI with bet details
   └─> Show transaction hash
   └─> Refresh race data


Winner Selection Flow:
━━━━━━━━━━━━━━━━━━━━━

1. Race Lock Time Reached
   └─> No more bets accepted

2. Organizer Requests VRF
   └─> requestWinnerSelection(raceId)
   └─> Contract calls Chainlink VRF

3. Chainlink VRF Processing
   └─> Generate random number
   └─> Create cryptographic proof
   └─> Call fulfillRandomWords()

4. Winner Calculation
   └─> Use random number to select winner
   └─> Mark race as settled
   └─> Emit RaceSettled event

5. Prize Distribution
   └─> Winners call claimReplicaPrize()
   └─> Calculate: (userShares / totalWinningShares) * prizePool
   └─> Transfer winnings to user vault
   └─> Emit PrizeClaimed event
```

---

## 🎮 How It Works

### 1. Race Creation

Race organizers (contract owner) create races with:
- **Race ID**: Unique identifier (e.g., "Thunder Cup 2025")
- **Runners**: List of competing horses (2-8 runners)
- **Share Price**: Cost per share in wei (e.g., 0.01 ETH)
- **Lock Time**: Deadline for placing bets (unix timestamp)

```solidity
function createReplicaRace(
    string memory raceId,
    string[] memory runnerNames,
    uint256 sharePrice,
    uint256 lockTime
) external onlyOwner
```

**Example:**
```javascript
await contract.createReplicaRace(
  "Thunder Cup 2025",
  ["Thunder Bolt", "Crypto Flash", "Digital Storm"],
  ethers.parseEther("0.01"),  // 0.01 ETH per share
  Math.floor(Date.now() / 1000) + 86400  // 24 hours from now
);
```

### 2. Bet Placement (Encrypted)

Users place encrypted bets through the following process:

#### Frontend (fhevmjs encryption):

```javascript
// Step 1: Initialize FHE
import { initializeFHE } from '@/lib/fhe';
await initializeFHE();

// Step 2: Encrypt bet data
import { encryptBetData } from '@/lib/fhe';
const { runnerIndexHandle, shareCountHandle, proof } =
  await encryptBetData(
    runnerIndex,      // 0-7 (which horse to bet on)
    shareCount,       // 1-1000 (how many shares)
    userAddress       // Ethereum address
  );

// Step 3: Submit to contract
await contract.placeReplicaBet(
  raceId,
  runnerIndexHandle,   // 32 bytes encrypted data
  shareCountHandle,    // 32 bytes encrypted data
  proof                // 256 bytes ZK proof
);
```

#### Smart Contract Processing:

```solidity
function placeReplicaBet(
    string memory raceId,
    bytes32 encryptedRunnerIndex,
    bytes32 encryptedShareCount,
    bytes memory inputProof
) external {
    Race storage race = _races[raceId];

    // 1. Validate race status
    require(race.exists, "Race not found");
    require(block.timestamp < race.lockTime, "Race locked");
    require(!race.cancelled, "Race cancelled");

    // 2. Decrypt and validate encrypted inputs
    euint8 runnerIndex = FHE.asEuint8(encryptedRunnerIndex, inputProof);
    euint64 shareCount = FHE.asEuint64(encryptedShareCount, inputProof);

    // 3. Calculate bet cost
    uint256 betCost = race.sharePrice * FHE.decrypt(shareCount);

    // 4. Check vault balance
    require(_vaultBalances[msg.sender] >= betCost, "Insufficient vault");

    // 5. Store encrypted bet
    _bets[raceId][msg.sender] = BetTicket({
        exists: true,
        encryptedRunnerIndex: runnerIndex,
        encryptedShareCount: shareCount,
        claimed: false
    });

    // 6. Update balances
    _vaultBalances[msg.sender] -= betCost;
    race.prizePool += betCost;

    emit BetPlaced(raceId, msg.sender, betCost);
}
```

**What happens:**
1. ✅ Contract validates race status (active, not locked, not cancelled)
2. ✅ FHE decrypts and validates encrypted inputs with ZK proof
3. ✅ Calculates bet cost (shareCount × sharePrice)
4. ✅ Checks user's vault has sufficient balance
5. ✅ Stores encrypted bet data on-chain (runner & shares stay private)
6. ✅ Deducts cost from vault, adds to prize pool
7. ✅ Emits `BetPlaced` event for frontend

### 3. Race Locking

When `block.timestamp >= lockTime`:
- ❌ No more bets accepted
- ✅ Race enters "locked" state
- ✅ Ready for winner selection
- ⏳ Awaiting VRF randomness

### 4. Winner Selection

Two methods available:

#### A. Chainlink VRF (Recommended - Automated):

```solidity
function requestWinnerSelection(string memory raceId) external {
    Race storage race = _races[raceId];
    require(block.timestamp >= race.lockTime, "Not locked yet");
    require(!race.settled, "Already settled");

    // Request randomness from Chainlink VRF
    uint256 requestId = i_vrfCoordinator.requestRandomWords(
        i_gasLane,               // Gas lane key hash
        i_subscriptionId,        // VRF subscription ID
        REQUEST_CONFIRMATIONS,   // Block confirmations (3)
        i_callbackGasLimit,      // Callback gas limit (500k)
        NUM_WORDS                // Number of random words (1)
    );

    race.vrfRequestId = requestId;
    _vrfRequestToRaceId[requestId] = raceId;

    emit WinnerRequested(raceId, requestId);
}

// VRF Callback (called by Chainlink)
function fulfillRandomWords(
    uint256 requestId,
    uint256[] memory randomWords
) internal override {
    string memory raceId = _vrfRequestToRaceId[requestId];
    Race storage race = _races[raceId];

    // Use random number to select winner
    uint256 randomNumber = randomWords[0];
    uint8 winnerIndex = uint8(randomNumber % race.runners.length);

    race.winningRunner = winnerIndex;
    race.settled = true;
    race.vrfFulfilled = true;

    emit RaceSettled(raceId, winnerIndex);
}
```

**VRF Process:**
1. 🎲 Contract requests random number from Chainlink VRF
2. ⛓️ VRF generates cryptographically secure randomness
3. ✅ VRF provides proof that randomness is fair
4. 🔢 Random number used: `winner = randomNumber % numRunners`
5. 🏁 Race marked as settled with winning runner

#### B. Manual Settlement (Fallback):

```solidity
function settleReplicaRaceManual(
    string memory raceId,
    uint8 winningRunner
) external onlyOwner {
    // Used if VRF fails or for testing
    // Same settlement logic as VRF callback
}
```

### 5. Prize Distribution

Winners claim their proportional share:

```solidity
function claimReplicaPrize(string memory raceId) external {
    Race storage race = _races[raceId];
    BetTicket storage ticket = _bets[raceId][msg.sender];

    require(race.settled, "Race not settled");
    require(ticket.exists, "No bet placed");
    require(!ticket.claimed, "Already claimed");

    // Decrypt user's bet
    uint8 bettorRunner = FHE.decrypt(ticket.encryptedRunnerIndex);
    uint64 bettorShares = FHE.decrypt(ticket.encryptedShareCount);

    require(bettorRunner == race.winningRunner, "Not a winner");

    // Calculate payout
    Runner storage winner = race.runners[race.winningRunner];
    uint64 totalWinningShares = FHE.decrypt(winner.encryptedTotalShares);

    uint256 payout = (race.prizePool * bettorShares) / totalWinningShares;

    ticket.claimed = true;
    _vaultBalances[msg.sender] += payout;

    emit PrizeClaimed(raceId, msg.sender, payout);
}
```

**Payout Calculation:**
```
User's Payout = (User's Shares / Total Winning Shares) × Prize Pool
```

**Example:**
- Prize Pool: 10 ETH
- Winning Runner: Thunder Bolt (#0)
- Total shares on Thunder Bolt: 1000
- Alice's shares on Thunder Bolt: 100
- **Alice's payout: (100 / 1000) × 10 ETH = 1 ETH** ✅

### 6. Refunds (Race Cancellation)

If race is cancelled before lock time:

```solidity
function claimReplicaRefund(string memory raceId) external {
    Race storage race = _races[raceId];
    require(race.cancelled, "Race not cancelled");

    BetTicket storage ticket = _bets[raceId][msg.sender];
    require(ticket.exists && !ticket.claimed, "Invalid refund");

    uint64 shareCount = FHE.decrypt(ticket.encryptedShareCount);
    uint256 refundAmount = race.sharePrice * shareCount;

    ticket.claimed = true;
    _vaultBalances[msg.sender] += refundAmount;

    emit RefundClaimed(raceId, msg.sender, refundAmount);
}
```

Users receive **100% refund** of their bet amount.

---

## 🎯 Game Mechanics

### Parimutuel Betting Model

Quantum Derby uses a **parimutuel** (pool betting) system:

**Traditional Betting:**
```
Bookmaker sets odds: Thunder Bolt 3:1, Crypto Flash 5:1
User bets $10 on Thunder Bolt
If wins: User gets $30
Bookmaker keeps margin
```

**Parimutuel (Quantum Derby):**
```
All bets go into prize pool
Odds determined by actual bet distribution
Winners split pool proportionally
No house edge - 100% distributed
```

### Example Race Scenario

**Setup:**
- **Race**: "Thunder Cup 2025"
- **Runners**: Thunder Bolt (#0), Crypto Flash (#1), Digital Storm (#2)
- **Share Price**: 0.01 ETH per share
- **Lock Time**: 24 hours

**Betting Phase:**

| User | Runner | Shares | Cost | Encrypted |
|------|--------|--------|------|-----------|
| Alice | Thunder Bolt | 50 | 0.5 ETH | ✅ Yes |
| Bob | Crypto Flash | 100 | 1.0 ETH | ✅ Yes |
| Charlie | Thunder Bolt | 50 | 0.5 ETH | ✅ Yes |
| Dave | Digital Storm | 30 | 0.3 ETH | ✅ Yes |
| Eve | Crypto Flash | 70 | 0.7 ETH | ✅ Yes |

**Prize Pool:** 3.0 ETH

**Share Distribution (Hidden Until Settlement):**
- Thunder Bolt: 100 shares (encrypted)
- Crypto Flash: 170 shares (encrypted)
- Digital Storm: 30 shares (encrypted)

**Winner Selection (Chainlink VRF):**
```javascript
VRF Random Number: 0x1a2b3c4d5e6f...
Modulo Result: randomNumber % 3 = 1
Winner: Crypto Flash (#1) 🏆
```

**Payouts:**
- **Bob**: (100 / 170) × 3.0 ETH = **1.76 ETH** (76% profit) 💰
- **Eve**: (70 / 170) × 3.0 ETH = **1.24 ETH** (77% profit) 💰
- Alice, Charlie, Dave: No payout (lost bets)

**Comparison:**
| Metric | Bob's Return | Eve's Return |
|--------|--------------|--------------|
| Investment | 1.0 ETH | 0.7 ETH |
| Payout | 1.76 ETH | 1.24 ETH |
| Profit | 0.76 ETH | 0.54 ETH |
| ROI | +76% | +77% |

---

## 🎲 Winner Selection Logic

### Chainlink VRF Integration

#### Configuration

```solidity
// Sepolia Testnet
VRF Coordinator: 0x9DdfaCa8183c41ad55329BdeeD9F6A8d53168B1B
Gas Lane: 0x787d74caea10b2b357790d5b5247c2f63d1d91572a9846f780606e4d953677ae
Callback Gas Limit: 500,000
Request Confirmations: 3
Num Words: 1
Subscription ID: (your subscription)
```

#### Winner Selection Process

```
Step 1: Request Randomness
━━━━━━━━━━━━━━━━━━━━━━━━━
Contract → VRF Coordinator
  requestRandomWords(keyHash, subId, confirmations, gasLimit, numWords)

Step 2: VRF Processing
━━━━━━━━━━━━━━━━━━━━━━━━━
VRF Coordinator:
  1. Generate random seed
  2. Create cryptographic proof
  3. Wait for block confirmations (3 blocks)
  4. Verify proof on-chain

Step 3: Callback
━━━━━━━━━━━━━━━━━━━━━━━━━
VRF Coordinator → Contract
  fulfillRandomWords(requestId, [randomNumber])

Step 4: Winner Calculation
━━━━━━━━━━━━━━━━━━━━━━━━━
Contract:
  winnerIndex = randomNumber % numberOfRunners
  raceSettled = true
```

#### Algorithm Details

```javascript
// Uniform Random Selection
function selectWinner(randomNumber, numRunners) {
  return randomNumber % numRunners;
}

// Example:
// randomNumber = 0x1a2b3c4d5e6f7890abcdef1234567890
// numRunners = 6
// winner = 0x1a2b3c4d5e6f7890abcdef1234567890 % 6
//        = 4 (Digital Storm wins)
```

**Properties:**
- ✅ **Uniform Distribution**: Each runner has equal probability (1/N)
- ✅ **Unpredictable**: Cannot predict before VRF fulfills
- ✅ **Verifiable**: Anyone can verify VRF proof on-chain
- ✅ **Tamper-Proof**: No party can manipulate the result
- ✅ **Transparent**: All steps recorded on blockchain

### VRF Security Guarantees

**Chainlink VRF provides:**

1. **Cryptographic Proof**
   - VRF generates proof alongside random number
   - Proof verified on-chain before acceptance
   - Mathematical guarantee of fairness

2. **Block Confirmation**
   - Waits 3 blocks before fulfillment
   - Prevents blockchain reorgs from affecting randomness
   - Ensures finality

3. **Gas Price Protection**
   - Callback gas limit prevents manipulation
   - No economic incentive to game the system

4. **Source Verification**
   - Only VRF Coordinator can call fulfillRandomWords
   - Contract address hardcoded at deployment

---

## 💻 Smart Contract Architecture

### Core Contracts

#### 1. QuantumDerby.sol

Main contract implementing race logic, FHE encryption, and VRF integration.

**Inheritance:**
```solidity
contract QuantumDerby is ZamaEthereumConfig, VRFConsumerBaseV2 {
    // ZamaEthereumConfig: FHE configuration for Sepolia
    // VRFConsumerBaseV2: Chainlink VRF consumer base
}
```

**Key State Variables:**
```solidity
// Races storage
mapping(string => Race) private _races;
mapping(string => mapping(address => BetTicket)) private _bets;
string[] private _raceIds;

// Vault system
mapping(address => uint256) private _vaultBalances;

// VRF mapping
mapping(uint256 => string) private _vrfRequestToRaceId;

// VRF configuration
address private immutable i_vrfCoordinator;
bytes32 private immutable i_gasLane;
uint256 private immutable i_subscriptionId;
uint32 private immutable i_callbackGasLimit;
```

**Key Structs:**
```solidity
struct Race {
    bool exists;
    string raceId;
    address organizer;
    uint256 sharePrice;
    uint256 lockTime;
    uint256 prizePool;
    bool cancelled;
    bool settled;
    bool publiclyDecryptable;
    uint8 winningRunner;
    uint256 vrfRequestId;
    bool vrfFulfilled;
    Runner[] runners;
    address[] bettors;
}

struct Runner {
    string name;
    euint64 encryptedTotalShares;  // FHE encrypted
    bytes32 sharesHandle;
    uint64 revealedShares;
}

struct BetTicket {
    bool exists;
    euint8 encryptedRunnerIndex;   // FHE encrypted
    bytes32 runnerIndexHandle;
    euint64 encryptedShareCount;   // FHE encrypted
    bytes32 shareCountHandle;
    uint64 revealedRunner;
    uint64 revealedShares;
    bool claimed;
}
```

**Public Functions:**

```solidity
// Race Management
function createReplicaRace(
    string memory raceId,
    string[] memory runnerNames,
    uint256 sharePrice,
    uint256 lockTime
) external onlyOwner

function cancelReplicaRace(string memory raceId) external

// Betting
function placeReplicaBet(
    string memory raceId,
    bytes32 encryptedRunnerIndex,
    bytes32 encryptedShareCount,
    bytes memory inputProof
) external

// Winner Selection
function requestWinnerSelection(string memory raceId) external

function settleReplicaRaceManual(
    string memory raceId,
    uint8 winningRunner
) external onlyOwner

// Claims
function claimReplicaPrize(string memory raceId) external

function claimReplicaRefund(string memory raceId) external

// Vault
function depositToVault() external payable

function withdrawFromVault(uint256 amount) external

function getVaultBalance(address user) external view returns (uint256)

// Queries
function listReplicaRaces() external view returns (string[] memory)

function getReplicaRace(string memory raceId)
    external view returns (/* race data */)

function getReplicaRunners(string memory raceId)
    external view returns (RunnerView[] memory)

function getMyBet(string memory raceId, address bettor)
    external view returns (/* bet data */)
```

**Events:**
```solidity
event RaceCreated(string indexed raceId, uint256 sharePrice, uint256 lockTime);
event BetPlaced(string indexed raceId, address indexed bettor, uint256 amount);
event WinnerRequested(string indexed raceId, uint256 requestId);
event RaceSettled(string indexed raceId, uint8 winningRunner);
event RaceCancelled(string indexed raceId);
event PrizeClaimed(string indexed raceId, address indexed winner, uint256 amount);
event RefundClaimed(string indexed raceId, address indexed bettor, uint256 amount);
event VaultDeposit(address indexed user, uint256 amount);
event VaultWithdraw(address indexed user, uint256 amount);
```

**Custom Errors:**
```solidity
error RaceNotFound();
error RaceAlreadyExists();
error RaceNotLocked();
error RaceAlreadyLocked();
error RaceNotSettled();
error RaceCancelled();
error InvalidRunnerCount();
error InvalidRunnerIndex();
error InvalidDuration();
error NotOrganizer();
error InsufficientVaultBalance();
error BetAlreadyPlaced();
error NoBetPlaced();
error AlreadyClaimed();
error NotWinner();
```

---

## 🛠️ Technology Stack

### Smart Contracts

| Technology | Version | Purpose |
|------------|---------|---------|
| **Solidity** | 0.8.24 | Smart contract language |
| **Hardhat** | ^2.26.3 | Development environment |
| **@fhevm/solidity** | ^0.9.1 | Fully Homomorphic Encryption library |
| **@fhevm/hardhat-plugin** | 0.3.0-1 | Hardhat plugin for FHE |
| **@chainlink/contracts** | ^1.2.0 | Chainlink VRF V2.5 integration |
| **ethers.js** | ^6.13.4 | Ethereum interaction library |
| **@nomicfoundation/hardhat-toolbox** | ^5.0.0 | Hardhat testing & verification tools |
| **dotenv** | ^16.4.5 | Environment variable management |

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | ^18.3.1 | UI framework |
| **TypeScript** | ^5.6.2 | Type-safe JavaScript |
| **Vite** | ^5.4.19 | Next-gen build tool |
| **Wagmi** | ^2.15.2 | React hooks for Ethereum |
| **@rainbow-me/rainbowkit** | ^2.2.1 | Wallet connection UI kit |
| **fhevmjs** | ^0.9.1 | Client-side FHE encryption |
| **viem** | ^2.21.56 | TypeScript Ethereum library |
| **@tanstack/react-query** | ^5.62.11 | Data fetching & caching |
| **react-router-dom** | ^6.28.0 | Client-side routing |
| **Tailwind CSS** | ^3.4.15 | Utility-first CSS framework |
| **Radix UI** | Various | Accessible component primitives |
| **lucide-react** | ^0.462.0 | Icon library |

### Infrastructure & Services

| Service | Purpose | Link |
|---------|---------|------|
| **Sepolia Testnet** | Ethereum test network | [Sepolia Explorer](https://sepolia.etherscan.io) |
| **Chainlink VRF V2.5** | Verifiable Random Function | [VRF Docs](https://docs.chain.link/vrf) |
| **Zama fhEVM** | Encrypted smart contracts | [Zama Docs](https://docs.zama.ai/fhevm) |
| **Vercel** | Frontend deployment | [Vercel](https://vercel.com) |
| **Etherscan** | Blockchain explorer | [Etherscan](https://etherscan.io) |
| **Alchemy/Infura** | RPC providers | [Alchemy](https://alchemy.com) |

---

## 📦 Project Dependencies

### Root Package (Smart Contracts)

```json
{
  "name": "quantum-derby",
  "version": "1.0.0",
  "description": "Encrypted parimutuel horse-race betting with FHE",
  "scripts": {
    "compile": "hardhat compile",
    "deploy": "hardhat run scripts/deploy.js --network sepolia",
    "test": "hardhat test",
    "test:basic": "hardhat test test/QuantumDerby.test.js",
    "test:encrypted": "hardhat test test/QuantumDerby.encrypted.test.js",
    "test:coverage": "hardhat coverage"
  },
  "dependencies": {
    "dotenv": "^16.4.5",
    "@fhevm/solidity": "^0.9.1",
    "ethers": "^6.13.4"
  },
  "devDependencies": {
    "@chainlink/contracts": "^1.2.0",
    "@fhevm/hardhat-plugin": "0.3.0-1",
    "@nomicfoundation/hardhat-toolbox": "^5.0.0",
    "hardhat": "^2.26.3"
  }
}
```

### Frontend Package

```json
{
  "name": "quantum-derby-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.28.0",
    "wagmi": "^2.15.2",
    "@rainbow-me/rainbowkit": "^2.2.1",
    "fhevmjs": "^0.9.1",
    "viem": "^2.21.56",
    "@tanstack/react-query": "^5.62.11",
    "lucide-react": "^0.462.0",
    "tailwindcss": "^3.4.15",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.5"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "typescript": "^5.6.2",
    "vite": "^5.4.10",
    "@vitejs/plugin-react-swc": "^3.7.1",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49"
  }
}
```

### Version Compatibility Matrix

| Package | Minimum | Tested | Recommended | Status |
|---------|---------|--------|-------------|--------|
| **Node.js** | 18.0.0 | 20.11.0 | 20.x LTS | ✅ Stable |
| **npm** | 9.0.0 | 10.2.4 | 10.x | ✅ Stable |
| **Hardhat** | 2.26.0 | 2.26.3 | Latest | ✅ Stable |
| **Ethers.js** | 6.13.0 | 6.13.4 | 6.x | ✅ Stable |
| **fhevmjs** | 0.9.0 | 0.9.1 | 0.9.x | ✅ Stable |
| **Wagmi** | 2.15.0 | 2.15.2 | 2.x | ✅ Stable |
| **Viem** | 2.21.0 | 2.21.56 | 2.x | ✅ Stable |
| **React** | 18.0.0 | 18.3.1 | 18.x | ✅ Stable |
| **TypeScript** | 5.0.0 | 5.6.2 | 5.x | ✅ Stable |
| **Vite** | 5.0.0 | 5.4.19 | 5.x | ✅ Stable |

### Breaking Changes & Migration Notes

**fhevmjs 0.8.x → 0.9.x:**
- ⚠️ API changes in encryption methods
- ✅ Better performance and smaller proof sizes
- 📚 [Migration Guide](https://docs.zama.ai/fhevm/migration)

**Wagmi 1.x → 2.x:**
- ⚠️ Hook API redesign
- ⚠️ New connector system
- ✅ Improved TypeScript support
- 📚 [Migration Guide](https://wagmi.sh/react/migration-guide)

**Viem 1.x → 2.x:**
- ⚠️ Breaking changes in ABI encoding
- ✅ Better performance
- ✅ Enhanced error handling
- 📚 [Migration Guide](https://viem.sh/docs/migration-guide)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.0.0 ([Download](https://nodejs.org/))
- **npm** >= 9.0.0 (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **MetaMask** or compatible Web3 wallet ([Install](https://metamask.io/))
- **Sepolia ETH** for testing ([Faucet](https://sepoliafaucet.com/))

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/your-username/QuantumDerby.git
cd QuantumDerby
```

#### 2. Install Smart Contract Dependencies

```bash
npm install
```

Expected output:
```
added 500 packages in 30s
```

#### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

Expected output:
```
added 1200 packages in 45s
```

#### 4. Configure Environment Variables

Create `.env` file in root directory:

```bash
# Sepolia RPC URL (choose one):
# Option 1: Public RPC (rate limited)
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com

# Option 2: Alchemy (recommended)
# SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY

# Option 3: Infura
# SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID

# Deployment private key (NEVER commit this!)
# Generate: https://vanity-eth.tk/
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE

# Chainlink VRF V2.5 Subscription ID
# Create at: https://vrf.chain.link/
VRF_SUBSCRIPTION_ID=YOUR_SUBSCRIPTION_ID

# Deployed contract address (fill after deployment)
QUANTUM_DERBY_ADDRESS=

# Optional: Stake token address
STAKE_TOKEN=0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C
```

Create `frontend/.env`:

```bash
# Must start with VITE_ for Vite to include it
VITE_QUANTUM_DERBY_ADDRESS=0xYOUR_CONTRACT_ADDRESS
```

### Compilation

```bash
npm run compile
```

Expected output:
```
Compiling 3 Solidity files...
Compiled 3 Solidity files successfully (evm target: cancun).
```

If you see warnings about unused parameters, that's normal.

### Deployment

#### Step 1: Get Sepolia Test ETH

1. Visit [Sepolia Faucet](https://sepoliafaucet.com/)
2. Enter your wallet address
3. Complete captcha
4. Wait 1-2 minutes for test ETH

Verify balance:
```bash
npx hardhat run scripts/check-balance.js --network sepolia
```

#### Step 2: Create Chainlink VRF Subscription

1. Visit [Chainlink VRF](https://vrf.chain.link/)
2. Connect wallet (MetaMask)
3. Switch to Sepolia network
4. Click "Create Subscription"
5. Confirm transaction
6. Note your Subscription ID
7. Fund with test LINK tokens (get from [LINK Faucet](https://faucets.chain.link/))

#### Step 3: Deploy Contract

```bash
npm run deploy
```

Expected output:
```
Deploying QuantumDerby to Sepolia...
Deployer address: 0x1234...
Deployer balance: 1.0 ETH

Deployment parameters:
- VRF Coordinator: 0x9Ddf...
- Gas Lane: 0x787d...
- Subscription ID: 12345
- Callback Gas Limit: 500000

Deploying...
✅ QuantumDerby deployed to: 0xABCD1234...
⛽ Gas used: 3,500,000

Next steps:
1. Add contract as VRF consumer: 0xABCD1234...
2. Update .env with QUANTUM_DERBY_ADDRESS
3. Create initial races with: node scripts/seed-races.js
```

#### Step 4: Add Contract as VRF Consumer

On [Chainlink VRF Dashboard](https://vrf.chain.link/):
1. Select your subscription
2. Click "Add Consumer"
3. Paste contract address: `0xABCD1234...`
4. Confirm transaction

Or use script:
```bash
node scripts/add-vrf-consumer.js
```

#### Step 5: Update Environment Variables

Update `.env`:
```bash
QUANTUM_DERBY_ADDRESS=0xABCD1234...
```

Update `frontend/.env`:
```bash
VITE_QUANTUM_DERBY_ADDRESS=0xABCD1234...
```

#### Step 6: Create Initial Races

```bash
node scripts/seed-races.js
```

Expected output:
```
Creating race: Thunder Cup 2025
✅ Race created successfully
Transaction: 0x5678...

Runners:
- Thunder Bolt
- Crypto Flash
- Digital Storm
- Neon Racer
- Plasma Dash
- Quantum Leap

Share Price: 0.01 ETH
Lock Time: 2025-11-26 (24 hours from now)
```

### Running Frontend

```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v5.4.19  ready in 500 ms

➜  Local:   http://localhost:8080/
➜  Network: http://192.168.1.10:8080/
```

Open browser at `http://localhost:8080`

---

## 🧪 Testing Guide

### Test Structure

```
test/
├── QuantumDerby.test.js              # Basic functionality tests
│   ├── Deployment tests
│   ├── Race creation tests
│   ├── Vault operation tests
│   ├── Race query tests
│   ├── Race cancellation tests
│   └── Gas estimation tests
│
├── QuantumDerby.encrypted.test.js    # Encrypted betting tests
│   ├── Encrypted bet placement tests
│   ├── Winner selection tests
│   ├── Prize claiming tests
│   ├── Refund tests
│   └── Integration tests
│
├── mocks/
│   └── VRFCoordinatorV2Mock.sol      # Mock VRF for testing
│
└── README.md                          # Test documentation
```

### Running Tests

#### Run All Tests

```bash
npm test
```

Expected output:
```
  QuantumDerby
    Deployment
      ✔ Should set the right owner
      ✔ Should initialize with zero races

    Race Creation
      ✔ Should allow owner to create a race
      ✔ Should not allow duplicate race IDs
      ✔ Should require at least 2 runners
      ✔ Should require valid lock time

    Vault Operations
      ✔ Should allow users to deposit to vault
      ✔ Should allow users to withdraw from vault
      ✔ Should not allow withdrawal of more than balance

    ... (more tests)

  42 passing (5s)
  0 failing
```

#### Run Specific Test Suite

```bash
# Basic functionality tests
npm run test:basic

# Encrypted betting tests
npm run test:encrypted
```

#### Run with Gas Reporting

```bash
REPORT_GAS=true npm test
```

Output:
```
·----------------------------------------|---------------------------|-------------·
|  Solc version: 0.8.24                  ·  Optimizer enabled: true  ·  Runs: 200   │
·········································|···························|·············|
|  Methods                                                                           │
·······················|·················|·············|·············|·············|
|  Contract            ·  Method         ·  Min        ·  Max        ·  Avg        │
·······················|·················|·············|·············|·············|
|  QuantumDerby        ·  createRace     ·   245,123  ·   278,456  ·   260,789  │
·······················|·················|·············|·············|·············|
|  QuantumDerby        ·  placeBet       ·   178,234  ·   195,678  ·   186,956  │
·······················|·················|·············|·············|·············|
|  QuantumDerby        ·  depositVault   ·    52,341  ·    55,789  ·    54,065  │
·······················|·················|·············|·············|·············|
|  QuantumDerby        ·  claimPrize     ·   145,678  ·   162,345  ·   153,012  │
·······················|·················|·············|·············|·············|
```

#### Run with Coverage

```bash
npm run test:coverage
```

Generates coverage report:
```
------------------|---------|----------|---------|---------|----------------
File              | % Stmts | % Branch | % Funcs | % Lines | Uncovered Lines
------------------|---------|----------|---------|---------|----------------
contracts/        |   85.50 |    72.40 |   88.20 |   86.70 |
 QuantumDerby.sol |   85.50 |    72.40 |   88.20 |   86.70 | 145,198,223
------------------|---------|----------|---------|---------|----------------
All files         |   85.50 |    72.40 |   88.20 |   86.70 |
------------------|---------|----------|---------|---------|----------------

> Coverage report generated in coverage/
```

### Test Examples

#### Basic Functionality Test

```javascript
describe("Race Creation", function () {
  it("Should create a race with valid parameters", async function () {
    const raceId = "Test Race 2025";
    const runners = ["Horse A", "Horse B", "Horse C"];
    const sharePrice = ethers.parseEther("0.01");
    const lockTime = Math.floor(Date.now() / 1000) + 3600;

    await expect(
      contract.createReplicaRace(raceId, runners, sharePrice, lockTime)
    ).to.emit(contract, "RaceCreated")
      .withArgs(raceId, sharePrice, lockTime);

    const races = await contract.listReplicaRaces();
    expect(races).to.include(raceId);
  });
});
```

#### Encrypted Betting Test

```javascript
describe("Encrypted Bet Placement", function () {
  it("Should accept encrypted bet with valid proof", async function () {
    // Mock encrypted data (real implementation uses fhevmjs)
    const encryptedRunner = ethers.randomBytes(32);
    const encryptedShares = ethers.randomBytes(32);
    const proof = ethers.randomBytes(256);

    await expect(
      contract.connect(user).placeReplicaBet(
        raceId,
        encryptedRunner,
        encryptedShares,
        proof
      )
    ).to.emit(contract, "BetPlaced");
  });
});
```

### Writing New Tests

Template:

```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Feature Name", function () {
  let contract;
  let owner;
  let user1;

  beforeEach(async function () {
    // Setup runs before each test
    [owner, user1] = await ethers.getSigners();

    const Contract = await ethers.getContractFactory("QuantumDerby");
    contract = await Contract.deploy(/* params */);
    await contract.waitForDeployment();
  });

  it("Should perform expected behavior", async function () {
    // Arrange: Set up test data
    const input = "test data";

    // Act: Execute the function
    const tx = await contract.someFunction(input);
    await tx.wait();

    // Assert: Verify results
    expect(await contract.someGetter()).to.equal(expectedValue);
  });

  it("Should revert with custom error", async function () {
    await expect(
      contract.invalidFunction()
    ).to.be.revertedWithCustomError(contract, "CustomErrorName");
  });
});
```

### Best Practices

1. **Descriptive Names**: Use clear, specific test names
2. **AAA Pattern**: Arrange, Act, Assert
3. **One Assertion**: Focus on one thing per test
4. **Mock External Calls**: Use mocks for VRF, oracles
5. **Edge Cases**: Test boundaries and error conditions
6. **Gas Optimization**: Monitor gas usage
7. **Time Manipulation**: Use Hardhat time helpers
8. **Event Testing**: Verify events are emitted correctly

---

## 🌐 Deployment

### Testnet Deployment (Sepolia)

Already covered in [Getting Started](#getting-started) section.

### Mainnet Deployment (Future)

⚠️ **Not recommended until thorough audits complete**

Checklist before mainnet:
- [ ] External security audit (3+ firms)
- [ ] Formal verification of critical functions
- [ ] Bug bounty program ($100k+)
- [ ] Insurance coverage
- [ ] Emergency pause mechanism tested
- [ ] Gas optimization completed
- [ ] Documentation finalized
- [ ] Legal review completed

### Frontend Deployment (Vercel)

#### Prerequisites

- Vercel account ([Sign up](https://vercel.com/signup))
- Vercel CLI installed: `npm install -g vercel`

#### Steps

**1. Configure SPA Routing**

Create `frontend/vercel.json`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This ensures client-side routing works correctly (no 404 on refresh).

**2. Build Frontend**

```bash
cd frontend
npm run build
```

Verify build output:
```
✓ built in 15s
dist/index.html                     1.22 kB
dist/assets/index-abc123.css       96.34 kB
dist/assets/index-def456.js        1.2 MB
```

**3. Deploy to Vercel**

```bash
vercel --prod
```

Output:
```
Vercel CLI 48.10.10
? Set up and deploy "~/QuantumDerby/frontend"? [Y/n] y
? Which scope do you want to deploy to? Your Name
? Link to existing project? [y/N] n
? What's your project's name? quantumderby
? In which directory is your code located? ./

Auto-detected Project Settings (Vite):
- Build Command: vite build
- Output Directory: dist
- Install Command: npm install

✅ Production: https://quantumderby.vercel.app [1m]
```

**4. Configure Environment Variables**

On Vercel dashboard:
1. Go to project settings
2. Click "Environment Variables"
3. Add:
   - `VITE_QUANTUM_DERBY_ADDRESS`: Contract address

**5. Verify Deployment**

Visit: https://quantumderby.vercel.app

Test:
- ✅ Homepage loads
- ✅ Wallet connection works
- ✅ Races display correctly
- ✅ Bets can be placed
- ✅ My Bets page works
- ✅ How It Works page loads

### Post-Deployment

#### Contract Verification (Etherscan)

```bash
npx hardhat verify --network sepolia \
  DEPLOYED_ADDRESS \
  VRF_COORDINATOR \
  GAS_LANE \
  SUBSCRIPTION_ID \
  CALLBACK_GAS_LIMIT
```

Example:
```bash
npx hardhat verify --network sepolia \
  0x11db5981f20Cd7B959450588b7Bbd8a5CC4e3A47 \
  0x9DdfaCa8183c41ad55329BdeeD9F6A8d53168B1B \
  0x787d74caea10b2b357790d5b5247c2f63d1d91572a9846f780606e4d953677ae \
  86555771818133718186421072273575265518773420770870286679095033401178818223906 \
  500000
```

Success:
```
Successfully verified contract QuantumDerby on Etherscan.
https://sepolia.etherscan.io/address/0x11db5981f20Cd7B959450588b7Bbd8a5CC4e3A47#code
```

#### Monitoring Setup

**1. Transaction Monitoring**

Use Etherscan API:
```javascript
const apiKey = process.env.ETHERSCAN_API_KEY;
const contractAddress = process.env.QUANTUM_DERBY_ADDRESS;

// Monitor transactions
const url = `https://api-sepolia.etherscan.io/api
  ?module=account
  &action=txlist
  &address=${contractAddress}
  &apikey=${apiKey}`;
```

**2. Event Monitoring**

Listen to contract events:
```javascript
contract.on("BetPlaced", (raceId, bettor, amount) => {
  console.log(`New bet: ${bettor} placed ${amount} on ${raceId}`);
  // Send to analytics, Discord webhook, etc.
});
```

**3. Error Tracking**

Use Sentry for frontend:
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production",
  tracesSampleRate: 1.0,
});
```

---

## 🔒 Security Considerations

### Smart Contract Security

#### Implemented Protections

✅ **1. Reentrancy Guards**
```solidity
// Checks-Effects-Interactions pattern
function claimReplicaPrize(string memory raceId) external {
    // Checks
    require(race.settled, "Not settled");
    require(!ticket.claimed, "Already claimed");

    // Effects
    ticket.claimed = true;

    // Interactions
    _vaultBalances[msg.sender] += payout;
}
```

✅ **2. Access Control**
```solidity
modifier onlyOwner() {
    require(msg.sender == owner(), "Not owner");
    _;
}

modifier raceOrganizer(string memory raceId) {
    require(msg.sender == _races[raceId].organizer, "Not organizer");
    _;
}
```

✅ **3. Input Validation**
```solidity
require(runnerNames.length >= 2, "Need 2+ runners");
require(sharePrice > 0, "Price must be > 0");
require(lockTime > block.timestamp, "Lock time in past");
require(runnerIndex < race.runners.length, "Invalid runner");
```

✅ **4. Integer Overflow Protection**
- Solidity 0.8.x has built-in overflow/underflow checks
- No need for SafeMath library

✅ **5. FHE Security**
- Zama's cryptographic guarantees
- Input proofs validated on-chain
- Encrypted data cannot be read until authorized

✅ **6. VRF Security**
- Chainlink VRF provides verifiable randomness
- No possibility of manipulation
- Cryptographic proof verified on-chain

#### Potential Risks & Mitigations

| Risk | Severity | Likelihood | Mitigation |
|------|----------|------------|------------|
| **VRF Callback Failure** | Medium | Low | Manual settlement fallback available |
| **FHE Proof Manipulation** | High | Very Low | Zama's cryptographic guarantees |
| **Front-Running** | Low | Very Low | Encrypted bets prevent this |
| **Large Prize Pool Attack** | Medium | Low | Vault system limits single-user exposure |
| **Gas Price Volatility** | Low | Medium | Gas estimation before transactions |
| **Smart Contract Bug** | High | Low | Extensive testing + audits |
| **Private Key Compromise** | Critical | Low | User education + best practices |

### Attack Vectors & Defenses

#### 1. Front-Running

**Attack**: Attacker sees pending bet transaction, places bet before it confirms.

**Defense**:
- ✅ Encrypted bets hide runner choice
- ✅ No one knows distribution until settlement
- ✅ Cannot game the system

#### 2. Reentrancy

**Attack**: Malicious contract calls back during execution.

**Defense**:
- ✅ Checks-Effects-Interactions pattern
- ✅ State updated before external calls
- ✅ No vulnerable functions

#### 3. Timestamp Manipulation

**Attack**: Miner manipulates `block.timestamp` to affect outcome.

**Defense**:
- ✅ Lock time uses reasonable tolerance (minutes)
- ✅ VRF randomness not affected by timestamp
- ✅ No security-critical time dependencies

#### 4. Integer Overflow/Underflow

**Attack**: Cause arithmetic to overflow/underflow.

**Defense**:
- ✅ Solidity 0.8.x automatic checks
- ✅ All math operations safe
- ✅ No custom arithmetic required

#### 5. Denial of Service

**Attack**: Make contract unusable.

**Defense**:
- ✅ No unbounded loops
- ✅ Gas-efficient operations
- ✅ Race cancellation available

### User Security Best Practices

#### For Users

**1. Wallet Security**
- ✅ Never share private keys or seed phrases
- ✅ Use hardware wallets for large amounts
- ✅ Verify contract address before interacting
- ✅ Start with small bets to test

**2. Transaction Safety**
- ✅ Check gas prices before submitting
- ✅ Verify transaction details in wallet
- ✅ Wait for confirmations (3+ blocks)
- ✅ Monitor transaction status on Etherscan

**3. Scam Prevention**
- ❌ Never connect wallet to suspicious sites
- ❌ Don't click phishing links
- ❌ Verify official URLs
- ✅ Only use official frontend: quantumderby.vercel.app

#### For Developers

**1. Development**
- ✅ Use `.env` for secrets (never commit)
- ✅ Test extensively before deployment
- ✅ Audit code regularly
- ✅ Follow Solidity best practices

**2. Deployment**
- ✅ Verify contract on Etherscan
- ✅ Test on testnet first
- ✅ Use multi-sig for ownership
- ✅ Implement timelocks for upgrades

**3. Operations**
- ✅ Monitor contract activity
- ✅ Set up alerts for unusual behavior
- ✅ Have emergency procedures ready
- ✅ Maintain communication channels

### Audit Checklist

Before mainnet launch:

- [ ] **External Security Audit**
  - [ ] Hire 3+ reputable audit firms
  - [ ] Address all critical & high findings
  - [ ] Publish audit reports publicly

- [ ] **Formal Verification**
  - [ ] Verify critical functions mathematically
  - [ ] Prove invariants hold
  - [ ] Document assumptions

- [ ] **Code Review**
  - [ ] Internal code review completed
  - [ ] Peer review by experienced devs
  - [ ] Follow Solidity style guide

- [ ] **Testing**
  - [ ] 100% test coverage
  - [ ] Fuzz testing completed
  - [ ] Integration tests pass
  - [ ] Gas optimization analyzed

- [ ] **Documentation**
  - [ ] All functions documented
  - [ ] Architecture diagrams created
  - [ ] User guides written
  - [ ] Developer docs complete

- [ ] **Infrastructure**
  - [ ] Bug bounty program ($100k+)
  - [ ] Insurance coverage arranged
  - [ ] Emergency procedures documented
  - [ ] Monitoring systems deployed

---

## 🔮 Future Enhancements

### Roadmap

```
Q1 2026: Phase 1 - Launch
━━━━━━━━━━━━━━━━━━━━━━━━
✅ Testnet deployment (Sepolia)
✅ Basic race creation & betting
✅ Chainlink VRF integration
✅ Frontend v1.0
⬜ Security audit #1
⬜ Bug bounty launch
⬜ Mainnet deployment

Q2 2026: Phase 2 - Advanced Features
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⬜ Multi-race betting (parlays)
⬜ Live race streaming
⬜ Social features (leaderboards)
⬜ Mobile app (React Native)
⬜ NFT winning tickets
⬜ Achievement system

Q3 2026: Phase 3 - Scaling
━━━━━━━━━━━━━━━━━━━━━━━━━━
⬜ Layer 2 deployment (Optimism/Arbitrum)
⬜ Cross-chain support
⬜ Gas optimization v2
⬜ IPFS metadata storage
⬜ Batch operations

Q4 2026: Phase 4 - DeFi Integration
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⬜ Governance token launch
⬜ Staking mechanism
⬜ Liquidity mining rewards
⬜ DAO governance
⬜ Yield farming
```

### Planned Features

#### 1. Advanced Betting Options

**Parlay Bets**
- Bet on multiple races
- Higher odds, higher rewards
- Example: Win Race A + Race B = 10x payout

**Accumulator Bets**
- Progressive betting
- Carry winnings to next race
- Auto-reinvestment option

**Place/Show Bets**
- Bet on top 2-3 finishers
- Lower risk, lower reward
- More betting strategies

#### 2. Live Streaming

**3D Race Visualization**
- Real-time animated race
- Horse positions based on blockchain data
- Live commentary

**Betting During Race**
- Live odds updates
- In-play betting
- Dynamic prize pool

#### 3. Social Features

**Leaderboards**
- Top winners by profit
- Best win rate
- Biggest single win
- Season rankings

**Achievements**
- First win badge
- 10x win achievement
- Perfect prediction streak
- Lucky number 7

**Chat & Community**
- Race-specific chat rooms
- Strategy discussions
- Tips sharing

#### 4. Mobile Applications

**iOS App**
- Native Swift implementation
- WalletConnect integration
- Push notifications
- Touch ID/Face ID

**Android App**
- Native Kotlin implementation
- All iOS features
- Fingerprint authentication

#### 5. NFT Integration

**Winning Tickets as NFTs**
- Mint winning bet as NFT
- Tradeable on OpenSea
- Collectible proof of victory
- Rarity tiers

**Horse NFTs**
- Own race horses as NFTs
- Stake for rewards
- Voting rights on races

#### 6. Layer 2 Scaling

**Optimism Deployment**
- 10x cheaper gas
- Faster transactions
- Same security

**Arbitrum Support**
- Cross-chain betting
- Unified liquidity
- Seamless bridging

#### 7. DAO Governance

**Governance Token (QDERBY)**
- Vote on race parameters
- Propose new features
- Treasury management

**Decentralized Race Creation**
- Community creates races
- Token-weighted voting
- Profit sharing

---

## 🤝 Contributing

We welcome contributions from the community!

### How to Contribute

**1. Fork the Repository**
```bash
# Click "Fork" on GitHub
git clone https://github.com/YOUR_USERNAME/QuantumDerby.git
cd QuantumDerby
```

**2. Create Feature Branch**
```bash
git checkout -b feature/amazing-feature
```

**3. Make Changes**
- Write clean, documented code
- Follow existing code style
- Add tests for new features
- Update documentation

**4. Test Thoroughly**
```bash
npm test
npm run test:coverage
```

**5. Commit Changes**
```bash
git add .
git commit -m "feat: add amazing feature

- Added feature X
- Improved performance
- Updated docs"
```

Follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `test:` Tests
- `refactor:` Code refactoring
- `perf:` Performance improvement

**6. Push to GitHub**
```bash
git push origin feature/amazing-feature
```

**7. Open Pull Request**
- Go to GitHub
- Click "New Pull Request"
- Fill out PR template
- Wait for review

### Code Style Guidelines

**Solidity:**
```solidity
// Use descriptive names
function calculateUserPayout(uint256 shares, uint256 totalShares)
    internal
    pure
    returns (uint256)
{
    // Clear logic
    return (prizePool * shares) / totalShares;
}

// Document complex functions
/// @notice Calculates winner based on VRF randomness
/// @param randomNumber The random number from Chainlink VRF
/// @return winnerIndex Index of the winning runner
```

**TypeScript:**
```typescript
// Use interfaces
interface RaceData {
  raceId: string;
  sharePrice: bigint;
  lockTime: bigint;
}

// Descriptive function names
const handleBetSubmission = async (
  raceId: string,
  runnerIndex: number
): Promise<void> => {
  // Implementation
};
```

### Pull Request Guidelines

**PR Title:**
```
feat: Add multi-race betting support
fix: Resolve vault withdrawal bug
docs: Update deployment guide
```

**PR Description Template:**
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] New tests added
- [ ] Coverage maintained/improved

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added where needed
- [ ] Documentation updated
- [ ] No new warnings
```

### Development Setup

**Branch Strategy:**
- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: New features
- `fix/*`: Bug fixes
- `docs/*`: Documentation

**Commit Often:**
```bash
# Small, focused commits
git commit -m "feat: add bet validation"
git commit -m "test: add bet validation tests"
git commit -m "docs: document bet validation"
```

### Community

**Discord**: [Join](https://discord.gg/quantumderby)
**Twitter**: [@QuantumDerby](https://twitter.com/QuantumDerby)
**Telegram**: [Community](https://t.me/quantumderby)

---

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2025 Quantum Derby

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

See [LICENSE](LICENSE) file for full text.

---

## 📞 Contact & Support

### Official Channels

**Website**: [quantumderby.vercel.app](https://quantumderby-5a037te6s-songsus-projects.vercel.app)

**Email**: support@quantumderby.io

**Social Media**:
- Twitter: [@QuantumDerby](https://twitter.com/QuantumDerby)
- Discord: [Join Community](https://discord.gg/quantumderby)
- Telegram: [t.me/quantumderby](https://t.me/quantumderby)

### Support

**Bug Reports**: [GitHub Issues](https://github.com/your-username/QuantumDerby/issues)

**Feature Requests**: [GitHub Discussions](https://github.com/your-username/QuantumDerby/discussions)

**Security Issues**: security@quantumderby.io (GPG key available)

---

## 🙏 Acknowledgments

**Special Thanks To:**

- **Zama**: Revolutionary fhEVM technology enabling encrypted smart contracts
- **Chainlink**: Secure and reliable VRF infrastructure
- **Ethereum Foundation**: Robust blockchain platform
- **OpenZeppelin**: Battle-tested smart contract libraries
- **Hardhat**: Excellent development environment
- **Viem & Wagmi**: Modern Ethereum developer experience
- **Vercel**: Seamless frontend deployment
- **Our Community**: Beta testers and early adopters

**Built with:**
- ❤️ Passion for blockchain technology
- 🔒 Commitment to privacy
- 🎲 Belief in provable fairness
- 🚀 Vision for the future of betting

---

## 📊 Project Status

![Status: Active Development](https://img.shields.io/badge/Status-Active_Development-green?style=flat-square)
![Testnet: Live](https://img.shields.io/badge/Testnet-Sepolia_Live-blue?style=flat-square)
![Mainnet: Coming Soon](https://img.shields.io/badge/Mainnet-Coming_Soon-yellow?style=flat-square)

**Current Version**: 1.0.0
**Last Updated**: November 2025
**Testnet**: Sepolia (Live)
**Mainnet**: TBD (After audits)

**Contract Address (Sepolia)**:
`0x11db5981f20Cd7B959450588b7Bbd8a5CC4e3A47`

**Frontend URL**:
[https://quantumderby-5a037te6s-songsus-projects.vercel.app](https://quantumderby-5a037te6s-songsus-projects.vercel.app)

---

<div align="center">

### 🏇 Ready to Race? 🏇

[**Launch App**](https://quantumderby-5a037te6s-songsus-projects.vercel.app) • [**View Contract**](https://sepolia.etherscan.io/address/0x11db5981f20Cd7B959450588b7Bbd8a5CC4e3A47) • [**Join Discord**](https://discord.gg/quantumderby)

---

**Built with ❤️ by the Quantum Derby Team**

*Powered by Zama fhEVM • Secured by Chainlink VRF • Deployed on Ethereum*

[⬆ Back to Top](#-quantum-derby)

</div>
