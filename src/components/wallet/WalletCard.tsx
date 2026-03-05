"use client";

import { useAccount, useEnsName } from "wagmi";
import { mainnet } from "wagmi/chains";
import { Copy, ExternalLink, CheckCheck } from "lucide-react";
import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { getExplorerAddressUrl, shortenAddress } from "@/lib/chains";
import { cn } from "@/lib/utils";

export function WalletCard() {
  const { address, isConnected, chainId } = useAccount();
  const { data: ensName } = useEnsName({ address, chainId: mainnet.id });
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isConnected || !address) {
    return (
      <div className="card flex flex-col items-center gap-4 py-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-green/10">
          <span className="text-3xl">🔗</span>
        </div>
        <div>
          <p className="font-semibold text-text-primary">Connect Your Wallet</p>
          <p className="mt-1 text-sm text-text-secondary">
            Connect MetaMask or WalletConnect to get started.
          </p>
        </div>
        <ConnectButton />
      </div>
    );
  }

  const explorerUrl = chainId
    ? getExplorerAddressUrl(chainId, address)
    : `https://etherscan.io/address/${address}`;

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-text-primary">Connected Wallet</h3>
        <span className="flex items-center gap-1.5 text-xs text-brand-green">
          <span className="h-2 w-2 rounded-full bg-brand-green animate-pulse-slow" />
          Connected
        </span>
      </div>

      <div className="mt-4 rounded-lg bg-background-tertiary p-4">
        <p className="text-xs text-text-secondary">Address</p>
        <div className="mt-1 flex items-center gap-2">
          <p className="font-mono text-sm font-medium text-text-primary">
            {ensName ?? shortenAddress(address, 6)}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={copyAddress}
              className={cn(
                "rounded p-1 transition-colors",
                copied
                  ? "text-brand-green"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              {copied ? (
                <CheckCheck className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded p-1 text-text-muted transition-colors hover:text-text-primary"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        {ensName && (
          <p className="mt-1 font-mono text-xs text-text-muted">
            {shortenAddress(address)}
          </p>
        )}
      </div>
    </div>
  );
}
