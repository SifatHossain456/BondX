"use client";

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { CURVE_ADDRESS, CURVE_ABI } from "@/lib/contracts";

// ── Read Hooks ──────────────────────────────────────────────────────────────

export function useCurveInfo() {
  const { data, isLoading, refetch } = useReadContract({
    address: CURVE_ADDRESS,
    abi: CURVE_ABI,
    functionName: "getCurveInfo",
    query: {
      refetchInterval: 2000,
    },
  });

  return {
    supply: data?.[0] ?? 0n,
    spotPrice: data?.[1] ?? 0n,
    marketCap: data?.[2] ?? 0n,
    reserve: data?.[3] ?? 0n,
    sellTax: data?.[4] ?? 2n,
    isLoading,
    refetch,
  };
}

export function useUserInfo(address?: `0x${string}`) {
  const { data, isLoading, refetch } = useReadContract({
    address: CURVE_ADDRESS,
    abi: CURVE_ABI,
    functionName: "getUserInfo",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchInterval: 3000,
    },
  });

  return {
    tokenBalance: data?.[0] ?? 0n,
    tokenValueEth: data?.[1] ?? 0n,
    tokenValueEthAfterTax: data?.[2] ?? 0n,
    portfolioBps: data?.[3] ?? 0n,
    isLoading,
    refetch,
  };
}

export function usePreviewBuy(ethIn: bigint) {
  const { data, isLoading } = useReadContract({
    address: CURVE_ADDRESS,
    abi: CURVE_ABI,
    functionName: "previewBuy",
    args: [ethIn],
    query: {
      enabled: ethIn > 0n,
    },
  });

  return {
    tokensOut: data?.[0] ?? 0n,
    newSpotPrice: data?.[1] ?? 0n,
    priceImpactBps: data?.[2] ?? 0n,
    isLoading,
  };
}

export function usePreviewSell(tokensIn: bigint) {
  const { data, isLoading } = useReadContract({
    address: CURVE_ADDRESS,
    abi: CURVE_ABI,
    functionName: "previewSell",
    args: [tokensIn],
    query: {
      enabled: tokensIn > 0n,
    },
  });

  return {
    ethGross: data?.[0] ?? 0n,
    ethNet: data?.[1] ?? 0n,
    newSpotPrice: data?.[2] ?? 0n,
    isLoading,
  };
}

// ── Write Hooks ─────────────────────────────────────────────────────────────

export function useBuy() {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const buy = async (minTokens: bigint, value: bigint) => {
    return writeContractAsync({
      address: CURVE_ADDRESS,
      abi: CURVE_ABI,
      functionName: "buy",
      args: [minTokens],
      value,
    });
  };

  return { buy, isPending, isConfirming, isSuccess };
}

export function useSell() {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const sell = async (tokenAmount: bigint, minEth: bigint) => {
    return writeContractAsync({
      address: CURVE_ADDRESS,
      abi: CURVE_ABI,
      functionName: "sell",
      args: [tokenAmount, minEth],
    });
  };

  return { sell, isPending, isConfirming, isSuccess };
}
