const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying BondingCurve with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");

  // Deploy BondingCurve
  const BondingCurve = await ethers.getContractFactory("BondingCurve");
  const curve = await BondingCurve.deploy();
  await curve.waitForDeployment();

  const address = await curve.getAddress();
  console.log("\nBondingCurve deployed to:", address);

  // ── Seed: Buy 1,000,000 tokens ──────────────────────────────────────────
  // Calculate cost to buy 1,000,000 tokens (1e24 in 1e18 decimals) from supply = 0
  // integralCost(1_000_000 * 1e18, 0)
  // = n * BASE_PRICE / 1e18 + SLOPE * (n*0 + n^2/2) / 1e18 / 1e18
  // n = 1e24, BASE_PRICE = 1e12, SLOPE = 1e9
  // term1 = 1e24 * 1e12 / 1e18 = 1e18
  // term2 = 1e9 * (1e24 * 1e24 / (2 * 1e18)) / 1e18
  //       = 1e9 * (1e48 / 2e18) / 1e18
  //       = 1e9 * 5e29 / 1e18
  //       = 5e20
  // total ≈ 1e18 + 5e20 ≈ 501e18 ≈ 501 ETH (too much for seed)
  //
  // Instead, seed with 0.01 ETH and let the contract calculate tokens
  const seedEth = ethers.parseEther("0.01");

  // Preview how many tokens we'd get
  const supply = await curve.totalSupply();
  const tokensOut = await curve.tokensForEth(seedEth, supply);

  console.log("\nSeeding with", ethers.formatEther(seedEth), "ETH...");
  console.log("Expected tokens:", ethers.formatUnits(tokensOut, 18), "BNDX");

  const buyTx = await curve.buy(0, { value: seedEth }); // minTokens = 0 for seed
  await buyTx.wait();
  console.log("Seed buy tx:", buyTx.hash);

  // ── Print curve state ────────────────────────────────────────────────────
  const info = await curve.getCurveInfo();
  console.log("\n── BondingCurve State ──");
  console.log("Address:      ", address);
  console.log("Total Supply: ", ethers.formatUnits(info._supply, 18), "BNDX");
  console.log("Spot Price:   ", ethers.formatEther(info._spotPrice), "ETH per BNDX");
  console.log("Market Cap:   ", ethers.formatEther(info._marketCap), "ETH");
  console.log("Reserve:      ", ethers.formatEther(info._reserve), "ETH");
  console.log("Sell Tax:     ", info._sellTax.toString(), "%");

  // Write address to a file for frontend
  const fs = require("fs");
  const output = {
    BondingCurve: address,
    network: hre.network.name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    deployedAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    __dirname + "/../deployment.json",
    JSON.stringify(output, null, 2)
  );
  console.log("\nDeployment info saved to contracts/deployment.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
