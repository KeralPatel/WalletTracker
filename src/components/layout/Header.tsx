"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Bell, Search } from "lucide-react";
import { usePathname } from "next/navigation";

const PAGE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/wallet": "Wallet",
  "/nfts": "NFT Gallery",
  "/transactions": "Transactions",
  "/watchlist": "Watchlist",
  "/market": "Market",
  "/analytics": "Analytics",
  "/settings": "Settings",
  "/support": "Support",
};

export function Header() {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "Knightsbridge";

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-background-secondary px-6">
      {/* Left: Page title */}
      <h1 className="text-lg font-semibold text-text-primary">{title}</h1>

      {/* Right: Controls */}
      <div className="flex items-center gap-3">
        {/* Search (decorative — can wire up later) */}
        <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background-tertiary text-text-secondary transition-colors hover:text-text-primary">
          <Search className="h-4 w-4" />
        </button>

        {/* Notifications */}
        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background-tertiary text-text-secondary transition-colors hover:text-text-primary">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-green" />
        </button>

        {/* RainbowKit Connect Button */}
        <ConnectButton
          accountStatus="avatar"
          chainStatus="icon"
          showBalance={false}
        />
      </div>
    </header>
  );
}
