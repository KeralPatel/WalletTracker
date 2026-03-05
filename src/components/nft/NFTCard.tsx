"use client";

import Image from "next/image";
import { useState } from "react";
import { ExternalLink, ImageOff } from "lucide-react";
import { formatUsd } from "@/lib/chains";
import { cn } from "@/lib/utils";
import type { NFT } from "@/types";

interface NFTCardProps {
  nft: NFT;
  chainId?: number;
}

export function NFTCard({ nft }: NFTCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-background-card transition-all hover:border-brand-green/40 hover:shadow-green">
      {/* Image */}
      <div className="relative aspect-square bg-background-tertiary">
        {nft.image && !imgError ? (
          <Image
            src={nft.image}
            alt={nft.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageOff className="h-10 w-10 text-text-muted" />
          </div>
        )}

        {/* Overlay on hover */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
          <a
            href={`https://opensea.io/assets/ethereum/${nft.contractAddress}/${nft.tokenId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg bg-white/20 px-3 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/30"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View on OpenSea
          </a>
        </div>

        {/* Token type badge */}
        <div className="absolute left-2 top-2">
          <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            {nft.tokenType}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-[11px] text-text-secondary truncate">
          {nft.collectionName}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-text-primary">
          {nft.name || `#${nft.tokenId}`}
        </p>
        {nft.floorPrice !== null && (
          <p className="mt-1.5 text-xs text-text-secondary">
            Floor:{" "}
            <span className="font-medium text-text-primary">
              {nft.floorPrice} ETH
            </span>
            {nft.floorPrice && (
              <span className="ml-1 text-text-muted">
                ≈ {formatUsd(nft.floorPrice * 3500)}
              </span>
            )}
          </p>
        )}
      </div>

      {/* Attributes strip (on hover) */}
      {nft.attributes.length > 0 && (
        <div
          className={cn(
            "border-t border-border px-3 py-2",
            "overflow-hidden transition-all duration-300",
            "max-h-0 opacity-0 group-hover:max-h-24 group-hover:opacity-100"
          )}
        >
          <div className="flex flex-wrap gap-1">
            {nft.attributes.slice(0, 4).map((attr, i) => (
              <span
                key={i}
                className="rounded-md bg-background-tertiary px-2 py-0.5 text-[10px] text-text-secondary"
              >
                {attr.trait_type}: {attr.value}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
