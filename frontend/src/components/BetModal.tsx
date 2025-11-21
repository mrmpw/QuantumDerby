import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";
import type { RaceView, RunnerView } from "@/hooks/useQuantumDerby";
import { formatEther } from "viem";

type BetModalProps = {
  isOpen: boolean;
  onClose: () => void;
  race?: RaceView;
  runner?: RunnerView;
  onConfirm: (weight: number) => Promise<void>;
  isSubmitting: boolean;
  isConnected: boolean;
};

export const BetModal = ({ isOpen, onClose, race, runner, onConfirm, isSubmitting, isConnected }: BetModalProps) => {
  const [shareCount, setShareCount] = useState("1");

  if (!race || !runner) return null;

  const handleSubmit = async () => {
    const asNumber = Number(shareCount);
    if (!Number.isFinite(asNumber) || asNumber <= 0) {
      return;
    }
    await onConfirm(asNumber);
  };

  const costPreview = () => {
    const asNumber = Number(shareCount);
    if (!Number.isFinite(asNumber) || asNumber <= 0) return "0";
    const totalWei = BigInt(Math.floor(asNumber)) * race.sharePrice;
    return formatEther(totalWei);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black">Submit Share Purchase</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">
              Race: <span className="font-semibold text-foreground">{race.raceId}</span>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted border border-border">
              <div>
                <h4 className="font-semibold">{runner.name}</h4>
                <p className="text-xs text-muted-foreground">Shares sold: {runner.totalShares}</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-muted-foreground">Price per share</p>
                <p className="text-lg font-bold text-primary">{formatEther(race.sharePrice)} ETH</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shareCount">Share amount (integer)</Label>
            <Input
              id="shareCount"
              type="number"
              min="1"
              value={shareCount}
              onChange={(e) => setShareCount(e.target.value)}
              disabled={!isConnected || isSubmitting}
            />
            <p className="text-xs text-muted-foreground">
              Total cost: <span className="font-semibold text-primary">{costPreview()} ETH</span>. Shares are aggregated on-chain
              while the ETH transfer happens immediately.
            </p>
          </div>

          <div className="flex items-start gap-2 p-3 rounded-lg bg-muted border border-border">
            <Lock className="w-4 h-4 text-accent mt-0.5" />
            <div className="text-xs text-muted-foreground">
              Runner share totals stay encrypted until organizers call the reveal flow, keeping sentiment private during ticket sales.
            </div>
          </div>

          {!isConnected && <p className="text-sm text-red-500">Connect your wallet before placing a bet.</p>}

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1" disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} className="flex-1 bg-primary hover:bg-primary/90" disabled={!isConnected || isSubmitting}>
              {isSubmitting ? "Submitting..." : "Confirm Bet"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
