"use client";

import { useAccount, useChainId } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { WalletCard } from "@/components/wallet/WalletCard";
import { ChainSwitcher } from "@/components/wallet/ChainSwitcher";
import { AssetRow } from "@/components/portfolio/AssetRow";
import { SkeletonRow } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Coins } from "lucide-react";
import { formatUsd } from "@/lib/chains";
import type { PortfolioSummary } from "@/types";

interface PortfolioResponse extends PortfolioSummary {
  chartData: { date: string; value: number }[];
}

export default function WalletPage() {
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

  const allAssets = [
    ...(data?.native ? [{ ...data.native, id: "native" }] : []),
    ...(data?.tokens ?? []).map((t) => ({ ...t, id: t.contractAddress })),
  ].sort((a, b) => (b.valueUsd ?? 0) - (a.valueUsd ?? 0));

  return (
    <AppShell>
      <div className="grid grid-cols-3 gap-5">
        {/* Left: full asset list */}
        <div className="col-span-2">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-text-primary">
                  All Assets
                </h2>
                {data && (
                  <p className="text-sm text-text-secondary">
                    Total value:{" "}
                    <span className="font-semibold text-text-primary">
                      {formatUsd(data.totalValueUsd)}
                    </span>
                  </p>
                )}
              </div>
              <span className="rounded-full bg-background-tertiary px-3 py-1 text-xs text-text-secondary">
                {allAssets.length} tokens
              </span>
            </div>

            {isLoading && isConnected ? (
              <div className="divide-y divide-border/30">
                {Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))}
              </div>
            ) : allAssets.length > 0 ? (
              <div className="divide-y divide-border/20">
                {allAssets.map((asset) => (
                  <AssetRow key={asset.id} asset={asset} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Coins}
                title="No assets found"
                description={
                  isConnected
                    ? "No tokens found for this wallet on this chain."
                    : "Connect your wallet to see your balances."
                }
              />
            )}
          </div>
        </div>

        {/* Right: wallet info + chain switcher */}
        <div className="flex flex-col gap-5">
          <WalletCard />
          {isConnected && <ChainSwitcher />}
        </div>
      </div>
    </AppShell>
  );
}
