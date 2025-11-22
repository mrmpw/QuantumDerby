import { useMemo, useState } from "react";
import { useAccount } from "wagmi";
import { Header } from "@/components/Header";
import { RaceCard } from "@/components/RaceCard";
import { StatsBar } from "@/components/StatsBar";
import { BetModal } from "@/components/BetModal";
import { useQuantumDerby, RaceView, RunnerView } from "@/hooks/useQuantumDerby";
import { useToast } from "@/hooks/use-toast";
import { formatEther } from "viem";
import { AlertTriangle } from "lucide-react";

const Index = () => {
  const { isConnected } = useAccount();
  const { toast } = useToast();
  const { races, isLoading, placeBet, hasContract } = useQuantumDerby();
  const [selected, setSelected] = useState<{ race: RaceView; runner: RunnerView } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const stats = useMemo(() => {
    const totalPrizePool = races.reduce((sum, race) => sum + race.prizePool, 0n);
    const activeRaces = races.filter((race) => race.status === "active").length;
    const totalShares = races.reduce(
      (sum, race) => sum + race.runners.reduce((inner, runner) => inner + runner.totalShares, 0),
      0
    );
    const settling = races.filter((race) => race.status === "locked" || race.status === "pending").length;
    return { totalPrizePool, activeRaces, totalShares, settling };
  }, [races]);

  const handleConfirmBet = async (shareCount: number) => {
    if (!selected) return;
    try {
      setSubmitting(true);
      const hash = await placeBet(selected.race.raceId, selected.runner.index, shareCount, selected.race.sharePrice);
      toast({
        title: "Bet Confirmed",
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
      setSelected(null);
    } catch (error) {
      toast({
        title: "Bet Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-game-pattern">
      <Header />

      {!hasContract && (
        <div className="bg-red-50 border-y-4 border-red-200 py-4 px-4 text-red-700 flex items-center gap-2 justify-center">
          <AlertTriangle className="w-5 h-5" />
          VITE_QUANTUM_DERBY_ADDRESS is not configured; the page currently shows static placeholders.
        </div>
      )}

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-dots" />
        <div className="absolute top-16 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-8">
          <div className="space-y-3">
            <h1 className="text-5xl md:text-7xl font-black glow-text mb-2">
              <span className="gradient-text">⚡ Quantum Derby ⚡</span>
            </h1>
            <div className="flex justify-center gap-4 text-4xl md:text-5xl">
              <span>🏇</span>
              <span>💨</span>
              <span>🏁</span>
            </div>
          </div>
          <p className="text-lg md:text-2xl text-muted-foreground font-semibold leading-relaxed">
            Race into the future with <span className="text-primary">encrypted predictions</span>!<br />
            Place your bets, adjust your strategy, and <span className="text-secondary">win BIG 🎉</span>
          </p>
          <p className="text-sm text-muted-foreground">
            The current prize pool totals <span className="font-semibold text-primary">{formatEther(stats.totalPrizePool)} ETH</span>{" "}
            with {stats.activeRaces} races selling encrypted shares.
          </p>
          <div className="flex flex-wrap justify-center gap-6 pt-6">
            <div className="flex items-center gap-3 px-8 py-4 rounded-3xl bg-gradient-to-r from-primary/20 to-secondary/20 border-2 border-primary/30 shadow-lg hover:scale-105 transition-transform">
              <span className="text-3xl">🏆</span>
              <div className="text-left">
                <div className="text-sm text-muted-foreground font-semibold">Prize Pool</div>
                <div className="text-2xl font-black gradient-text">{formatEther(stats.totalPrizePool)} ETH</div>
              </div>
            </div>
            <div className="flex items-center gap-3 px-8 py-4 rounded-3xl bg-gradient-to-r from-secondary/20 to-accent/20 border-2 border-secondary/30 shadow-lg hover:scale-105 transition-transform">
              <span className="text-3xl">🏇</span>
              <div className="text-left">
                <div className="text-sm text-muted-foreground font-semibold">Active Races</div>
                <div className="text-2xl font-black gradient-text">{stats.activeRaces}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 px-8 py-4 rounded-3xl bg-gradient-to-r from-accent/20 to-primary/20 border-2 border-accent/30 shadow-lg hover:scale-105 transition-transform">
              <span className="text-3xl">⚡</span>
              <div className="text-left">
                <div className="text-sm text-muted-foreground font-semibold">Settling Soon</div>
                <div className="text-2xl font-black gradient-text">{stats.settling}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatsBar
        totalPrizePool={stats.totalPrizePool}
        activeRaces={stats.activeRaces}
        totalShares={stats.totalShares}
        settlingRaces={stats.settling}
      />

      <section id="races" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-foreground">Race Lineup</h2>
              <p className="text-muted-foreground mt-2">Pick a runner, choose how many shares to buy, and join the on-chain action.</p>
            </div>
          </div>

          {isLoading && <p className="text-center text-muted-foreground">Loading on-chain data...</p>}
          {!isLoading && races.length === 0 && (
            <p className="text-center text-muted-foreground">No races available yet—check back soon.</p>
          )}

          <div className="grid gap-6">
            {races.map((race) => (
              <RaceCard
                key={race.raceId}
                race={race}
                isConnected={isConnected}
                onSelectRunner={(selectedRace, runner) => setSelected({ race: selectedRace, runner })}
              />
            ))}
          </div>
        </div>
      </section>

      <BetModal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        race={selected?.race}
        runner={selected?.runner}
        onConfirm={handleConfirmBet}
        isSubmitting={submitting}
        isConnected={isConnected}
      />
    </div>
  );
};

export default Index;
