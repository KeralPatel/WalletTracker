"use client";

import { ArrowLeftRight, Loader2 } from "lucide-react";
import { TransactionRow } from "./TransactionRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonRow } from "@/components/ui/Skeleton";
import { getExplorerTxUrl } from "@/lib/chains";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types";

interface TransactionListProps {
  transactions: Transaction[];
  address: string;
  chainId: number;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  onLoadMore: () => void;
}

export function TransactionList({
  transactions,
  address,
  chainId,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  onLoadMore,
}: TransactionListProps) {
  if (isLoading) {
    return (
      <div className="card divide-y divide-border/30">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonRow key={i} />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={ArrowLeftRight}
        title="No transactions"
        description="Your transaction history will appear here once you connect your wallet."
      />
    );
  }

  // Get base explorer URL for this chain
  const sampleTxUrl = getExplorerTxUrl(chainId, "0x");
  const explorerBase = sampleTxUrl.replace(/\/tx\/0x$/, "");

  return (
    <div>
      <div className="card divide-y divide-border/20">
        {transactions.map((tx) => (
          <TransactionRow
            key={tx.hash}
            tx={tx}
            address={address}
            explorerUrl={explorerBase}
          />
        ))}
      </div>

      {/* Load more */}
      {hasNextPage && (
        <button
          onClick={onLoadMore}
          disabled={isFetchingNextPage}
          className={cn(
            "mt-4 w-full rounded-xl border border-border py-3 text-sm font-medium text-text-secondary transition-colors",
            isFetchingNextPage
              ? "cursor-not-allowed opacity-60"
              : "hover:border-brand-green/30 hover:text-brand-green"
          )}
        >
          {isFetchingNextPage ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading…
            </span>
          ) : (
            "Load more transactions"
          )}
        </button>
      )}
    </div>
  );
}
