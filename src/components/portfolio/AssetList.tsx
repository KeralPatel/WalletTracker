"use client";

import Link from "next/link";
import { Coins } from "lucide-react";
import { AssetRow } from "./AssetRow";
import { SkeletonRow } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import type { TokenBalance, NativeBalance } from "@/types";

interface AssetListProps {
  tokens: TokenBalance[];
  native: NativeBalance | null;
  isLoading: boolean;
  limit?: number;
}

export function AssetList({
  tokens,
  native,
  isLoading,
  limit = 8,
}: AssetListProps) {
  if (isLoading) {
    return (
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-text-primary">Top Assets</h3>
        </div>
        <div className="divide-y divide-border/50">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Combine native + tokens, sort by USD value desc
  const allAssets = [
    ...(native
      ? [{ ...native, id: `native-${native.symbol}` }]
      : []),
    ...tokens.map((t, i) => ({ ...t, id: t.contractAddress || `token-${i}` })),
  ]
    .sort((a, b) => (b.valueUsd ?? 0) - (a.valueUsd ?? 0))
    .slice(0, limit);

  if (allAssets.length === 0) {
    return (
      <div className="card">
        <h3 className="mb-4 font-semibold text-text-primary">Top Assets</h3>
        <EmptyState
          icon={Coins}
          title="No assets found"
          description="Connect your wallet to see your token balances."
        />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-text-primary">Top Assets</h3>
        <Link
          href="/wallet"
          className="text-xs font-medium text-brand-green hover:underline"
        >
          See all
        </Link>
      </div>
      <div className="divide-y divide-border/30">
        {allAssets.map((asset) => (
          <AssetRow key={asset.id} asset={asset} />
        ))}
      </div>
    </div>
  );
}
