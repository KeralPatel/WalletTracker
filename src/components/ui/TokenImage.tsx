"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface TokenImageProps {
  src: string | null;
  symbol: string;
  size?: number;
  className?: string;
}

const SYMBOL_COLORS: Record<string, string> = {
  ETH: "bg-blue-500/20 text-blue-400",
  BTC: "bg-orange-500/20 text-orange-400",
  USDT: "bg-green-500/20 text-green-400",
  USDC: "bg-blue-600/20 text-blue-300",
  DAI: "bg-yellow-500/20 text-yellow-400",
  MATIC: "bg-purple-500/20 text-purple-400",
  POL: "bg-purple-500/20 text-purple-400",
  LINK: "bg-blue-400/20 text-blue-300",
  UNI: "bg-pink-500/20 text-pink-400",
};

export function TokenImage({ src, symbol, size = 40, className }: TokenImageProps) {
  const [error, setError] = useState(false);
  const colorClass =
    SYMBOL_COLORS[symbol?.toUpperCase()] ?? "bg-brand-green/10 text-brand-green";

  if (!src || error) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full text-xs font-bold",
          colorClass,
          className
        )}
        style={{ width: size, height: size }}
      >
        {(symbol ?? "?").slice(0, 3).toUpperCase()}
      </div>
    );
  }

  return (
    <div
      className={cn("relative shrink-0 overflow-hidden rounded-full", className)}
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={symbol}
        fill
        className="object-cover"
        onError={() => setError(true)}
        sizes={`${size}px`}
      />
    </div>
  );
}
