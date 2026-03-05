"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useAccount, useChainId } from "wagmi";
import type { Transaction } from "@/types";

interface TransactionsPage {
  transactions: Transaction[];
  nextPageKey: string | null;
}

export function useTransactions() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  return useInfiniteQuery<TransactionsPage>({
    queryKey: ["transactions", address, chainId],
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({
        address: address!,
        chainId: String(chainId),
      });
      if (pageParam) params.set("pageKey", pageParam as string);

      const res = await fetch(`/api/transactions?${params}`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return res.json();
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextPageKey ?? undefined,
    enabled: isConnected && !!address,
    staleTime: 30_000,
  });
}
