import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { QUANTUM_DERBY_ADDRESS, QUANTUM_DERBY_ABI } from "@/constants/contracts";
import type { Address, Hash } from "viem";
import { sepolia } from "wagmi/chains";
import { encryptBetData, initializeFHE } from "@/lib/fhe";

export type RunnerView = {
    index: number;
    name: string;
    totalShares: number;
    revealedShares: number;
};

export type RaceStatus = "active" | "locked" | "settled" | "cancelled" | "pending";

export type RaceView = {
    raceId: string;
    organizer: Address;
    sharePrice: bigint;
    lockTime: bigint;
    prizePool: bigint;
    cancelled: boolean;
    settled: boolean;
    publiclyDecryptable: boolean;
    winningRunner: number;
    status: RaceStatus;
    runners: RunnerView[];
    myBet?: {
        exists: boolean;
        runnerIndex: number;
        claimed: boolean;
    };
};

type FetchRunnerTuple = [string, bigint, bigint]; // [name, revealedShares, totalShares]

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

export const useQuantumDerby = () => {
    const { address } = useAccount();
    const publicClient = usePublicClient({ chainId: sepolia.id });
    const { writeContractAsync } = useWriteContract();
    const hasContract = QUANTUM_DERBY_ADDRESS !== ZERO_ADDRESS;

    // Query vault balance
    const vaultBalanceQuery = useQuery({
        queryKey: ["vault-balance", address],
        enabled: Boolean(publicClient && hasContract && address),
        queryFn: async (): Promise<bigint> => {
            if (!publicClient || !hasContract || !address) {
                return 0n;
            }
            const balance = await publicClient.readContract({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "getVaultBalance",
                args: [address],
            });
            return balance as bigint;
        },
        refetchInterval: 10000,
    });

    const racesQuery = useQuery({
        queryKey: ["quantum-derby", address],
        enabled: Boolean(publicClient && hasContract),
        queryFn: async (): Promise<RaceView[]> => {
            if (!publicClient || !hasContract) {
                return [];
            }

            const ids = (await publicClient.readContract({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "listReplicaRaces",
            })) as string[];

            const now = BigInt(Math.floor(Date.now() / 1000));

            const races = await Promise.all(
                ids.map(async (raceId) => {
                    const [rawRace, rawRunners] = await Promise.all([
                        publicClient.readContract({
                            address: QUANTUM_DERBY_ADDRESS,
                            abi: QUANTUM_DERBY_ABI,
                            functionName: "getReplicaRace",
                            args: [raceId],
                        }) as Promise<[Address, bigint, bigint, bigint, boolean, boolean, boolean, number]>,
                        publicClient.readContract({
                            address: QUANTUM_DERBY_ADDRESS,
                            abi: QUANTUM_DERBY_ABI,
                            functionName: "getReplicaRunners",
                            args: [raceId],
                        }) as Promise<FetchRunnerTuple[]>,
                    ]);

                    let myBet: [boolean, number, boolean, bigint] | undefined;
                    if (address) {
                        myBet = (await publicClient.readContract({
                            address: QUANTUM_DERBY_ADDRESS,
                            abi: QUANTUM_DERBY_ABI,
                            functionName: "getMyBet",
                            args: [raceId, address],
                        })) as [boolean, number, boolean, bigint];
                    }

                    const [organizer, sharePrice, lockTime, prizePool, cancelled, settled, publiclyDecryptable, winningRunner] =
                        rawRace;

                    const runners: RunnerView[] = rawRunners.map((runner, idx) => {
                        // Handle both array and object format from viem
                        const name = typeof runner === 'object' && 'name' in runner ? runner.name : runner[0];
                        const revealedShares = typeof runner === 'object' && 'revealedShares' in runner ? runner.revealedShares : runner[1];
                        const totalShares = typeof runner === 'object' && 'totalShares' in runner ? runner.totalShares : runner[2];
                        return {
                            index: idx,
                            name: name || '',
                            totalShares: Number(totalShares),
                            revealedShares: Number(revealedShares),
                        };
                    });

                    let status: RaceStatus;
                    if (cancelled) {
                        status = "cancelled";
                    } else if (!settled && lockTime > now) {
                        status = "active";
                    } else if (!settled && lockTime <= now) {
                        status = "locked";
                    } else if (settled && winningRunner !== 255) {
                        status = "settled";
                    } else {
                        status = "pending";
                    }

                    return {
                        raceId,
                        organizer,
                        sharePrice,
                        lockTime,
                        prizePool,
                        cancelled,
                        settled,
                        publiclyDecryptable,
                        winningRunner,
                        status,
                        runners,
                        myBet: myBet
                            ? {
                                  exists: myBet[0],
                                  runnerIndex: myBet[1],
                                  claimed: myBet[2],
                              }
                            : undefined,
                    };
                })
            );

            return races;
        },
        refetchInterval: 15000,
    });

    const waitForConfirmation = useCallback(
        async (hash: Hash) => {
            if (!publicClient) throw new Error("Public client is not available");
            return publicClient.waitForTransactionReceipt({ hash });
        },
        [publicClient]
    );

    const placeBet = useCallback(
        async (raceId: string, runnerIndex: number, shareCount: number, sharePrice: bigint) => {
            if (!address) throw new Error("Please connect your wallet");
            if (!hasContract) throw new Error("Contract address is not configured");
            if (!Number.isFinite(shareCount) || shareCount <= 0) throw new Error("Share count must be greater than zero");
            if (!Number.isFinite(runnerIndex) || runnerIndex < 0 || runnerIndex > 255) {
                throw new Error("Runner index must be between 0 and 255");
            }

            // Check vault balance
            const betCost = BigInt(shareCount) * sharePrice;
            const vaultBalance = vaultBalanceQuery.data ?? 0n;
            if (vaultBalance < betCost) {
                throw new Error(`Insufficient vault balance. Need ${betCost} wei, have ${vaultBalance} wei`);
            }

            console.log('[PlaceBet] Initializing FHE...');
            await initializeFHE();

            console.log('[PlaceBet] Encrypting bet data...');
            const { runnerIndexHandle, shareCountHandle, proof } = await encryptBetData(
                runnerIndex,
                shareCount,
                address
            );

            console.log('[PlaceBet] Encrypted handles:', {
                runnerIndexHandle,
                shareCountHandle,
                proofLength: proof.length,
            });

            console.log('[PlaceBet] Submitting transaction...');
            const hash = (await writeContractAsync({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "placeReplicaBet",
                args: [raceId, runnerIndexHandle, shareCountHandle, proof],
            })) as Hash;

            console.log('[PlaceBet] Transaction submitted:', hash);
            await waitForConfirmation(hash);
            console.log('[PlaceBet] Transaction confirmed');

            await Promise.all([racesQuery.refetch(), vaultBalanceQuery.refetch()]);
            return hash;
        },
        [address, writeContractAsync, racesQuery, vaultBalanceQuery, hasContract, waitForConfirmation]
    );

    const claimPrize = useCallback(
        async (raceId: string) => {
            if (!hasContract) throw new Error("Contract address is not configured");
            const hash = (await writeContractAsync({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "claimReplicaPrize",
                args: [raceId],
            })) as Hash;
            await waitForConfirmation(hash);
            await Promise.all([racesQuery.refetch(), vaultBalanceQuery.refetch()]);
            return hash;
        },
        [writeContractAsync, racesQuery, vaultBalanceQuery, hasContract, waitForConfirmation]
    );

    const claimRefund = useCallback(
        async (raceId: string) => {
            if (!hasContract) throw new Error("Contract address is not configured");
            const hash = (await writeContractAsync({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "claimReplicaRefund",
                args: [raceId],
            })) as Hash;
            await waitForConfirmation(hash);
            await Promise.all([racesQuery.refetch(), vaultBalanceQuery.refetch()]);
            return hash;
        },
        [writeContractAsync, racesQuery, vaultBalanceQuery, hasContract, waitForConfirmation]
    );

    const depositToVault = useCallback(
        async (amount: bigint) => {
            if (!address) throw new Error("Please connect your wallet");
            if (!hasContract) throw new Error("Contract address is not configured");
            if (amount <= 0n) throw new Error("Amount must be greater than zero");

            const hash = (await writeContractAsync({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "depositToVault",
                value: amount,
            })) as Hash;
            await waitForConfirmation(hash);
            await vaultBalanceQuery.refetch();
            return hash;
        },
        [address, writeContractAsync, vaultBalanceQuery, hasContract, waitForConfirmation]
    );

    const withdrawFromVault = useCallback(
        async (amount: bigint) => {
            if (!address) throw new Error("Please connect your wallet");
            if (!hasContract) throw new Error("Contract address is not configured");
            if (amount <= 0n) throw new Error("Amount must be greater than zero");

            const vaultBalance = vaultBalanceQuery.data ?? 0n;
            if (vaultBalance < amount) {
                throw new Error(`Insufficient vault balance. Have ${vaultBalance} wei, trying to withdraw ${amount} wei`);
            }

            const hash = (await writeContractAsync({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "withdrawFromVault",
                args: [amount],
            })) as Hash;
            await waitForConfirmation(hash);
            await vaultBalanceQuery.refetch();
            return hash;
        },
        [address, writeContractAsync, vaultBalanceQuery, hasContract, waitForConfirmation]
    );

    const requestWinnerSelection = useCallback(
        async (raceId: string) => {
            if (!address) throw new Error("Please connect your wallet");
            if (!hasContract) throw new Error("Contract address is not configured");

            const hash = (await writeContractAsync({
                address: QUANTUM_DERBY_ADDRESS,
                abi: QUANTUM_DERBY_ABI,
                functionName: "requestWinnerSelection",
                args: [raceId],
            })) as Hash;
            await waitForConfirmation(hash);
            await racesQuery.refetch();
            return hash;
        },
        [address, writeContractAsync, racesQuery, hasContract, waitForConfirmation]
    );

    return {
        races: racesQuery.data ?? [],
        isLoading: racesQuery.isLoading,
        refetch: racesQuery.refetch,
        placeBet,
        claimPrize,
        claimRefund,
        depositToVault,
        withdrawFromVault,
        requestWinnerSelection,
        vaultBalance: vaultBalanceQuery.data ?? 0n,
        vaultBalanceLoading: vaultBalanceQuery.isLoading,
        address,
        hasContract,
    };
};
