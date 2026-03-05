"use client";

import { useState } from "react";
import { Gem, Grid3X3, List, ChevronDown, ChevronUp } from "lucide-react";
import { NFTCard } from "./NFTCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { NFTCollection } from "@/types";

interface NFTGalleryProps {
  collections: NFTCollection[];
  isLoading: boolean;
  chainId?: number;
}

function CollectionGroup({
  collection,
  chainId,
}: {
  collection: NFTCollection;
  chainId?: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const displayed = showAll
    ? collection.nfts
    : collection.nfts.slice(0, 8);

  return (
    <div className="mb-8">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="mb-3 flex w-full items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-text-primary">
            {collection.name}
          </h3>
          <span className="rounded-full bg-background-tertiary px-2 py-0.5 text-xs text-text-secondary">
            {collection.count}
          </span>
          {collection.floorPrice !== null && (
            <span className="text-xs text-text-muted">
              Floor: {collection.floorPrice} ETH
            </span>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-text-muted" />
        ) : (
          <ChevronDown className="h-4 w-4 text-text-muted" />
        )}
      </button>

      {expanded && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {displayed.map((nft) => (
              <NFTCard
                key={`${nft.contractAddress}-${nft.tokenId}`}
                nft={nft}
                chainId={chainId}
              />
            ))}
          </div>
          {collection.nfts.length > 8 && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="mt-3 w-full rounded-lg border border-border py-2 text-sm text-text-secondary transition-colors hover:border-brand-green/30 hover:text-brand-green"
            >
              {showAll
                ? "Show less"
                : `Show ${collection.nfts.length - 8} more`}
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function NFTGallery({ collections, isLoading, chainId }: NFTGalleryProps) {
  const [view, setView] = useState<"grid" | "list">("grid");

  if (isLoading) {
    return (
      <div>
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-border">
              <Skeleton className="aspect-square w-full" />
              <div className="space-y-2 p-3">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (collections.length === 0) {
    return (
      <EmptyState
        icon={Gem}
        title="No NFTs found"
        description="NFTs you own on this chain will appear here."
      />
    );
  }

  const totalNFTs = collections.reduce((sum, c) => sum + c.count, 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            NFT Collection
          </h2>
          <p className="text-sm text-text-secondary">
            {totalNFTs} NFT{totalNFTs !== 1 ? "s" : ""} across{" "}
            {collections.length} collection
            {collections.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex rounded-lg border border-border overflow-hidden">
          <button
            onClick={() => setView("grid")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm transition-colors",
              view === "grid"
                ? "bg-brand-green/10 text-brand-green"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm transition-colors border-l border-border",
              view === "list"
                ? "bg-brand-green/10 text-brand-green"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Collections */}
      {collections.map((col) => (
        <CollectionGroup
          key={col.contractAddress}
          collection={col}
          chainId={chainId}
        />
      ))}
    </div>
  );
}
