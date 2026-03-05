// ─── Token & Balance Types ────────────────────────────────────────────────────

export interface TokenBalance {
  contractAddress: string;
  symbol: string;
  name: string;
  decimals: number;
  logo: string | null;
  balance: string;         // raw on-chain balance (bigint as string)
  balanceFormatted: number;
  priceUsd: number | null;
  valueUsd: number | null;
  change24h: number | null;
  sparkline?: number[];
}

export interface NativeBalance {
  symbol: string;
  name: string;
  balance: string;
  balanceFormatted: number;
  priceUsd: number | null;
  valueUsd: number | null;
  change24h: number | null;
  sparkline?: number[];
}

export interface PortfolioSummary {
  totalValueUsd: number;
  change24hUsd: number;
  change24hPct: number;
  tokens: TokenBalance[];
  native: NativeBalance;
}

// ─── NFT Types ────────────────────────────────────────────────────────────────

export interface NFTAttribute {
  trait_type: string;
  value: string | number;
}

export interface NFT {
  tokenId: string;
  contractAddress: string;
  collectionName: string;
  name: string;
  description: string | null;
  image: string | null;
  animationUrl: string | null;
  attributes: NFTAttribute[];
  floorPrice: number | null;
  floorPriceCurrency: string | null;
  tokenType: "ERC721" | "ERC1155";
}

export interface NFTCollection {
  contractAddress: string;
  name: string;
  image: string | null;
  count: number;
  floorPrice: number | null;
  nfts: NFT[];
}

// ─── Transaction Types ────────────────────────────────────────────────────────

export type TransactionType =
  | "send"
  | "receive"
  | "swap"
  | "approve"
  | "contract_interaction"
  | "mint"
  | "unknown";

export interface Transaction {
  hash: string;
  blockNumber: number;
  timestamp: number;
  from: string;
  to: string | null;
  value: string;           // ETH value in wei as string
  valueFormatted: number;
  gasUsed: string;
  gasPrice: string;
  gasCostEth: number;
  status: "success" | "failed";
  type: TransactionType;
  tokenTransfers: TokenTransfer[];
  methodName: string | null;
}

export interface TokenTransfer {
  from: string;
  to: string;
  contractAddress: string;
  symbol: string;
  name: string;
  decimals: number;
  amount: string;
  amountFormatted: number;
  logo: string | null;
}

// ─── Chain Types ──────────────────────────────────────────────────────────────

export interface SupportedChain {
  id: number;
  name: string;
  shortName: string;
  nativeCurrency: { name: string; symbol: string; decimals: number };
  rpcUrl: string;
  blockExplorerUrl: string;
  iconUrl: string;
  alchemyNetworkName: string;
  coingeckoNativeId: string;
}

// ─── CoinGecko Types ──────────────────────────────────────────────────────────

export interface CoinGeckoPrice {
  usd: number;
  usd_24h_change: number;
  usd_24h_vol: number;
  usd_market_cap: number;
}

export interface CoinGeckoMarketChart {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

// ─── Swap Types ───────────────────────────────────────────────────────────────

export interface SwapToken {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logo: string | null;
  priceUsd: number | null;
}

export interface SwapQuote {
  fromToken: SwapToken;
  toToken: SwapToken;
  fromAmount: string;
  toAmount: string;
  estimatedGas: string;
  protocols: string[][];
  priceImpact: number;
  tx?: {
    from: string;
    to: string;
    data: string;
    value: string;
    gasPrice: string;
    gas: string;
  };
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}
