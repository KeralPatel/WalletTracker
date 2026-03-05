"use client";

import { useAccount, useChainId } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { PortfolioSummary } from "@/components/portfolio/PortfolioSummary";
import { AssetList } from "@/components/portfolio/AssetList";
import { WalletCard } from "@/components/wallet/WalletCard";
import { ChainSwitcher } from "@/components/wallet/ChainSwitcher";
import { SwapPanel } from "@/components/swap/SwapPanel";
import type { PortfolioSummary as PS } from "@/types";

interface PortfolioResponse extends PS {
  chartData: { date: string; value: number }[];
}

export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const { data, isLoading } = useQuery<PortfolioResponse>({
    queryKey: ["portfolio", address, chainId],
    queryFn: async () => {
      const res = await fetch(
        `/api/portfolio?address=${address}&chainId=${chainId}`
      );
      if (!res.ok) throw new Error("Failed to fetch portfolio");
      return res.json();
    },
    enabled: isConnected && !!address,
    refetchInterval: 60_000,
  });

  return (
    <AppShell>
      <div className="grid grid-cols-3 gap-5">
        {/* Left column: Portfolio Summary + Assets */}
        <div className="col-span-2 flex flex-col gap-5">
          <PortfolioSummary
            totalValueUsd={data?.totalValueUsd ?? 0}
            change24hUsd={data?.change24hUsd ?? 0}
            change24hPct={data?.change24hPct ?? 0}
            chartData={data?.chartData ?? []}
            isLoading={isLoading && isConnected}
          />
          <AssetList
            tokens={data?.tokens ?? []}
            native={data?.native ?? null}
            isLoading={isLoading && isConnected}
            limit={8}
          />
        </div>

        {/* Right column: Wallet + Chain + Swap */}
        <div className="flex flex-col gap-5">
          <WalletCard />
          {isConnected && <ChainSwitcher />}
          {isConnected && <SwapPanel />}
        </div>
      </div>
    </AppShell>
  );
}
