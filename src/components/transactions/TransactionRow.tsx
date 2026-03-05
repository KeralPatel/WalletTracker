"use client";

import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  FileCode2,
  Sparkles,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { formatTimestamp, truncateMiddle, cn } from "@/lib/utils";
import { formatBalance } from "@/lib/chains";
import type { Transaction, TransactionType } from "@/types";

const TYPE_CONFIG: Record<
  TransactionType,
  { label: string; icon: React.ElementType; color: string }
> = {
  send: { label: "Send", icon: ArrowUpRight, color: "text-accent-red" },
  receive: { label: "Receive", icon: ArrowDownLeft, color: "text-brand-green" },
  swap: { label: "Swap", icon: ArrowLeftRight, color: "text-accent-blue" },
  approve: { label: "Approve", icon: CheckCircle2, color: "text-accent-yellow" },
  contract_interaction: {
    label: "Contract",
    icon: FileCode2,
    color: "text-accent-purple",
  },
  mint: { label: "Mint", icon: Sparkles, color: "text-accent-yellow" },
  unknown: { label: "Unknown", icon: FileCode2, color: "text-text-muted" },
};

interface TransactionRowProps {
  tx: Transaction;
  address: string;
  explorerUrl: string;
}

export function TransactionRow({
  tx,
  address,
  explorerUrl,
}: TransactionRowProps) {
  const config = TYPE_CONFIG[tx.type];
  const Icon = config.icon;
  const isSend = tx.from.toLowerCase() === address.toLowerCase();
  const counterparty = isSend ? tx.to : tx.from;

  return (
    <div className="group flex items-center gap-4 rounded-lg px-4 py-3 transition-colors hover:bg-background-tertiary">
      {/* Icon */}
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
          tx.status === "failed"
            ? "border-accent-red/20 bg-accent-red/10"
            : "border-border bg-background-tertiary"
        )}
      >
        <Icon
          className={cn(
            "h-4 w-4",
            tx.status === "failed" ? "text-accent-red" : config.color
          )}
        />
      </div>

      {/* Type + hash */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-text-primary">{config.label}</p>
          {tx.status === "failed" && (
            <span className="flex items-center gap-0.5 text-xs text-accent-red">
              <XCircle className="h-3 w-3" /> Failed
            </span>
          )}
          {tx.status === "success" && (
            <span className="flex items-center gap-0.5 text-xs text-brand-green">
              <CheckCircle2 className="h-3 w-3" /> Success
            </span>
          )}
        </div>
        <p className="text-xs text-text-secondary">
          {counterparty ? truncateMiddle(counterparty) : "—"}
          <span className="ml-2 text-text-muted">
            {formatTimestamp(tx.timestamp)}
          </span>
        </p>
      </div>

      {/* Token transfers or ETH value */}
      <div className="shrink-0 text-right">
        {tx.tokenTransfers.length > 0 ? (
          tx.tokenTransfers.slice(0, 2).map((tt, i) => (
            <p key={i} className="text-sm font-medium text-text-primary">
              {formatBalance(tt.amountFormatted, 4)} {tt.symbol}
            </p>
          ))
        ) : tx.valueFormatted > 0 ? (
          <p className="text-sm font-medium text-text-primary">
            {isSend ? "-" : "+"}
            {formatBalance(tx.valueFormatted, 6)} ETH
          </p>
        ) : (
          <p className="text-sm text-text-muted">—</p>
        )}
        <p className="text-xs text-text-secondary">
          Gas: {formatBalance(tx.gasCostEth, 6)} ETH
        </p>
      </div>

      {/* Explorer link */}
      <a
        href={`${explorerUrl}/tx/${tx.hash}`}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 text-text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-text-primary"
      >
        <ExternalLink className="h-4 w-4" />
      </a>
    </div>
  );
}
