export const CURVE_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

export const CURVE_ABI = [
  // ── Write ──────────────────────────────────────────────────────────────────
  {
    name: "buy",
    type: "function",
    stateMutability: "payable",
    inputs: [{ name: "minTokens", type: "uint256" }],
    outputs: [],
  },
  {
    name: "sell",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "tokenAmount", type: "uint256" },
      { name: "minEth", type: "uint256" },
    ],
    outputs: [],
  },
  // ── Read ───────────────────────────────────────────────────────────────────
  {
    name: "spotPrice",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "tokensForEth",
    type: "function",
    stateMutability: "pure",
    inputs: [
      { name: "ethIn", type: "uint256" },
      { name: "supply", type: "uint256" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "ethForTokens",
    type: "function",
    stateMutability: "pure",
    inputs: [
      { name: "tokenAmount", type: "uint256" },
      { name: "supply", type: "uint256" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "integralCost",
    type: "function",
    stateMutability: "pure",
    inputs: [
      { name: "n", type: "uint256" },
      { name: "s", type: "uint256" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "marketCap",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "getCurveInfo",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "_supply", type: "uint256" },
      { name: "_spotPrice", type: "uint256" },
      { name: "_marketCap", type: "uint256" },
      { name: "_reserve", type: "uint256" },
      { name: "_sellTax", type: "uint256" },
    ],
  },
  {
    name: "previewBuy",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "ethIn", type: "uint256" }],
    outputs: [
      { name: "tokensOut", type: "uint256" },
      { name: "newSpotPrice", type: "uint256" },
      { name: "priceImpactBps", type: "uint256" },
    ],
  },
  {
    name: "previewSell",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokensIn", type: "uint256" }],
    outputs: [
      { name: "ethGross", type: "uint256" },
      { name: "ethNet", type: "uint256" },
      { name: "newSpotPrice", type: "uint256" },
    ],
  },
  {
    name: "getUserInfo",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [
      { name: "tokenBalance", type: "uint256" },
      { name: "tokenValueEth", type: "uint256" },
      { name: "tokenValueEthAfterTax", type: "uint256" },
      { name: "portfolioBps", type: "uint256" },
    ],
  },
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "totalSupply",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "allowance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "reserve",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  // ── Events ─────────────────────────────────────────────────────────────────
  {
    name: "Buy",
    type: "event",
    inputs: [
      { name: "buyer", type: "address", indexed: true },
      { name: "tokenAmount", type: "uint256", indexed: false },
      { name: "ethPaid", type: "uint256", indexed: false },
      { name: "newSupply", type: "uint256", indexed: false },
    ],
  },
  {
    name: "Sell",
    type: "event",
    inputs: [
      { name: "seller", type: "address", indexed: true },
      { name: "tokenAmount", type: "uint256", indexed: false },
      { name: "ethReceived", type: "uint256", indexed: false },
      { name: "newSupply", type: "uint256", indexed: false },
    ],
  },
] as const;

// Constants mirroring Solidity
export const BASE_PRICE = 1_000_000_000_000n; // 1e12 wei
export const SLOPE = 1_000_000_000n; // 1e9 wei per token
export const SELL_TAX_PCT = 2n;
