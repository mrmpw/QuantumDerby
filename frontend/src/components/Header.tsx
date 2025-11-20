import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Trophy, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VaultModal } from "@/components/VaultModal";
import { useQuantumDerby } from "@/hooks/useQuantumDerby";
import { formatEther } from "viem";
import { toast } from "sonner";
import { useNavigate, useLocation } from "react-router-dom";

export const Header = () => {
  const [isVaultModalOpen, setIsVaultModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { vaultBalance, depositToVault, withdrawFromVault, address, hasContract } = useQuantumDerby();
  const navigate = useNavigate();
  const location = useLocation();

  const handleDeposit = async (amount: bigint) => {
    setIsSubmitting(true);
    try {
      const hash = await depositToVault(amount);
      toast.success(`Deposited ${formatEther(amount)} ETH to vault`, {
        description: (
          <a
            href={`https://sepolia.etherscan.io/tx/${hash}`}
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            View on Etherscan
          </a>
        ),
      });
      setIsVaultModalOpen(false);
    } catch (error: any) {
      toast.error(error?.message || "Deposit failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdraw = async (amount: bigint) => {
    setIsSubmitting(true);
    try {
      const hash = await withdrawFromVault(amount);
      toast.success(`Withdrawn ${formatEther(amount)} ETH from vault`, {
        description: (
          <a
            href={`https://sepolia.etherscan.io/tx/${hash}`}
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            View on Etherscan
          </a>
        ),
      });
      setIsVaultModalOpen(false);
    } catch (error: any) {
      toast.error(error?.message || "Withdrawal failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b-4 border-primary/30 bg-white/95 backdrop-blur-lg shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div
              className="flex items-center gap-3 group cursor-pointer"
              onClick={() => navigate('/')}
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <span className="text-2xl font-black gradient-text">Quantum Derby</span>
            </div>

            <nav className="hidden md:flex items-center gap-2">
              <button
                onClick={() => navigate('/')}
                className={`px-6 py-3 text-base font-bold transition-all rounded-2xl ${
                  location.pathname === '/'
                    ? 'text-primary bg-primary/10'
                    : 'text-foreground hover:text-primary hover:bg-primary/10'
                }`}
              >
                🏁 Races
              </button>
              <button
                onClick={() => navigate('/my-bets')}
                className={`px-6 py-3 text-base font-bold transition-all rounded-2xl ${
                  location.pathname === '/my-bets'
                    ? 'text-secondary bg-secondary/10'
                    : 'text-foreground hover:text-secondary hover:bg-secondary/10'
                }`}
              >
                🎯 My Bets
              </button>
              <button
                onClick={() => navigate('/how-it-works')}
                className={`px-6 py-3 text-base font-bold transition-all rounded-2xl ${
                  location.pathname === '/how-it-works'
                    ? 'text-accent bg-accent/10'
                    : 'text-foreground hover:text-accent hover:bg-accent/10'
                }`}
              >
                ❓ How It Works
              </button>
            </nav>

            <div className="flex items-center gap-4">
              {address && hasContract && (
                <Button
                  onClick={() => setIsVaultModalOpen(true)}
                  variant="outline"
                  className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl border-2 border-primary/30 hover:border-primary hover:bg-primary/10 transition-all"
                >
                  <Wallet className="w-5 h-5 text-primary" />
                  <div className="text-left">
                    <div className="text-xs text-muted-foreground">Vault</div>
                    <div className="text-sm font-bold text-primary">{formatEther(vaultBalance)} ETH</div>
                  </div>
                </Button>
              )}
              <ConnectButton />
            </div>
          </div>
        </div>
      </header>

      <VaultModal
        isOpen={isVaultModalOpen}
        onClose={() => setIsVaultModalOpen(false)}
        vaultBalance={vaultBalance}
        onDeposit={handleDeposit}
        onWithdraw={handleWithdraw}
        isSubmitting={isSubmitting}
        isConnected={Boolean(address)}
      />
    </>
  );
};
