import Navbar from "@/components/Navbar";
import CurveStats from "@/components/CurveStats";
import BuyCard from "@/components/BuyCard";
import SellCard from "@/components/SellCard";
import PositionCard from "@/components/PositionCard";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050209]">
      <Navbar />

      {/* Background glow effects */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-pink-600/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-0 w-[300px] h-[300px] bg-fuchsia-700/6 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-pink-900/8 rounded-full blur-[120px]" />
      </div>

      <main className="relative mx-auto max-w-7xl px-4 py-12 space-y-10">
        {/* Hero */}
        <section className="text-center space-y-5 pt-4">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 text-xs font-semibold text-pink-300 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
            Bonding Curve &nbsp;·&nbsp; Price rises with every buy &nbsp;·&nbsp; Base Sepolia
          </div>

          {/* Main headline */}
          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-[1.05] animate-slide-up">
            Buy early.{" "}
            <span className="bg-gradient-to-r from-pink-500 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
              Sell higher.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="max-w-2xl mx-auto text-lg text-pink-200/50 leading-relaxed animate-fade-in">
            Every purchase drives the price up. Every sale drives it down.
            <br className="hidden md:block" />
            The curve is the market maker — no order book, no liquidity needed.
          </p>
        </section>

        {/* Curve Stats with SVG visualization */}
        <CurveStats />

        {/* Trade cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <BuyCard />
          <SellCard />
        </div>

        {/* Position card (renders only when connected + holding) */}
        <PositionCard />

        {/* How it works */}
        <section id="how-it-works" className="py-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-white mb-3">
              How Bonding Curves Work
            </h2>
            <p className="text-pink-300/50 text-sm">
              A mathematical guarantee that price discovery is always fair
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: "01",
                title: "Linear Curve",
                code: "price = base +\nslope × supply",
                desc: "Integral math determines the exact price. No manipulation possible — it's pure calculus.",
              },
              {
                num: "02",
                title: "Buy → Price Up",
                code: "Each buy mints\nnew tokens +\nraises spot price",
                desc: "When you buy, new tokens are minted and the curve moves up. Early buyers benefit most.",
              },
              {
                num: "03",
                title: "Sell → Price Down",
                code: "Each sell burns\ntokens + lowers\nspot price",
                desc: "Selling burns tokens, reducing supply and moving the price back down the curve.",
              },
              {
                num: "04",
                title: "Reserve = Solvency",
                code: "Contract always\nhas ETH to buy\nback every token",
                desc: "The reserve equals the integral of all buys. The contract is always 100% solvent by design.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-pink-900/25 bg-[#0d0414]/60 p-6 hover:border-pink-700/40 transition-all group"
              >
                <div className="text-4xl font-black text-pink-500/20 group-hover:text-pink-500/30 transition-colors mb-4 font-mono">
                  {step.num}
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  {step.title}
                </h3>
                <pre className="text-xs text-pink-400/70 font-mono bg-black/30 rounded-lg p-3 mb-3 whitespace-pre leading-relaxed">
                  {step.code}
                </pre>
                <p className="text-xs text-pink-200/40 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Math formula display */}
          <div className="mt-8 rounded-2xl border border-pink-900/20 bg-black/30 p-6 text-center">
            <div className="text-xs font-semibold uppercase tracking-widest text-pink-400/50 mb-4">
              The Integral Formula
            </div>
            <div className="text-sm md:text-base font-mono text-pink-300/80 space-y-2">
              <div>
                <span className="text-pink-400">cost(n, s)</span>
                {" = ∫ₛˢ⁺ⁿ (BASE_PRICE + SLOPE × x / 10¹⁸) dx"}
              </div>
              <div className="text-pink-300/50">
                {"= n × BASE_PRICE / 10¹⁸ + SLOPE × (n×s + n²/2) / 10³⁶"}
              </div>
              <div className="text-xs text-pink-300/30 mt-2">
                where BASE_PRICE = 10¹² wei &nbsp;|&nbsp; SLOPE = 10⁹ wei per token
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-pink-900/20 pt-8 pb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-lg font-black text-white">Bond</span>
            <span className="text-lg font-black bg-gradient-to-r from-pink-500 to-fuchsia-400 bg-clip-text text-transparent">
              X
            </span>
          </div>
          <p className="text-xs text-pink-300/30">
            Continuous Bonding Curve &nbsp;·&nbsp; Base Sepolia Testnet &nbsp;·&nbsp; Not financial advice
          </p>
        </footer>
      </main>
    </div>
  );
}
