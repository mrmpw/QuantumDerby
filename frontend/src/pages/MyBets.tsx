import { useState } from "react";
import { useAccount } from "wagmi";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuantumDerby, RaceView } from "@/hooks/useQuantumDerby";
import { useToast } from "@/hooks/use-toast";
import { formatEther } from "viem";
import { Trophy, Clock, Coins, TrendingUp, Gift, AlertCircle } from "lucide-react";

const MyBets = () => {
  const { isConnected, address } = useAccount();
  const { toast } = useToast();
  const { races, isLoading, claimPrize, claimRefund, vaultBalance } = useQuantumDerby();
  const [claiming, setClaiming] = useState<string | null>(null);

  // Filter races where user has placed bets
  const myBets = races.filter((race) => race.myBet?.exists);

  const handleClaimPrize = async (raceId: string) => {
    try {
      setClaiming(raceId);
      const hash = await claimPrize(raceId);
      toast({
        title: "Prize Claimed Successfully! 🎉",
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
    } catch (error) {
      toast({
        title: "Claim Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setClaiming(null);
    }
  };

  const handleClaimRefund = async (raceId: string) => {
    try {
      setClaiming(raceId);
      const hash = await claimRefund(raceId);
      toast({
        title: "Refund Claimed Successfully! 💰",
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
    } catch (error) {
      toast({
        title: "Refund Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setClaiming(null);
    }
  };

  const getBetStatusInfo = (race: RaceView) => {
    if (!race.myBet) return null;

    const isWinner = race.settled && race.myBet.runnerIndex === race.winningRunner;
    const canClaim = race.settled && isWinner && !race.myBet.claimed;
    const canRefund = race.cancelled && !race.myBet.claimed;

    return { isWinner, canClaim, canRefund };
  };

  const getStatusBadge = (race: RaceView) => {
    const statusInfo = getBetStatusInfo(race);

    if (race.myBet?.claimed) {
      return <Badge className="bg-green-500">✅ Claimed</Badge>;
    }

    if (statusInfo?.canClaim) {
      return <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white animate-pulse">🏆 Winner - Claim Prize!</Badge>;
    }

    if (statusInfo?.canRefund) {
      return <Badge className="bg-blue-500">💰 Refund Available</Badge>;
    }

    if (race.status === "settled" && !statusInfo?.isWinner) {
      return <Badge variant="secondary">❌ Lost</Badge>;
    }

    if (race.status === "locked" || race.status === "pending") {
      return <Badge className="bg-orange-500">⏳ Awaiting Results</Badge>;
    }

    return <Badge className="bg-primary">🎯 Active Bet</Badge>;
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-game-pattern">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="p-12 rounded-3xl bg-white/80 backdrop-blur border-2 border-primary/20 shadow-2xl">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h2 className="text-3xl font-black gradient-text mb-4">Connect Your Wallet</h2>
            <p className="text-muted-foreground">
              Please connect your wallet to view your betting history and claim prizes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-game-pattern">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-dots" />
        <div className="absolute top-16 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-black glow-text">
            <span className="gradient-text">🎯 My Bets</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground font-semibold">
            Track your betting history, view race results, and claim your prizes
          </p>

          {/* Vault Balance Display */}
          <div className="flex justify-center">
            <div className="px-8 py-4 rounded-3xl bg-gradient-to-r from-primary/20 to-secondary/20 border-2 border-primary/30 shadow-lg">
              <div className="text-sm text-muted-foreground font-semibold mb-1">💼 Vault Balance</div>
              <div className="text-3xl font-black gradient-text">{formatEther(vaultBalance)} ETH</div>
            </div>
          </div>
        </div>
      </section>

      {/* Bets List */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading && (
          <div className="text-center text-muted-foreground py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4">Loading your bets...</p>
          </div>
        )}

        {!isLoading && myBets.length === 0 && (
          <Card className="p-12 text-center bg-white/80 backdrop-blur border-2 border-primary/20">
            <div className="space-y-4">
              <div className="text-6xl">🎰</div>
              <h3 className="text-2xl font-black text-foreground">No Bets Yet</h3>
              <p className="text-muted-foreground">
                You haven't placed any bets yet. Head to the home page to join a race!
              </p>
              <Button
                onClick={() => window.location.href = '/'}
                className="mt-4 bg-gradient-to-r from-primary to-secondary text-white font-bold"
              >
                🏁 View Active Races
              </Button>
            </div>
          </Card>
        )}

        <div className="space-y-6">
          {myBets.map((race) => {
            const statusInfo = getBetStatusInfo(race);
            const myRunner = race.runners[race.myBet!.runnerIndex];
            const displayName = myRunner?.name && myRunner.name.trim().length > 0
              ? myRunner.name
              : `Runner #${race.myBet!.runnerIndex + 1}`;

            const totalRevealed = race.runners.reduce((sum, r) => sum + r.revealedShares, 0);
            const winnerRunner = race.runners[race.winningRunner];
            const winnerName = winnerRunner?.name && winnerRunner.name.trim().length > 0
              ? winnerRunner.name
              : `Runner #${race.winningRunner + 1}`;

            return (
              <Card
                key={race.raceId}
                className="overflow-hidden bg-card border-2 border-primary/20 hover:border-primary transition-all duration-300 hover:shadow-2xl"
              >
                <div className="p-8 space-y-6">
                  {/* Header */}
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-2xl font-black gradient-text">{race.raceId}</h3>
                        {getStatusBadge(race)}
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Coins className="w-4 h-4" />
                          <span>Prize Pool: <span className="font-bold text-foreground">{formatEther(race.prizePool)} ETH</span></span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bet Details */}
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/20">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-bold text-muted-foreground mb-3">YOUR BET</h4>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center text-white font-black shadow-lg">
                              #{race.myBet!.runnerIndex + 1}
                            </div>
                            <div>
                              <div className="font-black text-lg text-foreground">{displayName}</div>
                              <div className="text-sm text-muted-foreground">
                                Share Price: {formatEther(race.sharePrice)} ETH
                              </div>
                            </div>
                          </div>
                          {race.publiclyDecryptable && myRunner && (
                            <div className="flex items-center gap-2 text-sm">
                              <TrendingUp className="w-4 h-4 text-secondary" />
                              <span className="text-muted-foreground">
                                Your Odds: <span className="font-bold text-foreground">
                                  {totalRevealed > 0 ? ((myRunner.revealedShares / totalRevealed) * 100).toFixed(1) : '0'}%
                                </span>
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {race.settled && (
                        <div>
                          <h4 className="text-sm font-bold text-muted-foreground mb-3">RACE RESULT</h4>
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <Trophy className={`w-6 h-6 ${statusInfo?.isWinner ? 'text-yellow-500' : 'text-muted-foreground'}`} />
                              <div>
                                <div className="font-bold text-foreground">
                                  {statusInfo?.isWinner ? '🎉 You Won!' : '❌ Lost'}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  Winner: {winnerName}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {race.cancelled && (
                        <div>
                          <h4 className="text-sm font-bold text-muted-foreground mb-3">RACE STATUS</h4>
                          <div className="flex items-center gap-2 text-orange-600">
                            <AlertCircle className="w-5 h-5" />
                            <span className="font-bold">Race Cancelled - Refund Available</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {(statusInfo?.canClaim || statusInfo?.canRefund) && (
                    <div className="flex gap-4">
                      {statusInfo.canClaim && (
                        <Button
                          onClick={() => handleClaimPrize(race.raceId)}
                          disabled={claiming === race.raceId}
                          className="flex-1 bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-white font-bold py-6 text-lg shadow-lg"
                        >
                          {claiming === race.raceId ? (
                            <>⏳ Claiming...</>
                          ) : (
                            <>🏆 Claim Prize</>
                          )}
                        </Button>
                      )}
                      {statusInfo.canRefund && (
                        <Button
                          onClick={() => handleClaimRefund(race.raceId)}
                          disabled={claiming === race.raceId}
                          className="flex-1 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-bold py-6 text-lg shadow-lg"
                        >
                          {claiming === race.raceId ? (
                            <>⏳ Claiming...</>
                          ) : (
                            <>💰 Claim Refund</>
                          )}
                        </Button>
                      )}
                    </div>
                  )}

                  {race.myBet?.claimed && (
                    <div className="p-4 rounded-xl bg-green-50 border border-green-200 flex items-center gap-3">
                      <Gift className="w-5 h-5 text-green-600" />
                      <span className="text-green-800 font-bold">
                        ✅ You have already claimed your {statusInfo?.isWinner ? 'prize' : 'refund'}
                      </span>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default MyBets;
