import type { Address } from "viem";

export const QUANTUM_DERBY_ADDRESS: Address =
    (import.meta.env.VITE_QUANTUM_DERBY_ADDRESS as Address) ||
    "0x0000000000000000000000000000000000000000";

export const QUANTUM_DERBY_ABI = [
    // Vault functions
    {
        type: "function",
        name: "depositToVault",
        stateMutability: "payable",
        inputs: [],
        outputs: [],
    },
    {
        type: "function",
        name: "withdrawFromVault",
        stateMutability: "nonpayable",
        inputs: [{ name: "amount", type: "uint256" }],
        outputs: [],
    },
    {
        type: "function",
        name: "getVaultBalance",
        stateMutability: "view",
        inputs: [{ name: "user", type: "address" }],
        outputs: [{ name: "", type: "uint256" }],
    },
    {
        type: "function",
        name: "vaultBalances",
        stateMutability: "view",
        inputs: [{ name: "user", type: "address" }],
        outputs: [{ name: "", type: "uint256" }],
    },
    // Race query functions
    {
        type: "function",
        name: "listReplicaRaces",
        stateMutability: "view",
        inputs: [],
        outputs: [{ name: "", type: "string[]" }],
    },
    {
        type: "function",
        name: "getReplicaRace",
        stateMutability: "view",
        inputs: [{ name: "raceId", type: "string" }],
        outputs: [
            { name: "organizer", type: "address" },
            { name: "sharePrice", type: "uint256" },
            { name: "lockTime", type: "uint256" },
            { name: "prizePool", type: "uint256" },
            { name: "cancelled", type: "bool" },
            { name: "settled", type: "bool" },
            { name: "publiclyDecryptable", type: "bool" },
            { name: "winningRunner", type: "uint8" },
        ],
    },
    {
        type: "function",
        name: "getReplicaRunners",
        stateMutability: "view",
        inputs: [{ name: "raceId", type: "string" }],
        outputs: [
            {
                name: "",
                type: "tuple[]",
                components: [
                    { name: "name", type: "string" },
                    { name: "revealedShares", type: "uint64" },
                    { name: "totalShares", type: "uint256" },
                ],
            },
        ],
    },
    {
        type: "function",
        name: "getMyBet",
        stateMutability: "view",
        inputs: [
            { name: "raceId", type: "string" },
            { name: "bettor", type: "address" },
        ],
        outputs: [
            { name: "exists", type: "bool" },
            { name: "revealedRunnerIndex", type: "uint8" },
            { name: "claimed", type: "bool" },
            { name: "shareCount", type: "uint64" },
        ],
    },
    // Betting functions
    {
        type: "function",
        name: "placeReplicaBet",
        stateMutability: "nonpayable",
        inputs: [
            { name: "raceId", type: "string" },
            { name: "encryptedRunnerIndex", type: "bytes32" },
            { name: "encryptedShareCount", type: "bytes32" },
            { name: "inputProof", type: "bytes" },
        ],
        outputs: [],
    },
    // VRF and settlement functions
    {
        type: "function",
        name: "requestWinnerSelection",
        stateMutability: "nonpayable",
        inputs: [{ name: "raceId", type: "string" }],
        outputs: [],
    },
    {
        type: "function",
        name: "settleReplicaRaceManual",
        stateMutability: "nonpayable",
        inputs: [
            { name: "raceId", type: "string" },
            { name: "winningRunner", type: "uint8" },
        ],
        outputs: [],
    },
    // Prize claiming
    {
        type: "function",
        name: "claimReplicaPrize",
        stateMutability: "nonpayable",
        inputs: [{ name: "raceId", type: "string" }],
        outputs: [],
    },
    {
        type: "function",
        name: "claimReplicaRefund",
        stateMutability: "nonpayable",
        inputs: [{ name: "raceId", type: "string" }],
        outputs: [],
    },
];
