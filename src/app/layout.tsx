import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "BondX — Continuous Bonding Curve Token",
  description:
    "Buy early. Sell higher. BondX is a linear bonding curve token on Base Sepolia — price rises with every buy, falls with every sell. No order book, no liquidity needed.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
