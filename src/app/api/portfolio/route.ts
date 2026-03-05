import { NextRequest, NextResponse } from "next/server";
import { getTokenBalances } from "@/lib/alchemy";
import { enrichWithPrices, getPortfolioHistory } from "@/lib/coingecko";
import type { PortfolioSummary } from "@/types";

export const runtime = "nodejs";
export const revalidate = 30;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const address = searchParams.get("address");
  const chainId = parseInt(searchParams.get("chainId") ?? "1", 10);

  if (!address || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return NextResponse.json({ error: "Invalid address" }, { status: 400 });
  }

  try {
    const { tokens: rawTokens, native: rawNative } = await getTokenBalances(
      address,
      chainId
    );

    const { tokens, native } = await enrichWithPrices(
      rawTokens,
      rawNative,
      chainId
    );

    // Sort tokens by USD value descending
    const sortedTokens = tokens
      .filter((t) => t.valueUsd !== null && t.valueUsd > 0.01)
      .sort((a, b) => (b.valueUsd ?? 0) - (a.valueUsd ?? 0));

    const totalValueUsd =
      (native.valueUsd ?? 0) +
      sortedTokens.reduce((sum, t) => sum + (t.valueUsd ?? 0), 0);

    const weightedChange =
      totalValueUsd > 0
        ? sortedTokens.reduce(
            (sum, t) =>
              sum +
              ((t.change24h ?? 0) * (t.valueUsd ?? 0)) / totalValueUsd,
            ((native.change24h ?? 0) * (native.valueUsd ?? 0)) / totalValueUsd
          )
        : 0;

    const change24hUsd = totalValueUsd * (weightedChange / 100);

    // Fetch portfolio history for chart
    const history = await getPortfolioHistory(chainId);

    // Scale history to current portfolio value
    const scaledHistory = history.map((point) => ({
      ...point,
      value: point.value * (native.balanceFormatted || 1),
    }));

    const summary: PortfolioSummary = {
      totalValueUsd,
      change24hUsd,
      change24hPct: weightedChange,
      tokens: sortedTokens,
      native,
    };

    return NextResponse.json({ ...summary, chartData: scaledHistory });
  } catch (err) {
    console.error("[API /portfolio]", err);
    return NextResponse.json(
      { error: "Failed to fetch portfolio data" },
      { status: 500 }
    );
  }
}
