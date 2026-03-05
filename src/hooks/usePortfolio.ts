"use client";

import { useQuery } from "@tanstack/react-query";
import { useAccount, useChainId } from "wagmi";
import type { PortfolioSummary } from "@/types";

export function usePortfolio() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  return useQuery<PortfolioSummary>({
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
    staleTime: 30_000,
  });
}
