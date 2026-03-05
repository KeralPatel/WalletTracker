"use client";

import { useQuery } from "@tanstack/react-query";
import { useAccount, useChainId } from "wagmi";
import type { NFTCollection } from "@/types";

export function useNFTs() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  return useQuery<NFTCollection[]>({
    queryKey: ["nfts", address, chainId],
    queryFn: async () => {
      const res = await fetch(
        `/api/nfts?address=${address}&chainId=${chainId}`
      );
      if (!res.ok) throw new Error("Failed to fetch NFTs");
      return res.json();
    },
    enabled: isConnected && !!address,
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  });
}
