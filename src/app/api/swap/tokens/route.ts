import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export const runtime = "nodejs";
export const revalidate = 3600; // 1 hour

const ONEINCH_KEY = process.env.NEXT_PUBLIC_ONEINCH_API_KEY!;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const chainId = parseInt(searchParams.get("chainId") ?? "1", 10);

  try {
    const res = await axios.get(
      `https://api.1inch.dev/swap/v6.0/${chainId}/tokens`,
      {
        headers: {
          Authorization: `Bearer ${ONEINCH_KEY}`,
          Accept: "application/json",
        },
      }
    );

    const tokens = Object.values(res.data.tokens ?? {}).slice(0, 200);
    return NextResponse.json(tokens);
  } catch (err) {
    console.error("[API /swap/tokens]", err);
    return NextResponse.json({ error: "Failed to fetch tokens" }, { status: 500 });
  }
}
