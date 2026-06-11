"use client";

import { useCurveInfo } from "@/hooks/useBondX";
import { fmtPrice, fmtTokens, fmtMcap, fmtEth, spotPriceAt } from "@/lib/utils";

// Generate SVG path for the bonding curve
// Price(supply) = BASE_PRICE + SLOPE * supply / 1e18
// We render supply in "whole tokens" for display
function generateCurvePath(
  currentSupplyRaw: bigint,
  svgWidth: number,
  svgHeight: number,
  paddingX: number,
  paddingY: number
): { path: string; dotX: number; dotY: number } {
  const BASE_PRICE = 1_000_000_000_000n; // 1e12
  const SLOPE = 1_000_000_000n; // 1e9
  const WAD = 1_000_000_000_000_000_000n;

  // Show 0 to current supply + 30%
  const currentSupply = Number(currentSupplyRaw) / 1e18; // in whole tokens
  const maxSupply = Math.max(currentSupply * 1.3, 1000); // at least 1000 tokens range
  const minSupply = 0;

  // Price range
  const priceAtMin = Number(BASE_PRICE + (SLOPE * BigInt(Math.floor(minSupply * 1e18)) / WAD)) / 1e18;
  const priceAtMax = Number(BASE_PRICE + (SLOPE * BigInt(Math.floor(maxSupply * 1e18)) / WAD)) / 1e18;

  const chartWidth = svgWidth - 2 * paddingX;
  const chartHeight = svgHeight - 2 * paddingY;

  // Map supply to X, price to Y (Y flipped: 0 = top)
  const supplyToX = (s: number) =>
    paddingX + ((s - minSupply) / (maxSupply - minSupply)) * chartWidth;

  const priceToY = (p: number) =>
    svgHeight - paddingY - ((p - priceAtMin) / (priceAtMax - priceAtMin)) * chartHeight;

  // Generate path with 60 points
  const numPoints = 60;
  const points: [number, number][] = [];

  for (let i = 0; i <= numPoints; i++) {
    const s = minSupply + (i / numPoints) * (maxSupply - minSupply);
    const sBig = BigInt(Math.floor(s * 1e18));
    const price = Number(BASE_PRICE + (SLOPE * sBig) / WAD) / 1e18;
    points.push([supplyToX(s), priceToY(price)]);
  }

  // Build smooth SVG path
  let path = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    path += ` L ${points[i][0].toFixed(2)} ${points[i][1].toFixed(2)}`;
  }

  // Current position dot
  const dotX = supplyToX(currentSupply);
  const dotY = priceToY(Number(BASE_PRICE + (SLOPE * BigInt(Math.floor(currentSupply * 1e18))) / WAD) / 1e18);

  return { path, dotX, dotY };
}

export default function CurveStats() {
  const { supply, spotPrice, marketCap, reserve, isLoading } = useCurveInfo();

  const svgWidth = 600;
  const svgHeight = 180;
  const paddingX = 40;
  const paddingY = 20;

  const { path, dotX, dotY } = generateCurvePath(
    supply,
    svgWidth,
    svgHeight,
    paddingX,
    paddingY
  );

  return (
    <div id="curve" className="rounded-2xl border border-pink-900/30 bg-[#0d0414]/80 backdrop-blur overflow-hidden">
      {/* Main stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-pink-900/20">
        {/* Spot Price — hero stat */}
        <div className="p-6 md:p-8 bg-gradient-to-br from-pink-900/20 to-transparent">
          <div className="text-xs font-semibold uppercase tracking-widest text-pink-400/60 mb-2">
            Spot Price
          </div>
          <div className="text-3xl md:text-4xl font-black text-pink-400 leading-none tabular-nums">
            {isLoading ? (
              <span className="animate-pulse text-pink-900">Loading…</span>
            ) : (
              fmtPrice(spotPrice)
            )}
          </div>
          <div className="mt-2 text-xs text-pink-300/40">per BNDX token</div>
        </div>

        {/* Market Cap */}
        <div className="p-6 md:p-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-pink-400/60 mb-2">
            Market Cap
          </div>
          <div className="text-2xl md:text-3xl font-bold text-white leading-none tabular-nums">
            {isLoading ? "—" : fmtMcap(marketCap)}
          </div>
          <div className="mt-2 text-xs text-pink-300/40">at $2000/ETH</div>
        </div>

        {/* Total Supply */}
        <div className="p-6 md:p-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-pink-400/60 mb-2">
            Total Supply
          </div>
          <div className="text-2xl md:text-3xl font-bold text-white leading-none tabular-nums">
            {isLoading ? "—" : fmtTokens(supply, 0)}
          </div>
          <div className="mt-2 text-xs text-pink-300/40">BNDX minted</div>
        </div>

        {/* Reserve */}
        <div className="p-6 md:p-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-pink-400/60 mb-2">
            Reserve
          </div>
          <div className="text-2xl md:text-3xl font-bold text-white leading-none tabular-nums">
            {isLoading ? "—" : fmtEth(reserve, 6)}
          </div>
          <div className="mt-2 text-xs text-pink-300/40">ETH backing tokens</div>
        </div>
      </div>

      {/* Bonding Curve SVG Visualization */}
      <div className="p-4 md:p-6 border-t border-pink-900/20">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-semibold uppercase tracking-widest text-pink-400/60">
            Price Curve — Linear Bonding
          </div>
          <div className="text-xs text-pink-300/40">
            Supply → Price (mathematically determined)
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-xl bg-black/30">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full"
            style={{ height: "180px" }}
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <linearGradient id="curveGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#db2777" />
                <stop offset="100%" stopColor="#f472b6" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Grid lines */}
            {[0.25, 0.5, 0.75].map((t, i) => (
              <line
                key={i}
                x1={paddingX}
                y1={paddingY + t * (svgHeight - 2 * paddingY)}
                x2={svgWidth - paddingX}
                y2={paddingY + t * (svgHeight - 2 * paddingY)}
                stroke="#831843"
                strokeWidth="0.5"
                strokeDasharray="4,4"
                opacity="0.4"
              />
            ))}

            {/* Filled area under curve */}
            <path
              d={`${path} L ${svgWidth - paddingX} ${svgHeight - paddingY} L ${paddingX} ${svgHeight - paddingY} Z`}
              fill="url(#curveGrad)"
              opacity="0.3"
            />

            {/* Main curve line */}
            <path
              d={path}
              stroke="url(#lineGrad)"
              strokeWidth="2.5"
              fill="none"
              filter="url(#glow)"
            />

            {/* Current supply vertical line */}
            {supply > 0n && (
              <line
                x1={dotX}
                y1={paddingY}
                x2={dotX}
                y2={svgHeight - paddingY}
                stroke="#f472b6"
                strokeWidth="1"
                strokeDasharray="4,3"
                opacity="0.5"
              />
            )}

            {/* Current position dot */}
            {supply > 0n && (
              <>
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="6"
                  fill="#ec4899"
                  opacity="0.3"
                  filter="url(#glow)"
                />
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="4"
                  fill="#ec4899"
                  filter="url(#glow)"
                />
                <circle cx={dotX} cy={dotY} r="2" fill="white" />
              </>
            )}

            {/* Axis labels */}
            <text
              x={paddingX}
              y={svgHeight - 5}
              fontSize="9"
              fill="#831843"
              textAnchor="start"
            >
              Supply →
            </text>
            <text
              x={5}
              y={paddingY + 4}
              fontSize="9"
              fill="#831843"
              textAnchor="start"
              transform={`rotate(-90, 5, ${paddingY + 4})`}
            >
              Price
            </text>

            {/* "You are here" label */}
            {supply > 0n && dotX > paddingX + 10 && dotX < svgWidth - paddingX - 40 && (
              <text
                x={dotX + 8}
                y={dotY - 8}
                fontSize="8"
                fill="#f472b6"
                textAnchor="start"
              >
                ● now
              </text>
            )}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap gap-4 text-xs text-pink-300/50">
          <span>
            <span className="text-pink-400">price(s)</span> = BASE_PRICE + SLOPE × s / 10¹⁸
          </span>
          <span>
            <span className="text-pink-400">BASE</span> = 10¹² wei
          </span>
          <span>
            <span className="text-pink-400">SLOPE</span> = 10⁹ wei/token
          </span>
        </div>
      </div>
    </div>
  );
}
