"use client";

import { useState, useMemo } from "react";
import { useAccount } from "wagmi";
import { parseUnits } from "viem";
import { useSell } from "@/hooks/useBondX";
import { useCurveInfo, useUserInfo } from "@/hooks/useBondX";
import {
  ethForTokens,
  spotPriceAt,
  fmtEth,
  fmtTokens,
  fmtPrice,
} from "@/lib/utils";

const SELL_TAX_PCT = 2n;

export default function SellCard() {
  const { address, isConnected } = useAccount();
  const [tokenInput, setTokenInput] = useState("");
  const [slippage, setSlippage] = useState(1); // 1%

  const { supply } = useCurveInfo();
  const { tokenBalance } = useUserInfo(address);
  const { sell, isPending, isConfirming, isSuccess } = useSell();

  // Client-side preview
  const preview = useMemo(() => {
    let tokensIn = 0n;
    try {
      if (tokenInput && parseFloat(tokenInput) > 0) {
        tokensIn = parseUnits(tokenInput, 18);
      }
    } catch {
      return null;
    }
    if (tokensIn === 0n || supply < tokensIn) return null;

    const ethGross = ethForTokens(tokensIn, supply);
    if (ethGross === 0n) return null;

    const tax = (ethGross * SELL_TAX_PCT) / 100n;
    const ethNet = ethGross - tax;

    const newSupply = supply - tokensIn;
    const newPrice = spotPriceAt(newSupply);

    // Slippage protection
    const minEth = (ethNet * BigInt(Math.floor((100 - slippage) * 100))) / 10000n;

    return { tokensIn, ethGross, tax, ethNet, newPrice, minEth };
  }, [tokenInput, supply, slippage]);

  const handleSell = async () => {
    if (!preview) return;
    try {
      await sell(preview.tokensIn, preview.minEth);
      setTokenInput("");
    } catch (err) {
      console.error("Sell failed:", err);
    }
  };

  const handleMax = () => {
    if (tokenBalance > 0n) {
      setTokenInput((Number(tokenBalance) / 1e18).toFixed(6));
    }
  };

  const isLoading = isPending || isConfirming;

  return (
    <div className="rounded-2xl border border-rose-900/30 bg-[#0d0414]/80 backdrop-blur p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">Sell BNDX</h2>
        <div className="flex items-center gap-1 text-xs">
          <span className="text-rose-300/50">Slippage:</span>
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setSlippage(s)}
              className={`px-2 py-0.5 rounded text-xs font-medium transition-all ${
                slippage === s
                  ? "bg-rose-500 text-white"
                  : "text-rose-300/60 hover:text-white"
              }`}
            >
              {s}%
            </button>
          ))}
        </div>
      </div>

      {/* Token Input */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-rose-300/70">
            You Sell
          </label>
          {isConnected && tokenBalance > 0n && (
            <button
              className="text-xs text-rose-400/60 hover:text-rose-400 transition-colors"
              onClick={handleMax}
            >
              Balance: {fmtTokens(tokenBalance, 2)}
            </button>
          )}
        </div>
        <div className="relative">
          <input
            type="number"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="0.0"
            min="0"
            className="w-full bg-black/40 border border-rose-900/40 rounded-xl px-4 py-4 text-2xl font-bold text-white placeholder-rose-900/60 focus:outline-none focus:border-rose-500/60 focus:ring-1 focus:ring-rose-500/20 transition-all pr-28 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <button
              onClick={handleMax}
              className="text-xs font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 px-2 py-0.5 rounded transition-all"
            >
              MAX
            </button>
            <div className="flex items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-pink-500 to-fuchsia-500 flex-shrink-0" />
              <span className="text-sm font-bold text-white">BNDX</span>
            </div>
          </div>
        </div>
      </div>

      {/* Arrow */}
      <div className="flex justify-center my-3">
        <div className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 2v10M3 8l4 4 4-4" stroke="#f43f5e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Preview Output */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-rose-300/70">
            You Receive
          </label>
        </div>
        <div className="bg-black/40 border border-rose-900/40 rounded-xl px-4 py-4">
          <div className="text-2xl font-bold text-white">
            {preview ? fmtEth(preview.ethNet, 6) : "0 ETH"}
          </div>
          {preview && (
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-rose-300/50">Gross proceeds:</span>
                <span className="text-rose-200/70">{fmtEth(preview.ethGross, 6)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-rose-300/50">Sell fee (2%):</span>
                <span className="text-rose-400">− {fmtEth(preview.tax, 6)}</span>
              </div>
              <div className="h-px bg-rose-900/30 my-1" />
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-rose-300/70">You receive (net):</span>
                <span className="text-white">{fmtEth(preview.ethNet, 6)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-rose-300/50">New price after:</span>
                <span className="text-rose-300">{fmtPrice(preview.newPrice)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sell Button */}
      <button
        onClick={handleSell}
        disabled={!isConnected || !preview || isLoading}
        className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
          !isConnected || !preview || isLoading
            ? "bg-rose-900/30 text-rose-900 cursor-not-allowed"
            : "bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white shadow-lg shadow-rose-500/20 hover:shadow-rose-500/40 hover:scale-[1.02] active:scale-[0.98]"
        }`}
      >
        {!isConnected
          ? "Connect Wallet"
          : isPending
          ? "Confirm in wallet…"
          : isConfirming
          ? "Confirming…"
          : isSuccess
          ? "Sold successfully!"
          : "Sell BNDX"}
      </button>

      {isSuccess && (
        <p className="mt-2 text-center text-sm text-green-400">
          Sale successful! ETH has been sent to your wallet.
        </p>
      )}
    </div>
  );
}
