"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-pink-900/30 bg-[#050209]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Logo + Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0">
            {/* Logo: Pink gradient rounded square with rising curve icon */}
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="BondX logo"
            >
              <defs>
                <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#db2777" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
              {/* Rounded square background */}
              <rect width="40" height="40" rx="8" fill="url(#logoGrad)" />
              {/* Exponential/bonding curve arrow going up-right */}
              <path
                d="M7 30 Q10 28 14 24 Q18 18 22 14 Q26 10 32 8"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
              {/* Arrow head at the top right */}
              <path
                d="M27 7 L33 8 L32 14"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>

          <div>
            <div className="flex items-baseline gap-0.5">
              <span className="text-xl font-bold text-white tracking-tight">Bond</span>
              <span className="text-xl font-black bg-gradient-to-r from-pink-500 to-fuchsia-400 bg-clip-text text-transparent tracking-tight">
                X
              </span>
            </div>
            <div className="text-[10px] text-pink-400/70 font-medium tracking-widest uppercase -mt-0.5">
              Continuous Bonding Curve
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          <a
            href="#"
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-pink-500/20 border border-pink-500/40 hover:bg-pink-500/30 transition-all"
          >
            Trade
          </a>
          <a
            href="#curve"
            className="px-4 py-2 rounded-lg text-sm font-medium text-pink-200/60 hover:text-white hover:bg-white/5 transition-all"
          >
            Curve
          </a>
          <a
            href="#how-it-works"
            className="px-4 py-2 rounded-lg text-sm font-medium text-pink-200/60 hover:text-white hover:bg-white/5 transition-all"
          >
            Docs
          </a>
        </div>

        {/* Connect Button */}
        <ConnectButton
          accountStatus="avatar"
          chainStatus="icon"
          showBalance={false}
        />
      </div>
    </nav>
  );
}
