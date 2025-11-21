import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { formatEther, parseEther } from "viem";

type VaultModalProps = {
  isOpen: boolean;
  onClose: () => void;
  vaultBalance: bigint;
  onDeposit: (amount: bigint) => Promise<void>;
  onWithdraw: (amount: bigint) => Promise<void>;
  isSubmitting: boolean;
  isConnected: boolean;
};

export const VaultModal = ({
  isOpen,
  onClose,
  vaultBalance,
  onDeposit,
  onWithdraw,
  isSubmitting,
  isConnected,
}: VaultModalProps) => {
  const [amount, setAmount] = useState("0.01");
  const [mode, setMode] = useState<"deposit" | "withdraw">("deposit");

  const handleSubmit = async () => {
    try {
      const amountWei = parseEther(amount);
      if (amountWei <= 0n) {
        return;
      }
      if (mode === "deposit") {
        await onDeposit(amountWei);
      } else {
        await onWithdraw(amountWei);
      }
      setAmount("0.01");
    } catch (error) {
      console.error("Vault operation failed:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black flex items-center gap-2">
            <Wallet className="w-6 h-6 text-primary" />
            Vault Manager
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
            <div className="text-sm text-muted-foreground mb-1">Your Vault Balance</div>
            <div className="text-3xl font-black gradient-text">{formatEther(vaultBalance)} ETH</div>
          </div>

          <div className="flex gap-2">
            <Button
              variant={mode === "deposit" ? "default" : "outline"}
              onClick={() => setMode("deposit")}
              className="flex-1"
              disabled={isSubmitting}
            >
              <ArrowDownCircle className="w-4 h-4 mr-2" />
              Deposit
            </Button>
            <Button
              variant={mode === "withdraw" ? "default" : "outline"}
              onClick={() => setMode("withdraw")}
              className="flex-1"
              disabled={isSubmitting}
            >
              <ArrowUpCircle className="w-4 h-4 mr-2" />
              Withdraw
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount (ETH)</Label>
            <Input
              id="amount"
              type="number"
              step="0.001"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={!isConnected || isSubmitting}
            />
            <p className="text-xs text-muted-foreground">
              {mode === "deposit"
                ? "Deposit ETH to your vault to place bets"
                : "Withdraw ETH from your vault to your wallet"}
            </p>
          </div>

          {!isConnected && <p className="text-sm text-red-500">Connect your wallet first.</p>}

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1" disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} className="flex-1 bg-primary hover:bg-primary/90" disabled={!isConnected || isSubmitting}>
              {isSubmitting ? "Processing..." : mode === "deposit" ? "Deposit" : "Withdraw"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
