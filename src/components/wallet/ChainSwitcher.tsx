"use client";

import { useSwitchChain, useChainId } from "wagmi";
import { SUPPORTED_CHAINS } from "@/lib/chains";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

export function ChainSwitcher() {
  const chainId = useChainId();
  const { switchChain, isPending } = useSwitchChain();

  return (
    <div className="card">
      <h3 className="mb-4 font-semibold text-text-primary">Network</h3>
      <div className="grid grid-cols-3 gap-2">
        {SUPPORTED_CHAINS.map((chain) => {
          const active = chainId === chain.id;
          return (
            <button
              key={chain.id}
              onClick={() => switchChain({ chainId: chain.id })}
              disabled={isPending}
              className={cn(
                "flex flex-col items-center gap-2 rounded-lg border p-3 text-center transition-all",
                active
                  ? "border-brand-green/50 bg-brand-green/10 text-brand-green"
                  : "border-border bg-background-tertiary text-text-secondary hover:border-border/80 hover:bg-background-card hover:text-text-primary"
              )}
            >
              <span className="text-xl">
                {chain.id === 1 ? "🔷" : chain.id === 137 ? "🟣" : "🔵"}
              </span>
              <span className="text-xs font-medium">{chain.shortName}</span>
              {active && (
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-green" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
