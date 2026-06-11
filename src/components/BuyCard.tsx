"use client";

import { useState, useMemo } from "react";
import { useAccount, useBalance } from "wagmi";
import { parseEther } from "viem";
import { useBuy } from "@/hooks/useBondX";
import { useCurveInfo } from "@/hooks/useBondX";
import {
  tokensForEth,
  spotPriceAt,
  fmtTokens,
  fmtPrice,
  fmtEth,
  fmtPct,
  impactColor,
} from "@/lib/utils";

export default function BuyCard() {
  const { address, isConnected } = useAccount();
  const [ethInput, setEthInput] = useState("");
  const [slippage, setSlippage] = useState(1); // 1%

  const { supply, spotPrice: currentSpotPrice } = useCurveInfo();
  const { buy, isPending, isConfirming, isSuccess } = useBuy();

  const { data: ethBalance } = useBalance({ address });

  // Client-side preview using exact same math as Solidity
  const preview = useMemo(() => {
    let ethIn = 0n;
    try {
      if (ethInput && parseFloat(ethInput) > 0) {
        ethIn = parseEther(ethInput);
      }
    } catch {
      return null;
    }
    if (ethIn === 0n) return null;

    const tokens = tokensForEth(ethIn, supply);
    if (tokens === 0n) return null;

    const newSupply = supply + tokens;
    const newPrice = spotPriceAt(newSupply);
    const oldPrice = currentSpotPrice;
    const priceImpactBps =
      oldPrice > 0n
        ? ((newPrice - oldPrice) * 10000n) / oldPrice
        : 0n;

    // Slippage-adjusted minimum
    const minTokens =
      (tokens * BigInt(Math.floor((100 - slippage) * 100))) / 10000n;

    return { tokens, newPrice, priceImpactBps, minTokens, ethIn };
  }, [ethInput, supply, currentSpotPrice, slippage]);

  const handleBuy = async () => {
    if (!preview) return;
    try {
      await buy(preview.minTokens, preview.ethIn);
      setEthInput("");
    } catch (err) {
      console.error("Buy failed:", err);
    }
  };

  const isLoading = isPending || isConfirming;

  return (
    <div className="rounded-2xl border border-pink-900/30 bg-[#0d0414]/80 backdrop-blur p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">Buy BNDX</h2>
        <div className="flex items-center gap-1 text-xs">
          <span className="text-pink-300/50">Slippage:</span>
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setSlippage(s)}
              className={`px-2 py-0.5 rounded text-xs font-medium transition-all ${
                slippage === s
                  ? "bg-pink-500 text-white"
                  : "text-pink-300/60 hover:text-white"
              }`}
            >
              {s}%
            </button>
          ))}
        </div>
      </div>

      {/* ETH Input */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-pink-300/70">
            You Pay
          </label>
          {isConnected && ethBalance && (
            <button
              className="text-xs text-pink-400/60 hover:text-pink-400 transition-colors"
              onClick={() =>
                setEthInput(
                  (
                    Number(ethBalance.value) /
                    1e18 *
                    0.95
                  ).toFixed(6)
                )
              }
            >
              Balance: {fmtEth(ethBalance.value, 4)}
            </button>
          )}
        </div>
        <div className="relative">
          <input
            type="number"
            value={ethInput}
            onChange={(e) => setEthInput(e.target.value)}
            placeholder="0.0"
            min="0"
            step="0.001"
            className="w-full bg-black/40 border border-pink-900/40 rounded-xl px-4 py-4 text-2xl font-bold text-white placeholder-pink-900/60 focus:outline-none focus:border-pink-500/60 focus:ring-1 focus:ring-pink-500/20 transition-all pr-20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex-shrink-0" />
            <span className="text-sm font-bold text-white">ETH</span>
          </div>
        </div>
      </div>

      {/* Arrow */}
      <div className="flex justify-center my-3">
        <div className="w-8 h-8 rounded-full bg-pink-500/10 border border-pink-500/30 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 2v10M3 8l4 4 4-4" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Preview Output */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-pink-300/70">
            You Receive
          </label>
        </div>
        <div className="bg-black/40 border border-pink-900/40 rounded-xl px-4 py-4">
          <div className="text-2xl font-bold text-white">
            {preview ? fmtTokens(preview.tokens, 0) : "0 BNDX"}
          </div>
          {preview && (
            <div className="mt-2 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-pink-300/50">New price after:</span>
                <span className="text-pink-300">{fmtPrice(preview.newPrice)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-pink-300/50">Price impact:</span>
                <span className={`font-semibold ${impactColor(preview.priceImpactBps)}`}>
                  +{fmtPct(preview.priceImpactBps)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-pink-300/50">Min receive ({slippage}% slip):</span>
                <span className="text-pink-300/70">{fmtTokens(preview.minTokens, 0)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Buy Button */}
      <button
        onClick={handleBuy}
        disabled={!isConnected || !preview || isLoading}
        className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
          !isConnected || !preview || isLoading
            ? "bg-pink-900/30 text-pink-900 cursor-not-allowed"
            : "bg-gradient-to-r from-pink-600 to-fuchsia-500 hover:from-pink-500 hover:to-fuchsia-400 text-white shadow-lg shadow-pink-500/20 hover:shadow-pink-500/40 hover:scale-[1.02] active:scale-[0.98]"
        }`}
      >
        {!isConnected
          ? "Connect Wallet"
          : isPending
          ? "Confirm in wallet…"
          : isConfirming
          ? "Confirming…"
          : isSuccess
          ? "Buy successful!"
          : "Buy BNDX"}
      </button>

      {isSuccess && (
        <p className="mt-2 text-center text-sm text-green-400">
          Purchase successful! Your BNDX tokens are in your wallet.
        </p>
      )}
    </div>
  );
}
