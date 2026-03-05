import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export const runtime = "nodejs";

const ONEINCH_KEY = process.env.NEXT_PUBLIC_ONEINCH_API_KEY!;

const CHAIN_TO_1INCH: Record<number, number> = {
  1: 1,
  137: 137,
  8453: 8453,
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const chainId = parseInt(searchParams.get("chainId") ?? "1", 10);
  const fromToken = searchParams.get("fromToken");
  const toToken = searchParams.get("toToken");
  const amount = searchParams.get("amount");

  if (!fromToken || !toToken || !amount) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  const oneInchChainId = CHAIN_TO_1INCH[chainId];
  if (!oneInchChainId) {
    return NextResponse.json(
      { error: "Unsupported chain for swap" },
      { status: 400 }
    );
  }

  try {
    const res = await axios.get(
      `https://api.1inch.dev/swap/v6.0/${oneInchChainId}/quote`,
      {
        headers: {
          Authorization: `Bearer ${ONEINCH_KEY}`,
          Accept: "application/json",
        },
        params: {
          src: fromToken,
          dst: toToken,
          amount,
          includeProtocols: true,
          includeGas: true,
        },
      }
    );

    return NextResponse.json(res.data);
  } catch (err: unknown) {
    console.error("[API /swap/quote]", err);
    const message =
      axios.isAxiosError(err)
        ? err.response?.data?.description ?? "Quote failed"
        : "Quote failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
