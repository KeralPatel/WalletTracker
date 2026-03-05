import { mainnet, polygon, base } from "wagmi/chains";
import type { SupportedChain } from "@/types";

export const SUPPORTED_CHAINS: SupportedChain[] = [
  {
    id: 1,
    name: "Ethereum",
    shortName: "ETH",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrl: `https://eth-mainnet.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_API_KEY}`,
    blockExplorerUrl: "https://etherscan.io",
    iconUrl: "/icons/eth.svg",
    alchemyNetworkName: "eth-mainnet",
    coingeckoNativeId: "ethereum",
  },
  {
    id: 137,
    name: "Polygon",
    shortName: "POL",
    nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
    rpcUrl: `https://polygon-mainnet.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_API_KEY}`,
    blockExplorerUrl: "https://polygonscan.com",
    iconUrl: "/icons/polygon.svg",
    alchemyNetworkName: "polygon-mainnet",
    coingeckoNativeId: "matic-network",
  },
  {
    id: 8453,
    name: "Base",
    shortName: "BASE",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrl: `https://base-mainnet.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_API_KEY}`,
    blockExplorerUrl: "https://basescan.org",
    iconUrl: "/icons/base.svg",
    alchemyNetworkName: "base-mainnet",
    coingeckoNativeId: "ethereum",
  },
];

export const CHAIN_MAP: Record<number, SupportedChain> = Object.fromEntries(
  SUPPORTED_CHAINS.map((c) => [c.id, c])
);

export const WAGMI_CHAINS = [mainnet, polygon, base] as const;

export function getChainById(chainId: number): SupportedChain | undefined {
  return CHAIN_MAP[chainId];
}

export function getExplorerTxUrl(chainId: number, txHash: string): string {
  const chain = CHAIN_MAP[chainId];
  if (!chain) return `https://etherscan.io/tx/${txHash}`;
  return `${chain.blockExplorerUrl}/tx/${txHash}`;
}

export function getExplorerAddressUrl(chainId: number, address: string): string {
  const chain = CHAIN_MAP[chainId];
  if (!chain) return `https://etherscan.io/address/${address}`;
  return `${chain.blockExplorerUrl}/address/${address}`;
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatBalance(value: number, maxDecimals = 6): string {
  if (value === 0) return "0";
  if (value < 0.000001) return "< 0.000001";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function formatUsd(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 1_000) {
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: value < 1 ? 6 : 2,
  });
}

export { mainnet, polygon, base };
