import axios from "axios";
import type { TokenBalance, NativeBalance, CoinGeckoPrice } from "@/types";

const BASE_URL = "https://api.coingecko.com/api/v3";
const API_KEY = process.env.COINGECKO_API_KEY;

const headers: Record<string, string> = {};
if (API_KEY) {
  headers["x-cg-pro-api-key"] = API_KEY;
}

const cgClient = axios.create({ baseURL: BASE_URL, headers, timeout: 10_000 });

// Chain ID → CoinGecko platform ID
const PLATFORM_IDS: Record<number, string> = {
  1: "ethereum",
  137: "polygon-pos",
  8453: "base",
};

// Chain native token → CoinGecko coin ID
const NATIVE_COIN_IDS: Record<number, string> = {
  1: "ethereum",
  137: "matic-network",
  8453: "ethereum",
};

// ─── Enrich token balances with prices ───────────────────────────────────────

export async function enrichWithPrices(
  tokens: TokenBalance[],
  native: NativeBalance,
  chainId: number
): Promise<{ tokens: TokenBalance[]; native: NativeBalance }> {
  const platform = PLATFORM_IDS[chainId];
  const nativeCoinId = NATIVE_COIN_IDS[chainId];

  if (!platform) {
    return { tokens, native };
  }

  try {
    // Fetch native price
    const nativePriceRes = await cgClient.get<Record<string, CoinGeckoPrice>>(
      "/simple/price",
      {
        params: {
          ids: nativeCoinId,
          vs_currencies: "usd",
          include_24hr_change: true,
        },
      }
    );
    const nativeData = nativePriceRes.data[nativeCoinId];
    const enrichedNative: NativeBalance = {
      ...native,
      priceUsd: nativeData?.usd ?? null,
      valueUsd: nativeData?.usd
        ? native.balanceFormatted * nativeData.usd
        : null,
      change24h: nativeData?.usd_24h_change ?? null,
    };

    // Batch token addresses (CoinGecko accepts up to ~150 at once)
    const addresses = tokens.map((t) => t.contractAddress.toLowerCase());
    if (addresses.length === 0) {
      return { tokens, native: enrichedNative };
    }

    const priceRes = await cgClient.get<Record<string, CoinGeckoPrice>>(
      `/simple/token_price/${platform}`,
      {
        params: {
          contract_addresses: addresses.join(","),
          vs_currencies: "usd",
          include_24hr_change: true,
        },
      }
    );

    const enrichedTokens: TokenBalance[] = tokens.map((t) => {
      const priceData = priceRes.data[t.contractAddress.toLowerCase()];
      if (!priceData) return t;
      return {
        ...t,
        priceUsd: priceData.usd ?? null,
        valueUsd: priceData.usd ? t.balanceFormatted * priceData.usd : null,
        change24h: priceData.usd_24h_change ?? null,
      };
    });

    return { tokens: enrichedTokens, native: enrichedNative };
  } catch (err) {
    console.error("[CoinGecko] Failed to fetch prices:", err);
    return { tokens, native };
  }
}

// ─── Sparkline data for a single coin ────────────────────────────────────────

export async function getSparkline(
  coinId: string,
  days = 7
): Promise<number[]> {
  try {
    const res = await cgClient.get(`/coins/${coinId}/market_chart`, {
      params: { vs_currency: "usd", days, interval: "daily" },
    });
    return (res.data.prices as [number, number][]).map(([, price]) => price);
  } catch {
    return [];
  }
}

// ─── Top tokens search ────────────────────────────────────────────────────────

export interface CoinSearchResult {
  id: string;
  symbol: string;
  name: string;
  thumb: string;
  platforms: Record<string, string>;
}

export async function searchCoin(query: string): Promise<CoinSearchResult[]> {
  const res = await cgClient.get("/search", { params: { query } });
  return (res.data.coins ?? []).slice(0, 20);
}

// ─── Portfolio history (7-day) ─────────────────────────────────────────────

export async function getPortfolioHistory(
  chainId: number
): Promise<{ date: string; value: number }[]> {
  const coinId = NATIVE_COIN_IDS[chainId] ?? "ethereum";
  try {
    const res = await cgClient.get(`/coins/${coinId}/market_chart`, {
      params: { vs_currency: "usd", days: 7, interval: "daily" },
    });
    return (res.data.prices as [number, number][]).map(([ts, price]) => ({
      date: new Date(ts).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      value: price,
    }));
  } catch {
    return [];
  }
}
