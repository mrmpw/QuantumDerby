// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint8, euint64, externalEuint8, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";
import { VRFCoordinatorV2Interface } from "./interfaces/VRFCoordinatorV2Interface.sol";
import { VRFConsumerBaseV2 } from "./interfaces/VRFConsumerBaseV2.sol";

/**
 * @title Quantum Derby
 * @notice Encrypted parimutuel horse-race betting with vault system and Chainlink VRF for fair winner selection.
 * @dev Uses fhEVM 0.9.1 to encrypt runner indices, and Chainlink VRF v2 for provably random winner selection.
 */
contract QuantumDerby is ZamaEthereumConfig, VRFConsumerBaseV2 {
    struct Runner {
        string name;
        euint64 encryptedTotalShares;  // Encrypted total shares
        bytes32 sharesHandle;
        uint64 revealedShares;  // Only revealed after lockTime
    }

    struct RunnerView {
        string name;
        uint64 revealedShares;
        uint256 totalShares;  // For frontend compatibility, shows 0 until revealed
    }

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
        bool exposuresRevealed;
        uint8 winningRunner;
        uint256 vrfRequestId;  // VRF request ID for randomness
        bool vrfFulfilled;     // Whether VRF has been fulfilled
        Runner[] runners;
        address[] bettors;
    }

    struct BetTicket {
        bool exists;
        euint8 encryptedRunnerIndex;  // Encrypted runner index
        bytes32 runnerIndexHandle;
        euint64 encryptedShareCount;  // Encrypted share count
        bytes32 shareCountHandle;
        uint8 revealedRunnerIndex;
        uint64 revealedShareCount;
        bool claimed;
    }

    // Vault balances for each user
    mapping(address => uint256) public vaultBalances;

    mapping(string => Race) private races;
    mapping(string => mapping(address => BetTicket)) private tickets;
    mapping(uint256 => string) private vrfRequestToRaceId;  // VRF request ID to race ID mapping
    string[] private raceIds;

    // Chainlink VRF variables
    VRFCoordinatorV2Interface private immutable i_vrfCoordinator;
    bytes32 private immutable i_gasLane;
    uint256 private immutable i_subscriptionId;  // Changed to uint256 for VRF V2.5
    uint32 private immutable i_callbackGasLimit;
    uint16 private constant REQUEST_CONFIRMATIONS = 3;
    uint32 private constant NUM_WORDS = 1;

    event VaultDeposit(address indexed user, uint256 amount);
    event VaultWithdrawal(address indexed user, uint256 amount);
    event RaceCreated(string indexed raceId, address indexed organizer, uint256 sharePrice, uint256 lockTime);
    event BetPlaced(string indexed raceId, address indexed bettor, uint64 shares);
    event BetEdited(string indexed raceId, address indexed bettor);
    event ExposureRevealRequested(string indexed raceId, bytes32[] handles);
    event ExposureRevealed(string indexed raceId, uint64[] exposures);
    event WinnerSelectionRequested(string indexed raceId, uint256 requestId);
    event WinnerSelected(string indexed raceId, uint8 winningRunner);
    event RaceSettled(string indexed raceId, uint8 winningRunner);
    event PrizeClaimed(string indexed raceId, address indexed bettor, uint256 amount);
    event RefundClaimed(string indexed raceId, address indexed bettor, uint256 amount);
    event RaceCancelled(string indexed raceId);

    error RaceExists();
    error RaceMissing();
    error InvalidRunner();
    error InvalidFee();
    error InvalidDuration();
    error AlreadyBet();
    error BetNotFound();
    error BettingClosed();
    error NotOrganizer();
    error AlreadyPubliclyDecryptable();
    error NotPubliclyDecryptable();
    error NotSettled();
    error NotWinner();
    error AlreadyClaimed();
    error NotRefundable();
    error InsufficientVaultBalance();
    error InvalidAmount();

    uint256 public constant MIN_SHARE_PRICE = 0.0001 ether;
    uint256 public constant MIN_DURATION = 15 minutes;
    uint256 public constant MAX_DURATION = 90 days;  // Allow up to 90 days for races

    /**
     * @notice Constructor
     * @param vrfCoordinatorV2 Address of Chainlink VRF Coordinator
     * @param gasLane Key hash for Chainlink VRF (determines gas price ceiling)
     * @param subscriptionId Chainlink VRF subscription ID
     * @param callbackGasLimit Gas limit for VRF callback
     */
    constructor(
        address vrfCoordinatorV2,
        bytes32 gasLane,
        uint256 subscriptionId,
        uint32 callbackGasLimit
    ) VRFConsumerBaseV2(vrfCoordinatorV2) {
        i_vrfCoordinator = VRFCoordinatorV2Interface(vrfCoordinatorV2);
        i_gasLane = gasLane;
        i_subscriptionId = subscriptionId;
        i_callbackGasLimit = callbackGasLimit;
    }

    /**
     * @notice Deposit ETH into the vault
     */
    function depositToVault() external payable {
        if (msg.value == 0) revert InvalidAmount();
        vaultBalances[msg.sender] += msg.value;
        emit VaultDeposit(msg.sender, msg.value);
    }

    /**
     * @notice Withdraw ETH from the vault
     * @param amount Amount to withdraw in wei
     */
    function withdrawFromVault(uint256 amount) external {
        if (amount == 0) revert InvalidAmount();
        if (vaultBalances[msg.sender] < amount) revert InsufficientVaultBalance();

        vaultBalances[msg.sender] -= amount;
        (bool sent, ) = payable(msg.sender).call{ value: amount }("");
        require(sent, "Withdrawal failed");

        emit VaultWithdrawal(msg.sender, amount);
    }

    /**
     * @notice Get vault balance for an address
     * @param user Address to check
     * @return Vault balance in wei
     */
    function getVaultBalance(address user) external view returns (uint256) {
        return vaultBalances[user];
    }

    function createReplicaRace(
        string memory raceId,
        string memory title,
        string[] memory runnerNames,
        uint256 sharePrice,
        uint256 duration
    ) external {
        Race storage race = races[raceId];
        if (race.exists) revert RaceExists();
        if (runnerNames.length < 2 || runnerNames.length > 10) revert InvalidRunner();
        if (sharePrice < MIN_SHARE_PRICE) revert InvalidFee();
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidDuration();

        race.exists = true;
        race.raceId = raceId;
        race.organizer = msg.sender;
        race.sharePrice = sharePrice;
        race.lockTime = block.timestamp + duration;
        race.winningRunner = type(uint8).max;

        for (uint8 i = 0; i < runnerNames.length; i++) {
            race.runners.push();
            Runner storage runner = race.runners[i];
            runner.name = runnerNames[i];
            runner.encryptedTotalShares = FHE.asEuint64(0);  // Initialize with encrypted 0
            FHE.allowThis(runner.encryptedTotalShares);
            runner.sharesHandle = FHE.toBytes32(runner.encryptedTotalShares);
            runner.revealedShares = 0;
        }

        raceIds.push(raceId);
        emit RaceCreated(raceId, msg.sender, sharePrice, race.lockTime);
    }

    function placeReplicaBet(
        string memory raceId,
        externalEuint8 encryptedRunnerIndex,
        externalEuint64 encryptedShareCount,
        bytes calldata inputProof
    ) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        if (race.cancelled) revert BettingClosed();
        if (block.timestamp >= race.lockTime) revert BettingClosed();

        BetTicket storage ticket = tickets[raceId][msg.sender];
        if (ticket.exists) revert AlreadyBet();

        // Validate and convert encrypted inputs to FHE types using fromExternal
        euint8 betRunnerIndex = FHE.fromExternal(encryptedRunnerIndex, inputProof);
        euint64 betShareCount = FHE.fromExternal(encryptedShareCount, inputProof);

        FHE.allowThis(betRunnerIndex);
        FHE.allowThis(betShareCount);

        // Since values are encrypted, we can't calculate exact cost now
        // We'll handle payment during the reveal phase when values are decrypted
        // For now, just check user has some minimum vault balance
        uint256 minBalance = 0.01 ether;
        if (vaultBalances[msg.sender] < minBalance) revert InsufficientVaultBalance();

        // Store encrypted ticket
        ticket.exists = true;
        ticket.encryptedRunnerIndex = betRunnerIndex;
        ticket.runnerIndexHandle = FHE.toBytes32(betRunnerIndex);
        ticket.encryptedShareCount = betShareCount;
        ticket.shareCountHandle = FHE.toBytes32(betShareCount);
        ticket.revealedRunnerIndex = type(uint8).max;
        ticket.revealedShareCount = 0;
        ticket.claimed = false;

        // We need to add encrypted shares to the corresponding runner
        // Since we don't know which runner, we need to add to ALL runners conditionally
        for (uint8 i = 0; i < race.runners.length; i++) {
            Runner storage runner = race.runners[i];
            // Create a condition: if betRunnerIndex == i, add betShareCount, else add 0
            euint8 currentIndex = FHE.asEuint8(i);
            // Check if this is the selected runner
            euint64 sharesToAdd = FHE.select(
                FHE.eq(betRunnerIndex, currentIndex),  // condition
                betShareCount,  // if true, add the bet shares
                FHE.asEuint64(0)  // if false, add 0
            );
            // Add encrypted shares
            runner.encryptedTotalShares = FHE.add(runner.encryptedTotalShares, sharesToAdd);
            FHE.allowThis(runner.encryptedTotalShares);
            runner.sharesHandle = FHE.toBytes32(runner.encryptedTotalShares);
        }

        race.bettors.push(msg.sender);

        // Emit event - share count is encrypted on-chain but we emit 0 as placeholder
        emit BetPlaced(raceId, msg.sender, 0);
    }

    // editReplicaBet removed - not compatible with fully encrypted bets

    /**
     * @notice Request to reveal all encrypted data (runner indices, share counts, and runner totals)
     * @dev This makes all bet choices and share counts publicly decryptable
     */
    function requestReplicaExposureReveal(string memory raceId) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        if (race.organizer != msg.sender) revert NotOrganizer();
        if (race.cancelled) revert BettingClosed();
        if (block.timestamp < race.lockTime) revert BettingClosed();
        if (race.publiclyDecryptable || race.settled) revert AlreadyPubliclyDecryptable();

        // Mark all bettor tickets as publicly decryptable
        uint256 len = race.bettors.length;
        bytes32[] memory handles = new bytes32[](len * 2 + race.runners.length);
        uint256 handleIndex = 0;

        for (uint256 i = 0; i < len; i++) {
            address bettor = race.bettors[i];
            BetTicket storage ticket = tickets[raceId][bettor];

            // Make runner index decryptable
            ticket.encryptedRunnerIndex = FHE.makePubliclyDecryptable(ticket.encryptedRunnerIndex);
            ticket.runnerIndexHandle = FHE.toBytes32(ticket.encryptedRunnerIndex);
            handles[handleIndex++] = ticket.runnerIndexHandle;

            // Make share count decryptable
            ticket.encryptedShareCount = FHE.makePubliclyDecryptable(ticket.encryptedShareCount);
            ticket.shareCountHandle = FHE.toBytes32(ticket.encryptedShareCount);
            handles[handleIndex++] = ticket.shareCountHandle;
        }

        // Make runner total shares decryptable
        for (uint8 i = 0; i < race.runners.length; i++) {
            Runner storage runner = race.runners[i];
            runner.encryptedTotalShares = FHE.makePubliclyDecryptable(runner.encryptedTotalShares);
            runner.sharesHandle = FHE.toBytes32(runner.encryptedTotalShares);
            handles[handleIndex++] = runner.sharesHandle;
        }

        race.publiclyDecryptable = true;
        race.exposuresRevealed = false;

        emit ExposureRevealRequested(raceId, handles);
    }

    /**
     * @notice Finalize exposure reveal with proof
     * @dev Reveals which runner each bettor chose
     */
    function finalizeReplicaExposureReveal(
        string memory raceId,
        bytes calldata abiEncodedExposures,
        bytes calldata proof
    ) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        if (!race.publiclyDecryptable) revert NotPubliclyDecryptable();
        if (race.exposuresRevealed) revert AlreadyPubliclyDecryptable();

        uint256 len = race.bettors.length;
        bytes32[] memory handles = new bytes32[](len);
        for (uint256 i = 0; i < len; i++) {
            address bettor = race.bettors[i];
            handles[i] = tickets[raceId][bettor].runnerIndexHandle;
        }

        FHE.checkSignatures(handles, abiEncodedExposures, proof);

        uint8[] memory decoded = abi.decode(abiEncodedExposures, (uint8[]));
        require(decoded.length == len, "Exposure length mismatch");

        // Store revealed runner indices
        for (uint256 i = 0; i < len; i++) {
            address bettor = race.bettors[i];
            BetTicket storage ticket = tickets[raceId][bettor];
            ticket.revealedRunnerIndex = decoded[i];
            ticket.runnerIndexHandle = bytes32(0);
        }
        race.exposuresRevealed = true;

        // We don't emit the actual indices to preserve some privacy on-chain
        uint64[] memory emptyArray;
        emit ExposureRevealed(raceId, emptyArray);
    }

    function isExposuresPubliclyDecryptable(string memory raceId) external view returns (bool[] memory) {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();

        bool[] memory decryptable = new bool[](race.bettors.length);
        for (uint256 i = 0; i < race.bettors.length; i++) {
            address bettor = race.bettors[i];
            BetTicket storage ticket = tickets[raceId][bettor];
            decryptable[i] = FHE.isPubliclyDecryptable(ticket.encryptedRunnerIndex);
        }
        return decryptable;
    }

    /**
     * @notice Request Chainlink VRF to select a random winner
     * @param raceId The race ID to select winner for
     */
    function requestWinnerSelection(string memory raceId) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        if (race.organizer != msg.sender) revert NotOrganizer();
        if (race.cancelled) revert BettingClosed();
        if (block.timestamp < race.lockTime) revert BettingClosed();
        if (race.settled) revert AlreadyPubliclyDecryptable();
        if (race.vrfRequestId != 0) revert AlreadyPubliclyDecryptable();  // Already requested

        // Request randomness from Chainlink VRF
        uint256 requestId = i_vrfCoordinator.requestRandomWords(
            i_gasLane,
            i_subscriptionId,
            REQUEST_CONFIRMATIONS,
            i_callbackGasLimit,
            NUM_WORDS
        );

        race.vrfRequestId = requestId;
        vrfRequestToRaceId[requestId] = raceId;

        emit WinnerSelectionRequested(raceId, requestId);
    }

    /**
     * @notice Chainlink VRF callback - called by VRF Coordinator with random number
     * @param requestId The VRF request ID
     * @param randomWords Array of random numbers
     */
    function fulfillRandomWords(uint256 requestId, uint256[] memory randomWords) internal override {
        string memory raceId = vrfRequestToRaceId[requestId];
        Race storage race = races[raceId];

        if (!race.exists || race.vrfRequestId != requestId) {
            return;  // Invalid request
        }

        // Use the random number to select a winner
        uint256 randomNumber = randomWords[0];
        uint8 winningRunner = uint8(randomNumber % race.runners.length);

        race.settled = true;
        race.winningRunner = winningRunner;
        race.vrfFulfilled = true;

        emit WinnerSelected(raceId, winningRunner);
        emit RaceSettled(raceId, winningRunner);
    }

    /**
     * @notice Manually settle race (fallback for testing or if VRF fails)
     * @param raceId The race ID
     * @param winningRunner The winning runner index (or 255 for no winner)
     */
    function settleReplicaRaceManual(string memory raceId, uint8 winningRunner) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        if (race.organizer != msg.sender) revert NotOrganizer();
        if (race.cancelled) revert BettingClosed();
        if (block.timestamp < race.lockTime) revert BettingClosed();
        if (winningRunner >= race.runners.length && winningRunner != type(uint8).max) revert InvalidRunner();
        if (race.settled) revert AlreadyPubliclyDecryptable();

        race.settled = true;
        race.winningRunner = winningRunner;

        emit RaceSettled(raceId, winningRunner);
    }

    function cancelReplicaRace(string memory raceId) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        if (race.organizer != msg.sender) revert NotOrganizer();
        if (race.settled) revert AlreadyPubliclyDecryptable();

        race.cancelled = true;
        race.publiclyDecryptable = false;

        emit RaceCancelled(raceId);
    }

    function claimReplicaPrize(string memory raceId) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        if (!race.settled || race.cancelled) revert NotSettled();
        if (race.winningRunner == type(uint8).max) revert NotWinner();

        BetTicket storage ticket = tickets[raceId][msg.sender];
        if (!ticket.exists) revert NotWinner();
        if (ticket.claimed) revert AlreadyClaimed();

        // Check if data has been revealed
        uint8 bettorRunnerIndex = ticket.revealedRunnerIndex;
        uint64 shareCount = ticket.revealedShareCount;

        if (bettorRunnerIndex == type(uint8).max || shareCount == 0) {
            // Data not revealed yet - cannot claim without revealing
            revert NotWinner();
        }

        if (bettorRunnerIndex != race.winningRunner) revert NotWinner();

        uint64 totalWinningShares = race.runners[race.winningRunner].revealedShares;
        require(totalWinningShares > 0, "No winning shares");
        uint256 payout = (race.prizePool * shareCount) / totalWinningShares;

        ticket.claimed = true;

        // Credit payout to vault balance instead of direct transfer
        vaultBalances[msg.sender] += payout;

        emit PrizeClaimed(raceId, msg.sender, payout);
    }

    function claimReplicaRefund(string memory raceId) external {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();

        BetTicket storage ticket = tickets[raceId][msg.sender];
        if (!ticket.exists) revert NotRefundable();
        if (ticket.claimed) revert AlreadyClaimed();

        bool refundable = race.cancelled || (race.settled && race.winningRunner == type(uint8).max);
        if (!refundable) revert NotRefundable();

        // Need revealed share count for refund calculation
        uint64 shareCount = ticket.revealedShareCount;
        if (shareCount == 0) revert NotRefundable();  // Must reveal first

        ticket.claimed = true;
        uint256 refundAmount = uint256(shareCount) * race.sharePrice;

        // Credit refund to vault balance instead of direct transfer
        vaultBalances[msg.sender] += refundAmount;

        emit RefundClaimed(raceId, msg.sender, refundAmount);
    }

    function getReplicaRace(string memory raceId)
        external
        view
        returns (
            address organizer,
            uint256 sharePrice,
            uint256 lockTime,
            uint256 prizePool,
            bool cancelled,
            bool settled,
            bool publiclyDecryptable,
            uint8 winningRunner
        )
    {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        return (
            race.organizer,
            race.sharePrice,
            race.lockTime,
            race.prizePool,
            race.cancelled,
            race.settled,
            race.publiclyDecryptable,
            race.winningRunner
        );
    }

    function getReplicaRunners(string memory raceId) external view returns (RunnerView[] memory) {
        Race storage race = races[raceId];
        if (!race.exists) revert RaceMissing();
        RunnerView[] memory snapshot = new RunnerView[](race.runners.length);
        for (uint8 i = 0; i < race.runners.length; i++) {
            Runner storage runner = race.runners[i];
            snapshot[i] = RunnerView({
                name: runner.name,
                revealedShares: runner.revealedShares,
                totalShares: 0  // Always return 0 - shares are encrypted
            });
        }
        return snapshot;
    }

    function listReplicaRaces() external view returns (string[] memory) {
        return raceIds;
    }

    function getMyBet(string memory raceId, address bettor)
        external
        view
        returns (
            bool exists,
            uint8 revealedRunnerIndex,
            bool claimed,
            uint64 shareCount
        )
    {
        BetTicket storage ticket = tickets[raceId][bettor];
        return (ticket.exists, ticket.revealedRunnerIndex, ticket.claimed, ticket.revealedShareCount);
    }
}
