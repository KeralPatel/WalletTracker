"use client";

import { useAccount, useChainId } from "wagmi";
import { AppShell } from "@/components/layout/AppShell";
import { NFTGallery } from "@/components/nft/NFTGallery";
import { ChainSwitcher } from "@/components/wallet/ChainSwitcher";
import { WalletCard } from "@/components/wallet/WalletCard";
import { useNFTs } from "@/hooks/useNFTs";

export default function NFTsPage() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { data: collections = [], isLoading } = useNFTs();

  return (
    <AppShell>
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2">
          <NFTGallery
            collections={collections}
            isLoading={isLoading && isConnected}
            chainId={chainId}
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
