import { NextRequest, NextResponse } from "next/server";
import { getNFTs } from "@/lib/alchemy";

export const runtime = "nodejs";
export const revalidate = 300; // 5 minutes

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const address = searchParams.get("address");
  const chainId = parseInt(searchParams.get("chainId") ?? "1", 10);

  if (!address || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return NextResponse.json({ error: "Invalid address" }, { status: 400 });
  }

  try {
    const collections = await getNFTs(address, chainId);
    return NextResponse.json(collections);
  } catch (err) {
    console.error("[API /nfts]", err);
    return NextResponse.json(
      { error: "Failed to fetch NFTs" },
      { status: 500 }
    );
  }
}
