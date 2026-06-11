"use client";

import { useAccount } from "wagmi";
import { useUserInfo, useCurveInfo } from "@/hooks/useBondX";
import { fmtTokens, fmtEth, fmtPct } from "@/lib/utils";

export default function PositionCard() {
  const { address, isConnected } = useAccount();
  const { tokenBalance, tokenValueEth, tokenValueEthAfterTax, portfolioBps, isLoading } =
    useUserInfo(address);
  const { reserve, supply } = useCurveInfo();

  if (!isConnected) return null;
  if (tokenBalance === 0n) return null;

  // Simple P&L estimate: compare value at current price vs estimated entry cost
  // Entry cost estimate: if they hold X% of supply, they put in X% of reserve
  const estimatedEntry =
    supply > 0n ? (reserve * tokenBalance) / supply : 0n;
  const unrealizedPnl = tokenValueEthAfterTax > estimatedEntry
    ? tokenValueEthAfterTax - estimatedEntry
    : 0n;
  const isProfit = tokenValueEthAfterTax >= estimatedEntry;

  return (
    <div className="rounded-2xl border border-pink-900/30 bg-[#0d0414]/80 backdrop-blur p-6">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
        <h2 className="text-lg font-bold text-white">Your Position</h2>
        <div className="ml-auto text-xs text-pink-400/50 bg-pink-500/10 px-2 py-0.5 rounded-full">
          {fmtPct(portfolioBps)} of supply
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-pink-900/20 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* BNDX Balance */}
          <div className="bg-black/30 rounded-xl p-4 border border-pink-900/20">
            <div className="text-xs font-medium text-pink-400/50 uppercase tracking-wider mb-1">
              BNDX Balance
            </div>
            <div className="text-xl font-bold text-white">
              {fmtTokens(tokenBalance, 2)}
            </div>
          </div>

          {/* Current Value */}
          <div className="bg-black/30 rounded-xl p-4 border border-pink-900/20">
            <div className="text-xs font-medium text-pink-400/50 uppercase tracking-wider mb-1">
              Current Value
            </div>
            <div className="text-xl font-bold text-pink-300">
              {fmtEth(tokenValueEth, 6)}
            </div>
          </div>

          {/* After-Tax Value */}
          <div className="bg-black/30 rounded-xl p-4 border border-pink-900/20">
            <div className="text-xs font-medium text-pink-400/50 uppercase tracking-wider mb-1">
              After 2% Tax
            </div>
            <div className="text-xl font-bold text-rose-300">
              {fmtEth(tokenValueEthAfterTax, 6)}
            </div>
          </div>

          {/* Unrealized P&L */}
          <div className="bg-black/30 rounded-xl p-4 border border-pink-900/20">
            <div className="text-xs font-medium text-pink-400/50 uppercase tracking-wider mb-1">
              Est. Unrealized P&L
            </div>
            <div
              className={`text-xl font-bold ${
                isProfit ? "text-green-400" : "text-red-400"
              }`}
            >
              {isProfit ? "+" : "-"}
              {fmtEth(unrealizedPnl, 6)}
            </div>
          </div>
        </div>
      )}

      <p className="mt-4 text-xs text-pink-300/30 italic">
        * P&L estimated using your proportional share of the reserve as implied cost basis. Not financial advice.
      </p>
    </div>
  );
}
