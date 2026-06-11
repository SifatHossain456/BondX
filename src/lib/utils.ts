// ── Bonding Curve Math (mirrors Solidity exactly) ──────────────────────────

const BASE_PRICE = 1_000_000_000_000n; // 1e12
const SLOPE = 1_000_000_000n; // 1e9
const WAD = 1_000_000_000_000_000_000n; // 1e18

/**
 * mulDiv(a, b, c) = a * b / c  (BigInt — no overflow issues in JS)
 */
function mulDiv(a: bigint, b: bigint, c: bigint): bigint {
  return (a * b) / c;
}

/**
 * Cost in wei to buy `n` tokens when current supply is `s`.
 * Mirrors Solidity integralCost exactly.
 * = n * BASE_PRICE / 1e18 + SLOPE * (n*s/1e18 + n^2/(2*1e18)) / 1e18
 */
export function integralCost(n: bigint, s: bigint): bigint {
  if (n === 0n) return 0n;
  const term1 = mulDiv(n, BASE_PRICE, WAD);
  const nTimesS = mulDiv(n, s, WAD);
  const nSquaredHalf = mulDiv(n, n, 2n * WAD);
  const term2 = mulDiv(SLOPE, nTimesS + nSquaredHalf, WAD);
  return term1 + term2;
}

/**
 * Binary search for tokens out given ethIn and current supply.
 * Mirrors the Solidity binary search loop exactly.
 */
export function tokensForEth(ethIn: bigint, supply: bigint): bigint {
  if (ethIn === 0n) return 0n;

  let lo = 0n;
  let hi = ethIn / BASE_PRICE + WAD; // upper bound
  if (hi > 10n ** 27n) hi = 10n ** 27n;

  for (let i = 0; i < 64; i++) {
    if (lo >= hi) break;
    const mid = (lo + hi + 1n) / 2n;
    const cost = integralCost(mid, supply);
    if (cost <= ethIn) {
      lo = mid;
    } else {
      hi = mid - 1n;
    }
  }
  return lo;
}

/**
 * ETH received for selling `n` tokens from `supply`.
 * Mirrors Solidity ethForTokens exactly.
 */
export function ethForTokens(n: bigint, supply: bigint): bigint {
  if (n === 0n || supply < n) return 0n;
  return integralCost(n, supply - n);
}

/**
 * Spot price at a given supply level (wei per 1 whole token).
 */
export function spotPriceAt(supply: bigint): bigint {
  return BASE_PRICE + mulDiv(SLOPE, supply, WAD);
}

/**
 * Market cap at a given supply level (wei).
 */
export function marketCapAt(supply: bigint): bigint {
  return mulDiv(spotPriceAt(supply), supply, WAD);
}

// ── Formatting ──────────────────────────────────────────────────────────────

/**
 * Format wei as "0.001234 ETH"
 */
export function fmtEth(wei: bigint, dp = 6): string {
  if (wei === 0n) return "0.000000 ETH";
  const eth = Number(wei) / 1e18;
  return eth.toFixed(dp) + " ETH";
}

/**
 * Format raw token amount (1e18 decimals) as "1,234,567 BNDX"
 */
export function fmtTokens(raw: bigint, dp = 0): string {
  if (raw === 0n) return "0 BNDX";
  const tokens = Number(raw) / 1e18;
  return (
    tokens.toLocaleString("en-US", {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp,
    }) + " BNDX"
  );
}

/**
 * Format price in wei as "0.00000142 ETH" (8 decimal places)
 */
export function fmtPrice(wei: bigint): string {
  if (wei === 0n) return "0.00000000 ETH";
  const eth = Number(wei) / 1e18;
  // Use up to 10 significant figures but show at least 8 decimal places
  if (eth < 0.000001) return eth.toFixed(10).replace(/0+$/, "0") + " ETH";
  if (eth < 0.0001) return eth.toFixed(8) + " ETH";
  if (eth < 0.01) return eth.toFixed(8) + " ETH";
  return eth.toFixed(6) + " ETH";
}

/**
 * Format market cap (wei) as "$1.23K" / "$45.6M" (assume ETH = $2000)
 */
export function fmtMcap(wei: bigint): string {
  const usd = (Number(wei) / 1e18) * 2000;
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(2)}B`;
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(2)}M`;
  if (usd >= 1_000) return `$${(usd / 1_000).toFixed(2)}K`;
  return `$${usd.toFixed(2)}`;
}

/**
 * Format basis points as "2.34%"
 */
export function fmtPct(bps: bigint): string {
  return (Number(bps) / 100).toFixed(2) + "%";
}

/**
 * Return Tailwind color class based on price impact
 */
export function impactColor(bps: bigint): string {
  const n = Number(bps);
  if (n < 50) return "text-green-400";
  if (n < 200) return "text-yellow-400";
  if (n < 500) return "text-orange-400";
  return "text-red-400";
}
