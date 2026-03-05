import { NextRequest, NextResponse } from "next/server";
import { getTransactions } from "@/lib/alchemy";

export const runtime = "nodejs";
export const revalidate = 30;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const address = searchParams.get("address");
  const chainId = parseInt(searchParams.get("chainId") ?? "1", 10);
  const pageKey = searchParams.get("pageKey") ?? undefined;

  if (!address || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return NextResponse.json({ error: "Invalid address" }, { status: 400 });
  }

  try {
    const result = await getTransactions(address, chainId, pageKey);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[API /transactions]", err);
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    );
  }
}
