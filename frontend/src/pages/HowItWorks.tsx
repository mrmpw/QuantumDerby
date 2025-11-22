import { Header } from "@/components/Header";

const HowItWorks = () => {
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
            <span className="gradient-text">🎮 How the Race Works</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground font-semibold max-w-3xl mx-auto">
            A parimutuel betting game where encrypted shares determine winners, and Chainlink VRF ensures provably fair randomness.
          </p>
        </div>
      </section>

      {/* Demo Video */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="text-center space-y-3">
            <h3 className="text-2xl md:text-3xl font-black gradient-text">🎬 Watch Demo Video</h3>
            <p className="text-base text-muted-foreground max-w-xl mx-auto">
              See Quantum Derby in action! Learn how to place encrypted bets, watch Chainlink VRF select winners, and claim your prizes.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <div className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold">
                🔐 Encrypted Betting
              </div>
              <div className="px-4 py-2 rounded-full bg-secondary/10 text-secondary text-sm font-bold">
                🎲 Chainlink VRF
              </div>
              <div className="px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-bold">
                🏆 Prize Claims
              </div>
            </div>
          </div>
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-primary/20 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
            <video
              className="w-full aspect-video"
              controls
              poster="/demo-poster.jpg"
            >
              <source src="/demo.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>

      {/* Game Steps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              emoji: "🔐",
              title: "Place Encrypted Bets",
              body: "Choose your favorite horse and buy shares. Your bet is encrypted using Zama's FHE technology—nobody can see which horse you picked or how many shares you bought until the race ends.",
              highlight: "Privacy First",
            },
            {
              emoji: "💰",
              title: "Prize Pool Builds",
              body: "Every share purchase adds to the total prize pool. The more shares sold across all horses, the bigger the reward for winners. All funds are secured in the smart contract.",
              highlight: "Growing Rewards",
            },
            {
              emoji: "🎲",
              title: "Chainlink VRF Picks Winner",
              body: "When the race locks, Chainlink's Verifiable Random Function (VRF) generates a truly random number to select the winning horse. This process is cryptographically secure and tamper-proof.",
              highlight: "Provably Fair",
            },
            {
              emoji: "🏆",
              title: "Winners Claim Prizes",
              body: "If you bet on the winning horse, claim your proportional share of the prize pool based on how many shares you bought. The more shares you own of the winner, the bigger your payout!",
              highlight: "Fair Distribution",
            },
          ].map((step, idx) => (
            <div key={step.title} className="p-6 rounded-3xl bg-gradient-to-br from-white to-purple-50 border-2 border-primary/20 hover:border-primary transition-all duration-300 hover:shadow-2xl space-y-4 group">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform">
                  {step.emoji}
                </div>
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-black text-xl">
                  {idx + 1}
                </div>
              </div>
              <div>
                <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-2">
                  {step.highlight}
                </div>
                <h3 className="text-xl font-black text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technology Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="p-8 rounded-3xl bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 border-2 border-primary/20">
          <div className="text-center space-y-4">
            <h3 className="text-2xl md:text-3xl font-black gradient-text">🔬 Powered by Cutting-Edge Technology</h3>
            <div className="grid md:grid-cols-2 gap-6 mt-8 text-left">
              <div className="p-6 rounded-2xl bg-white/50 border border-primary/10">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">🔐</span>
                  <h4 className="text-lg font-black text-foreground">Zama fhEVM Encryption</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your bets are encrypted on-chain using Fully Homomorphic Encryption (FHE). This means calculations happen on encrypted data—your choices remain private until the race settles.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-white/50 border border-primary/10">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">⛓️</span>
                  <h4 className="text-lg font-black text-foreground">Chainlink VRF V2.5</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  Chainlink's Verifiable Random Function provides cryptographically secure randomness that cannot be predicted or manipulated. Every race winner is selected with provable fairness.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;
