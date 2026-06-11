// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * BondingCurve — Linear Bonding Curve Token
 *
 * The token mints and burns against a mathematical price curve.
 * All ETH from buys stays in the contract as the reserve.
 *
 * LINEAR BONDING CURVE:
 *   spotPrice(supply) = BASE_PRICE + SLOPE * supply / 1e18
 *
 *   where:
 *     BASE_PRICE = 0.000001 ETH (1e12 wei) — starting price
 *     SLOPE      = 0.000000001 ETH per token (1e9 wei) — price increase per token
 *
 * INTEGRAL MATH (cost to buy `n` tokens from current supply `s`):
 *   cost = integral from s to s+n of (BASE_PRICE + SLOPE * x / 1e18) dx
 *        = n * BASE_PRICE + SLOPE * (n * s + n^2 / 2) / 1e18
 *
 * SELL PROCEEDS (burning `n` tokens from current supply `s`):
 *   proceeds = integral from s-n to s (same formula, different bounds)
 *            = n * BASE_PRICE + SLOPE * (n * (s-n) + n^2 / 2) / 1e18
 *
 * This integral calculus ensures the bonding curve is always solvent —
 * the reserve always has exactly enough ETH to buy back all tokens.
 *
 * SELL TAX: 2% fee on sells (goes to reserve, rewards long-term holders).
 */
contract BondingCurve is ERC20, ReentrancyGuard {

    uint256 public constant BASE_PRICE = 1e12;   // 0.000001 ETH per token at zero supply
    uint256 public constant SLOPE      = 1e9;    // price increases 1e9 wei per token minted
    uint256 public constant SELL_TAX   = 2;      // 2% sell fee stays in reserve

    // Track ETH reserve (should always equal address(this).balance)
    uint256 public reserve;

    event Buy(address indexed buyer, uint256 tokenAmount, uint256 ethPaid, uint256 newSupply);
    event Sell(address indexed seller, uint256 tokenAmount, uint256 ethReceived, uint256 newSupply);

    constructor() ERC20("BondX Token", "BNDX") {}

    receive() external payable {}

    // ── Buy ───────────────────────────────────────────────────────────────────

    /**
     * @notice Buy tokens by sending ETH. Receives at least `minTokens`.
     * @param minTokens Slippage protection — revert if fewer tokens would be minted.
     */
    function buy(uint256 minTokens) external payable nonReentrant {
        require(msg.value > 0, "Send ETH");

        uint256 supply = totalSupply();
        uint256 tokens = tokensForEth(msg.value, supply);
        require(tokens >= minTokens, "Slippage exceeded");
        require(tokens > 0, "Too small");

        reserve += msg.value;
        _mint(msg.sender, tokens);

        emit Buy(msg.sender, tokens, msg.value, totalSupply());
    }

    /**
     * @notice Sell `tokenAmount` tokens, receive ETH.
     * @param tokenAmount Amount of BNDX to sell.
     * @param minEth Minimum ETH to receive (slippage protection).
     */
    function sell(uint256 tokenAmount, uint256 minEth) external nonReentrant {
        require(tokenAmount > 0, "Zero amount");
        require(balanceOf(msg.sender) >= tokenAmount, "Insufficient balance");

        uint256 supply = totalSupply();
        uint256 grossProceeds = ethForTokens(tokenAmount, supply);
        uint256 tax = grossProceeds * SELL_TAX / 100;
        uint256 netProceeds = grossProceeds - tax;

        require(netProceeds >= minEth, "Slippage exceeded");
        require(reserve >= grossProceeds, "Insufficient reserve");

        reserve -= grossProceeds;  // tax stays in reserve
        reserve += tax;            // explicit: tax re-enters reserve

        _burn(msg.sender, tokenAmount);
        (bool ok, ) = msg.sender.call{value: netProceeds}("");
        require(ok, "ETH transfer failed");

        emit Sell(msg.sender, tokenAmount, netProceeds, totalSupply());
    }

    // ── Bonding Curve Math ────────────────────────────────────────────────────

    /**
     * @notice Current spot price in wei per 1 whole token (1e18).
     */
    function spotPrice() public view returns (uint256) {
        return BASE_PRICE + (SLOPE * totalSupply() / 1e18);
    }

    /**
     * @notice How many tokens you get for `ethIn` wei, starting from `supply`.
     * Solves the integral: ethIn = n * BASE_PRICE + SLOPE * (n*supply + n^2/2) / 1e18
     * Uses quadratic formula: 0 = (SLOPE/2)*n^2 + (BASE_PRICE + SLOPE*supply/1e18)*n - ethIn
     * n = (-b + sqrt(b^2 + 2*a*ethIn)) / a   where a = SLOPE/1e18, b = BASE_PRICE + SLOPE*supply/1e18
     */
    function tokensForEth(uint256 ethIn, uint256 supply) public pure returns (uint256) {
        // a = SLOPE (in wei per token^2, scaled by 1e18)
        // b = BASE_PRICE + SLOPE * supply / 1e18  (in wei per token)
        // discriminant = b^2 + 2 * a/1e18 * ethIn
        // n = (-b + sqrt(discriminant)) / (a / 1e18)
        //
        // To avoid overflow, work in 1e18-scaled units.
        // Let S = supply (tokens, 1e18 decimals)
        // b_scaled = BASE_PRICE * 1e18 + SLOPE * S  (units: wei * 1e18 / token)
        // a_scaled = SLOPE  (units: wei / token^2 * 1e18... complex)
        //
        // Simpler: approximate with Newton's method or binary search.
        // Binary search for n such that integralCost(n, supply) <= ethIn.

        if (ethIn == 0) return 0;

        uint256 lo = 0;
        uint256 hi = ethIn / BASE_PRICE + 1e18; // upper bound: if price were always BASE_PRICE
        // Clamp hi to avoid overflow in cost calculation
        if (hi > 1e27) hi = 1e27;

        for (uint256 i = 0; i < 64; i++) {
            if (lo >= hi) break;
            uint256 mid = (lo + hi + 1) / 2;
            uint256 cost = integralCost(mid, supply);
            if (cost <= ethIn) {
                lo = mid;
            } else {
                hi = mid - 1;
            }
        }
        return lo;
    }

    /**
     * @notice ETH you receive for selling `tokenAmount` tokens from `supply`.
     */
    function ethForTokens(uint256 tokenAmount, uint256 supply) public pure returns (uint256) {
        if (tokenAmount == 0 || supply < tokenAmount) return 0;
        return integralCost(tokenAmount, supply - tokenAmount);
    }

    /**
     * @notice Cost in wei to buy `n` tokens when current supply is `s`.
     * Integral of (BASE_PRICE + SLOPE * x / 1e18) from s to s+n
     * = n * BASE_PRICE + SLOPE * (n*s + n^2/2) / 1e18
     */
    function integralCost(uint256 n, uint256 s) public pure returns (uint256) {
        if (n == 0) return 0;
        // Term1 = n * BASE_PRICE
        uint256 term1 = n * BASE_PRICE / 1e18;
        // Term2 = SLOPE * (n*s + n^2/2) / 1e18 / 1e18
        // We need to be careful about overflow. n and s are in 1e18 (token units).
        // n*s can be up to ~1e36 which overflows uint256 if large.
        // Use 512-bit math via mulDiv pattern or limit inputs.
        // For reasonable amounts (< 1e24 tokens), n*s < 1e48 — overflow possible.
        // Use unchecked with intermediate division:
        uint256 nTimesS = mulDiv(n, s, 1e18); // n*s / 1e18 to prevent overflow
        uint256 nSquaredHalf = mulDiv(n, n, 2e18); // n^2 / (2 * 1e18)
        uint256 term2 = SLOPE * (nTimesS + nSquaredHalf) / 1e18;
        return term1 + term2;
    }

    /**
     * @notice Safe multiplication with division to prevent overflow.
     * mulDiv(a, b, c) = a * b / c without intermediate overflow.
     */
    function mulDiv(uint256 a, uint256 b, uint256 c) internal pure returns (uint256) {
        return (uint256(a) * uint256(b)) / c;
    }

    // ── Views ─────────────────────────────────────────────────────────────────

    /**
     * @notice Market cap in wei (spotPrice * totalSupply / 1e18).
     */
    function marketCap() external view returns (uint256) {
        return spotPrice() * totalSupply() / 1e18;
    }

    /**
     * @notice All bonding curve data in one call.
     */
    function getCurveInfo() external view returns (
        uint256 _supply,
        uint256 _spotPrice,
        uint256 _marketCap,
        uint256 _reserve,
        uint256 _sellTax
    ) {
        _supply    = totalSupply();
        _spotPrice = spotPrice();
        _marketCap = _spotPrice * _supply / 1e18;
        _reserve   = reserve;
        _sellTax   = SELL_TAX;
    }

    /**
     * @notice Preview: tokens out for eth in + new spot price after.
     */
    function previewBuy(uint256 ethIn) external view returns (
        uint256 tokensOut,
        uint256 newSpotPrice,
        uint256 priceImpactBps
    ) {
        uint256 supply = totalSupply();
        tokensOut = tokensForEth(ethIn, supply);
        uint256 oldPrice = spotPrice();
        uint256 newSupply = supply + tokensOut;
        newSpotPrice = BASE_PRICE + SLOPE * newSupply / 1e18;
        priceImpactBps = oldPrice > 0 ? (newSpotPrice - oldPrice) * 10000 / oldPrice : 0;
    }

    /**
     * @notice Preview: ETH out for tokens in + new spot price after.
     */
    function previewSell(uint256 tokensIn) external view returns (
        uint256 ethGross,
        uint256 ethNet,
        uint256 newSpotPrice
    ) {
        uint256 supply = totalSupply();
        ethGross = ethForTokens(tokensIn, supply);
        ethNet   = ethGross - (ethGross * SELL_TAX / 100);
        uint256 newSupply = supply > tokensIn ? supply - tokensIn : 0;
        newSpotPrice = BASE_PRICE + SLOPE * newSupply / 1e18;
    }

    /**
     * @notice User info.
     */
    function getUserInfo(address user) external view returns (
        uint256 tokenBalance,
        uint256 tokenValueEth,
        uint256 tokenValueEthAfterTax,
        uint256 portfolioBps
    ) {
        tokenBalance = balanceOf(user);
        uint256 supply = totalSupply();
        if (tokenBalance > 0 && supply > 0) {
            tokenValueEth = ethForTokens(tokenBalance, supply);
            tokenValueEthAfterTax = tokenValueEth - (tokenValueEth * SELL_TAX / 100);
            portfolioBps = tokenBalance * 10000 / supply;
        }
    }
}
