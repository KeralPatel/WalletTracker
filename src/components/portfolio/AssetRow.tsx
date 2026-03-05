"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import { TokenImage } from "@/components/ui/TokenImage";
import { formatUsd, formatBalance } from "@/lib/chains";
import { formatPercent, cn } from "@/lib/utils";
import type { TokenBalance, NativeBalance } from "@/types";

type Asset = (TokenBalance | NativeBalance) & { id: string };

interface MiniSparklineProps {
  values: number[];
  isPositive: boolean;
}

function MiniSparkline({ values, isPositive }: MiniSparklineProps) {
  if (!values || values.length < 2) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 64;
  const h = 28;

  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");

  const color = isPositive ? "#4ade80" : "#f87171";

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <polyline points={points} stroke={color} strokeWidth="1.5" fill="none" />
    </svg>
  );
}

interface AssetRowProps {
  asset: Asset;
  rank?: number;
}

export function AssetRow({ asset }: AssetRowProps) {
  const positive = (asset.change24h ?? 0) >= 0;

  return (
    <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-background-tertiary">
      <TokenImage
        src={"logo" in asset ? asset.logo : null}
        symbol={asset.symbol}
        size={40}
      />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">
          {asset.name}
        </p>
        <p className="text-xs text-text-secondary">
          {asset.symbol}
          {asset.priceUsd && (
            <span className="ml-1.5 text-text-muted">
              · {formatUsd(asset.priceUsd)}
            </span>
          )}
        </p>
      </div>

      <div className="shrink-0">
        <MiniSparkline
          values={asset.sparkline ?? []}
          isPositive={positive}
        />
      </div>

      <div className="text-right shrink-0">
        <p className="text-sm font-medium text-text-primary">
          {formatBalance(asset.balanceFormatted, 4)} {asset.symbol}
        </p>
        <p
          className={cn(
            "text-xs font-medium",
            positive ? "text-brand-green" : "text-accent-red"
          )}
        >
          {asset.change24h !== null ? (
            <span className="flex items-center justify-end gap-0.5">
              {positive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {formatPercent(asset.change24h)}
            </span>
          ) : (
            <span className="text-text-muted">—</span>
          )}
        </p>
      </div>

      <div className="w-20 text-right shrink-0">
        <p className="text-sm font-semibold text-text-primary">
          {asset.valueUsd !== null ? formatUsd(asset.valueUsd) : "—"}
        </p>
      </div>
    </div>
  );
}
