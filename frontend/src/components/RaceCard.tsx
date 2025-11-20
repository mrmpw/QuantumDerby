import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Coins, TrendingUp } from "lucide-react";
import { formatEther } from "viem";
import type { RaceView, RunnerView } from "@/hooks/useQuantumDerby";

type RaceCardProps = {
  race: RaceView;
  onSelectRunner: (race: RaceView, runner: RunnerView) => void;
  isConnected: boolean;
};

const statusLabelMap: Record<RaceView["status"], string> = {
  active: "🔴 LIVE",
  locked: "🔒 Locked",
  settled: "✅ Settled",
  cancelled: "⚠️ Cancelled",
  pending: "⌛ Pending",
};

export const RaceCard = ({ race, onSelectRunner, isConnected }: RaceCardProps) => {
  const now = Date.now();
  const deadlineMs = Number(race.lockTime) * 1000;
  const diff = Math.max(deadlineMs - now, 0);
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return (
    <Card className="overflow-hidden anime-border bg-card card-glow hover:scale-[1.01] transition-all duration-300 hover:shadow-2xl" id={`race-${race.raceId}`}>
      <div className="p-8 space-y-6 bg-gradient-to-br from-white to-purple-50">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h3 className="text-3xl font-black gradient-text break-words">{race.raceId}</h3>
              <Badge
                variant={race.status === "active" ? "default" : "secondary"}
                className={`text-sm font-bold px-4 py-1.5 rounded-full ${
                  race.status === "active" ? "bg-gradient-to-r from-primary to-secondary" : "bg-muted"
                }`}
              >
                {statusLabelMap[race.status]}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-foreground">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30">
                <Clock className="w-5 h-5 text-primary" />
                <span>{race.status === "active" ? `⏰ ${hours}h ${minutes}m` : "Locked"}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30">
                <Coins className="w-5 h-5 text-accent" />
                <span className="gradient-text">💰 {formatEther(race.prizePool)} ETH</span>
              </div>
            </div>
          </div>

          <div className="text-sm font-semibold text-muted-foreground">
                <div>Price / Share</div>
                <div className="text-xl font-black text-primary">{formatEther(race.sharePrice)} ETH</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {race.runners.map((runner) => {
            const isMyBet = race.myBet?.exists && race.myBet.runnerIndex === runner.index;
            const buttonDisabled = race.status !== "active" || !isConnected;
            const totalRevealed = race.runners.reduce((sum, r) => sum + r.revealedShares, 0);
            const odds =
              runner.revealedShares > 0 && totalRevealed > 0
                ? `${(runner.revealedShares / totalRevealed).toFixed(2)}`
                : "—";
            const displayName =
              runner.name && runner.name.trim().length > 0 ? runner.name : `Runner #${runner.index + 1}`;

            return (
              <div
                key={`${race.raceId}-${runner.index}`}
                className="p-6 rounded-3xl bg-gradient-to-br from-white to-purple-50 border-2 border-primary/20 hover:border-primary transition-all group hover:shadow-2xl duration-300"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center text-white font-black text-xl shadow-lg">
                    #{runner.index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-2xl font-black text-foreground">
                      {displayName}
                    </h4>
                    {isMyBet && (
                      <p className="text-sm font-bold text-primary mt-1">
                        ✅ My position
                      </p>
                    )}
                  </div>
                  {race.publiclyDecryptable && (
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-base font-black text-secondary">
                        <TrendingUp className="w-5 h-5" />
                        {odds}
                      </div>
                      <p className="text-xs text-muted-foreground">Revealed odds</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => onSelectRunner(race, runner)}
                  className="w-full text-base font-semibold py-3 rounded-xl bg-primary text-white hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={buttonDisabled}
                >
                  {buttonDisabled ? "Bet unavailable" : "🎯 Place Encrypted Bet"}
                </button>
                {!isConnected && <p className="text-xs text-muted-foreground mt-2 text-center">Connect your wallet to bet</p>}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
