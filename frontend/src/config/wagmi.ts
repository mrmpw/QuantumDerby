import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { sepolia } from "wagmi/chains";

const walletConnectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;
const sepoliaRpcUrl = import.meta.env.VITE_SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";

if (!walletConnectId) {
    console.warn("VITE_WALLETCONNECT_PROJECT_ID is not set. WalletConnect connectors will not work until it is provided.");
}

export const config = getDefaultConfig({
    appName: "Quantum Derby",
    projectId: walletConnectId || "00000000000000000000000000000000",
    ssr: false,
    chains: [sepolia],
    transports: {
        [sepolia.id]: http(sepoliaRpcUrl),
    },
});
