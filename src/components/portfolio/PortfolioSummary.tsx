"use client";

import { TrendingUp, TrendingDown, MoreHorizontal } from "lucide-react";
import { PortfolioChart } from "./PortfolioChart";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatUsd } from "@/lib/chains";
import { formatPercent, cn } from "@/lib/utils";

interface ChartPoint {
  date: string;
  value: number;
}

interface PortfolioSummaryProps {
  totalValueUsd: number;
  change24hUsd: number;
  change24hPct: number;
  chartData: ChartPoint[];
  isLoading: boolean;
}

export function PortfolioSummary({
  totalValueUsd,
  change24hUsd,
  change24hPct,
  chartData,
  isLoading,
}: PortfolioSummaryProps) {
  const positive = change24hPct >= 0;

  if (isLoading) {
    return (
      <div className="card col-span-2">
        <Skeleton className="mb-2 h-3 w-36" />
        <Skeleton className="mb-4 h-10 w-56" />
        <Skeleton className="h-3 w-32" />
        <div className="mt-6 h-[120px] w-full shimmer rounded-lg" />
      </div>
    );
  }

  return (
    <div className="card col-span-2">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-text-secondary">Portfolio Value (USD)</p>
          <h2 className="mt-1 text-4xl font-bold tracking-tight text-text-primary">
            {formatUsd(totalValueUsd)}
          </h2>
          <div
            className={cn(
              "mt-2 flex items-center gap-1.5 text-sm font-medium",
              positive ? "text-brand-green" : "text-accent-red"
            )}
          >
            {positive ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <TrendingDown className="h-4 w-4" />
            )}
            <span>{formatPercent(change24hPct)} (24h)</span>
            <span className="text-text-secondary">
              {positive ? "+" : ""}
              {formatUsd(change24hUsd)}
            </span>
          </div>
        </div>
        <button className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary hover:bg-background-tertiary hover:text-text-primary">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-6">
        <PortfolioChart data={chartData} isPositive={positive} />
      </div>
    </div>
  );
}
