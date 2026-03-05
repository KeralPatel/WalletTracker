"use client";

import { useAccount, useChainId } from "wagmi";
import { AppShell } from "@/components/layout/AppShell";
import { TransactionList } from "@/components/transactions/TransactionList";
import { ChainSwitcher } from "@/components/wallet/ChainSwitcher";
import { WalletCard } from "@/components/wallet/WalletCard";
import { useTransactions } from "@/hooks/useTransactions";

export default function TransactionsPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useTransactions();

  const transactions = data?.pages.flatMap((p) => p.transactions) ?? [];

  return (
    <AppShell>
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                Transaction History
              </h2>
              <p className="text-sm text-text-secondary">
                {transactions.length > 0
                  ? `${transactions.length} transactions`
                  : "All on-chain activity"}
              </p>
            </div>
          </div>
          <TransactionList
            transactions={transactions}
            address={address ?? ""}
            chainId={chainId}
            isLoading={isLoading && isConnected}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={!!hasNextPage}
            onLoadMore={() => fetchNextPage()}
          />
        </div>
        <div className="flex flex-col gap-5">
          <WalletCard />
          {isConnected && <ChainSwitcher />}
        </div>
      </div>
    </AppShell>
  );
}
