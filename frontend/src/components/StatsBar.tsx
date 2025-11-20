import { TrendingUp, Users, Trophy, Zap } from "lucide-react";
import { formatEther } from "viem";

type StatsBarProps = {
  totalPrizePool: bigint;
  activeRaces: number;
  totalShares: number;
  settlingRaces: number;
};

export const StatsBar = ({ totalPrizePool, activeRaces, totalShares, settlingRaces }: StatsBarProps) => {
  const stats = [
    { icon: TrendingUp, label: "Total Prize Pool", value: `${formatEther(totalPrizePool)} ETH`, color: "from-primary to-secondary", emoji: "📈" },
    { icon: Trophy, label: "Active Races", value: activeRaces.toString(), color: "from-accent to-primary", emoji: "🏁" },
    { icon: Zap, label: "Settling Soon", value: settlingRaces.toString(), color: "from-primary to-accent", emoji: "⚡" },
  ];

  return (
    <div className="border-y-4 border-primary/20 bg-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="flex items-center gap-4 p-4 rounded-3xl bg-gradient-to-br from-white to-purple-50 border-2 border-primary/20 hover:scale-105 transition-all duration-300 hover:shadow-lg"
            >
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-2xl shadow-lg animate-bounce-slow`}
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                {stat.emoji}
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{stat.label}</p>
                <p className="text-2xl font-black gradient-text">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
