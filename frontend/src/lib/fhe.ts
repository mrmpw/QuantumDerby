import { bytesToHex, getAddress } from "viem";
import type { Address } from "viem";
import { QUANTUM_DERBY_ADDRESS } from "@/constants/contracts";

declare global {
    interface Window {
        RelayerSDK?: any;
        relayerSDK?: any;
        ethereum?: any;
        okxwallet?: any;
    }
}

let fheInstance: any = null;

const getSDK = () => {
    if (typeof window === "undefined") {
        throw new Error("FHE SDK requires a browser environment");
    }
    const sdk = window.RelayerSDK || window.relayerSDK;
    if (!sdk) {
        throw new Error("Relayer SDK not loaded. Ensure the CDN script tag is present.");
    }
    return sdk;
};

export const initializeFHE = async (provider?: any) => {
    if (fheInstance) return fheInstance;
    if (typeof window === "undefined") {
        throw new Error("FHE SDK requires a browser environment");
    }

    const ethereumProvider =
        provider || window.ethereum || window.okxwallet?.provider || window.okxwallet;
    if (!ethereumProvider) {
        throw new Error("No wallet provider detected. Connect a wallet first.");
    }

    const sdk = getSDK();
    const { initSDK, createInstance, SepoliaConfig } = sdk;
    await initSDK();
    const config = { ...SepoliaConfig, network: ethereumProvider };
    fheInstance = await createInstance(config);
    return fheInstance;
};

const getInstance = async (provider?: any) => {
    if (fheInstance) return fheInstance;
    return initializeFHE(provider);
};

/**
 * Encrypt runner index (euint8) and share count (euint64) for placing a bet
 */
export const encryptBetData = async (
    runnerIndex: number,
    shareCount: number,
    userAddress: Address,
    provider?: any
) => {
    if (runnerIndex < 0 || runnerIndex > 255) {
        throw new Error("Runner index must be between 0 and 255");
    }
    if (shareCount <= 0) {
        throw new Error("Share count must be greater than zero");
    }

    console.log('[FHE] Encrypting bet data:', { runnerIndex, shareCount });
    const instance = await getInstance(provider);
    const contractAddr = getAddress(QUANTUM_DERBY_ADDRESS);
    const userAddr = getAddress(userAddress);

    console.log('[FHE] Creating encrypted input for:', {
        contract: contractAddr,
        user: userAddr,
    });

    const input = instance.createEncryptedInput(contractAddr, userAddr);
    input.add8(runnerIndex);  // euint8 for runner index
    input.add64(Math.floor(shareCount));  // euint64 for share count

    console.log('[FHE] Encrypting input...');
    const { handles, inputProof } = await input.encrypt();
    console.log('[FHE] Encryption complete, handles:', handles.length);

    if (handles.length < 2) {
        throw new Error('FHE SDK returned insufficient handles');
    }

    return {
        runnerIndexHandle: bytesToHex(handles[0]) as `0x${string}`,
        shareCountHandle: bytesToHex(handles[1]) as `0x${string}`,
        proof: bytesToHex(inputProof) as `0x${string}`,
    };
};
