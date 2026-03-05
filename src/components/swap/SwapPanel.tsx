"use client";

import { useState, useCallback, useEffect } from "react";
import {
  ArrowDownUp,
  ChevronDown,
  Loader2,
  X,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { useAccount, useChainId, useSendTransaction, useWaitForTransactionReceipt } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { useQuery } from "@tanstack/react-query";
import { TokenImage } from "@/components/ui/TokenImage";
import { formatUsd, formatBalance } from "@/lib/chains";
import { debounce, cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface OneInchToken {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoURI: string | null;
}

interface SwapQuoteResult {
  dstAmount: string;
  gas: number;
  protocols: string[][][];
  tx?: {
    from: string;
    to: string;
    data: string;
    value: string;
    gasPrice: string;
    gas: number;
  };
}

// ─── Token Selector Modal ─────────────────────────────────────────────────────

function TokenSelectorModal({
  tokens,
  onSelect,
  onClose,
}: {
  tokens: OneInchToken[];
  onSelect: (t: OneInchToken) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = tokens.filter(
    (t) =>
      t.symbol.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-background-secondary p-5 shadow-card-hover">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-text-primary">Select Token</h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <input
          autoFocus
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or symbol…"
          className="mb-3 w-full rounded-lg border border-border bg-background-tertiary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-brand-green/50"
        />
        <div className="max-h-72 overflow-y-auto space-y-0.5">
          {filtered.slice(0, 50).map((t) => (
            <button
              key={t.address}
              onClick={() => { onSelect(t); onClose(); }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-background-tertiary"
            >
              <TokenImage src={t.logoURI} symbol={t.symbol} size={32} />
              <div>
                <p className="text-sm font-medium text-text-primary">
                  {t.symbol}
                </p>
                <p className="text-xs text-text-secondary truncate max-w-[200px]">
                  {t.name}
                </p>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="py-6 text-center text-sm text-text-muted">
              No tokens found
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Token Input ──────────────────────────────────────────────────────────────

function TokenInput({
  label,
  token,
  amount,
  onAmountChange,
  onTokenClick,
  disabled,
}: {
  label: string;
  token: OneInchToken | null;
  amount: string;
  onAmountChange?: (v: string) => void;
  onTokenClick: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-background-tertiary p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-medium text-text-secondary">{label}</p>
      </div>
      <div className="flex items-center gap-3">
        <input
          type="number"
          value={amount}
          onChange={(e) => onAmountChange?.(e.target.value)}
          disabled={disabled}
          placeholder="0.00"
          className="flex-1 bg-transparent text-2xl font-semibold text-text-primary outline-none placeholder:text-text-muted disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          onClick={onTokenClick}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-border bg-background-secondary px-3 py-2 transition-colors hover:border-brand-green/30"
        >
          {token ? (
            <>
              <TokenImage src={token.logoURI} symbol={token.symbol} size={24} />
              <span className="text-sm font-semibold text-text-primary">
                {token.symbol}
              </span>
            </>
          ) : (
            <span className="text-sm text-text-muted">Select</span>
          )}
          <ChevronDown className="h-3.5 w-3.5 text-text-muted" />
        </button>
      </div>
    </div>
  );
}

// ─── Main Swap Panel ──────────────────────────────────────────────────────────

// Native ETH address used by 1inch
const ETH_ADDRESS = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";

export function SwapPanel({ onClose }: { onClose?: () => void }) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [fromToken, setFromToken] = useState<OneInchToken | null>(null);
  const [toToken, setToToken] = useState<OneInchToken | null>(null);
  const [selectingFor, setSelectingFor] = useState<"from" | "to" | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { sendTransactionAsync, isPending: isSending } = useSendTransaction();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  // Fetch token list
  const { data: tokenList = [] } = useQuery<OneInchToken[]>({
    queryKey: ["swap-tokens", chainId],
    queryFn: async () => {
      const res = await fetch(`/api/swap/tokens?chainId=${chainId}`);
      if (!res.ok) throw new Error("Failed to fetch tokens");
      return res.json();
    },
    staleTime: 60 * 60_000,
  });

  // Set defaults when token list loads
  useEffect(() => {
    if (tokenList.length && !fromToken) {
      const eth = tokenList.find(
        (t) => t.address.toLowerCase() === ETH_ADDRESS
      );
      const usdc = tokenList.find(
        (t) => t.symbol === "USDC" || t.symbol === "USDT"
      );
      if (eth) setFromToken(eth);
      if (usdc) setToToken(usdc);
    }
  }, [tokenList, fromToken]);

  // Debounced quote fetch
  const fetchQuote = useCallback(
    debounce(async (amt: string) => {
      if (!fromToken || !toToken || !amt || parseFloat(amt) <= 0) {
        setToAmount("");
        return;
      }
      setQuoteError(null);
      try {
        const amountWei = parseUnits(amt, fromToken.decimals).toString();
        const res = await fetch(
          `/api/swap/quote?chainId=${chainId}&fromToken=${fromToken.address}&toToken=${toToken.address}&amount=${amountWei}`
        );
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        const quote = data as SwapQuoteResult;
        const out = formatUnits(BigInt(quote.dstAmount), toToken.decimals);
        setToAmount(parseFloat(out).toFixed(6));
      } catch (err: unknown) {
        setQuoteError(err instanceof Error ? err.message : "Quote failed");
        setToAmount("");
      }
    }, 600),
    [fromToken, toToken, chainId]
  );

  useEffect(() => {
    if (fromAmount) fetchQuote(fromAmount);
  }, [fromAmount, fetchQuote]);

  const handleSwapTokens = () => {
    const tmp = fromToken;
    setFromToken(toToken);
    setToToken(tmp);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  const handleSwap = async () => {
    if (!fromToken || !toToken || !fromAmount || !address) return;
    setQuoteError(null);

    try {
      const amountWei = parseUnits(fromAmount, fromToken.decimals).toString();
      const res = await fetch(
        `/api/swap/quote?chainId=${chainId}&fromToken=${fromToken.address}&toToken=${toToken.address}&amount=${amountWei}`
      );
      const quote: SwapQuoteResult = await res.json();

      if (!quote.tx) throw new Error("No swap tx data");

      const hash = await sendTransactionAsync({
        to: quote.tx.to as `0x${string}`,
        data: quote.tx.data as `0x${string}`,
        value: BigInt(quote.tx.value ?? "0"),
        gas: BigInt(quote.tx.gas),
        gasPrice: BigInt(quote.tx.gasPrice),
      });

      setTxHash(hash);
    } catch (err: unknown) {
      setQuoteError(err instanceof Error ? err.message : "Swap failed");
    }
  };

  const canSwap =
    isConnected &&
    fromToken &&
    toToken &&
    parseFloat(fromAmount) > 0 &&
    toAmount;

  return (
    <>
      {/* Token selector modal */}
      {selectingFor && (
        <TokenSelectorModal
          tokens={tokenList}
          onSelect={(t) => {
            if (selectingFor === "from") setFromToken(t);
            else setToToken(t);
          }}
          onClose={() => setSelectingFor(null)}
        />
      )}

      <div className="card relative flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-text-primary">Swap</h3>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-green" />
              Powered by 1inch
            </span>
            {onClose && (
              <button
                onClick={onClose}
                className="text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* FROM */}
        <TokenInput
          label="FROM"
          token={fromToken}
          amount={fromAmount}
          onAmountChange={setFromAmount}
          onTokenClick={() => setSelectingFor("from")}
        />

        {/* Swap direction button */}
        <div className="flex justify-center">
          <button
            onClick={handleSwapTokens}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background-secondary text-text-secondary transition-colors hover:border-brand-green/30 hover:text-brand-green"
          >
            <ArrowDownUp className="h-4 w-4" />
          </button>
        </div>

        {/* TO */}
        <TokenInput
          label="TO (estimated)"
          token={toToken}
          amount={toAmount}
          onTokenClick={() => setSelectingFor("to")}
          disabled
        />

        {/* Error */}
        {quoteError && (
          <div className="flex items-center gap-2 rounded-lg border border-accent-red/20 bg-accent-red/10 px-3 py-2 text-xs text-accent-red">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {quoteError}
          </div>
        )}

        {/* Success */}
        {isSuccess && txHash && (
          <div className="flex items-center gap-2 rounded-lg border border-brand-green/20 bg-brand-green/10 px-3 py-2 text-xs text-brand-green">
            Swap confirmed!{" "}
            <a
              href={`https://etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 underline"
            >
              View <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}

        {/* Rate info */}
        {fromToken && toToken && fromAmount && toAmount && (
          <p className="text-center text-xs text-text-muted">
            1 {fromToken.symbol} ≈{" "}
            {(parseFloat(toAmount) / parseFloat(fromAmount)).toFixed(4)}{" "}
            {toToken.symbol}
          </p>
        )}

        {/* Confirm button */}
        <button
          onClick={handleSwap}
          disabled={!canSwap || isSending || isConfirming}
          className={cn(
            "mt-1 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition-all",
            canSwap && !isSending && !isConfirming
              ? "bg-brand-green text-background hover:shadow-green"
              : "cursor-not-allowed bg-background-tertiary text-text-muted"
          )}
        >
          {isSending || isConfirming ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {isConfirming ? "Confirming…" : "Confirm in wallet…"}
            </>
          ) : !isConnected ? (
            "Connect Wallet"
          ) : (
            <>
              Confirm Swap
              <span className="ml-1 text-xs">→</span>
            </>
          )}
        </button>

        <p className="text-center text-[10px] text-text-muted">
          Fee: included in gas · Slippage: 1%
        </p>
      </div>
    </>
  );
}
