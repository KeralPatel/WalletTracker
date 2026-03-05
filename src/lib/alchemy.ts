import axios from "axios";
import { formatUnits } from "viem";
import type {
  TokenBalance,
  NativeBalance,
  NFT,
  NFTCollection,
  Transaction,
  TokenTransfer,
  TransactionType,
} from "@/types";
import { getChainById } from "./chains";

const ALCHEMY_KEY = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY!;

function alchemyUrl(networkName: string) {
  return `https://${networkName}.g.alchemy.com/v2/${ALCHEMY_KEY}`;
}

// ─── Token Balances ───────────────────────────────────────────────────────────

export async function getTokenBalances(
  address: string,
  chainId: number
): Promise<{ tokens: TokenBalance[]; native: NativeBalance }> {
  const chain = getChainById(chainId);
  if (!chain) throw new Error(`Unsupported chain: ${chainId}`);

  const baseUrl = alchemyUrl(chain.alchemyNetworkName);

  // Fetch ERC-20 balances + native ETH in parallel
  const [tokenRes, nativeRes] = await Promise.all([
    axios.post(baseUrl, {
      jsonrpc: "2.0",
      id: 1,
      method: "alchemy_getTokenBalances",
      params: [address, "erc20"],
    }),
    axios.post(baseUrl, {
      jsonrpc: "2.0",
      id: 2,
      method: "eth_getBalance",
      params: [address, "latest"],
    }),
  ]);

  const rawTokens: { contractAddress: string; tokenBalance: string }[] =
    tokenRes.data.result?.tokenBalances ?? [];

  // Filter out zero balances
  const nonZeroTokens = rawTokens.filter(
    (t) => t.tokenBalance !== "0x0000000000000000000000000000000000000000000000000000000000000000"
  );

  // Fetch metadata for each token
  const metadataResults = await Promise.allSettled(
    nonZeroTokens.map((t) =>
      axios.post(baseUrl, {
        jsonrpc: "2.0",
        id: 1,
        method: "alchemy_getTokenMetadata",
        params: [t.contractAddress],
      })
    )
  );

  const tokens: TokenBalance[] = nonZeroTokens
    .map((t, i) => {
      const meta =
        metadataResults[i].status === "fulfilled"
          ? metadataResults[i].value.data.result
          : null;

      if (!meta || !meta.decimals) return null;

      const decimals = meta.decimals as number;
      const balanceFormatted = parseFloat(
        formatUnits(BigInt(t.tokenBalance), decimals)
      );

      if (balanceFormatted === 0) return null;

      return {
        contractAddress: t.contractAddress,
        symbol: meta.symbol ?? "???",
        name: meta.name ?? "Unknown Token",
        decimals,
        logo: meta.logo ?? null,
        balance: t.tokenBalance,
        balanceFormatted,
        priceUsd: null,  // enriched separately by CoinGecko
        valueUsd: null,
        change24h: null,
      } satisfies TokenBalance;
    })
    .filter(Boolean) as TokenBalance[];

  // Native balance
  const nativeWei = BigInt(nativeRes.data.result ?? "0x0");
  const nativeFormatted = parseFloat(formatUnits(nativeWei, 18));

  const native: NativeBalance = {
    symbol: chain.nativeCurrency.symbol,
    name: chain.nativeCurrency.name,
    balance: nativeWei.toString(),
    balanceFormatted: nativeFormatted,
    priceUsd: null,
    valueUsd: null,
    change24h: null,
  };

  return { tokens, native };
}

// ─── NFTs ─────────────────────────────────────────────────────────────────────

export async function getNFTs(
  address: string,
  chainId: number
): Promise<NFTCollection[]> {
  const chain = getChainById(chainId);
  if (!chain) throw new Error(`Unsupported chain: ${chainId}`);

  const baseUrl = alchemyUrl(chain.alchemyNetworkName);

  let pageKey: string | undefined;
  const allNfts: NFT[] = [];

  do {
    const params: Record<string, unknown> = {
      owner: address,
      withMetadata: true,
      pageSize: 100,
    };
    if (pageKey) params.pageKey = pageKey;

    const res = await axios.get(`${baseUrl}/getNFTsForOwner`, { params });
    const data = res.data;

    const nfts: NFT[] = (data.ownedNfts ?? []).map((raw: Record<string, unknown>) => {
      const image = resolveIpfs(
        (raw.image as Record<string, string>)?.cachedUrl ??
          (raw.image as Record<string, string>)?.thumbnailUrl ??
          (raw.image as Record<string, string>)?.originalUrl ??
          null
      );

      return {
        tokenId: (raw.tokenId as string) ?? "",
        contractAddress: ((raw.contract as Record<string, string>)?.address ?? "").toLowerCase(),
        collectionName:
          (raw.contract as Record<string, string>)?.name ??
          (raw.contract as Record<string, string>)?.symbol ??
          "Unknown Collection",
        name: (raw.name as string) ?? `#${raw.tokenId}`,
        description: (raw.description as string) ?? null,
        image,
        animationUrl: resolveIpfs((raw.animation_url as string) ?? null),
        attributes: ((raw.raw as Record<string, unknown>)?.metadata as Record<string, unknown>)?.attributes
          ? (((raw.raw as Record<string, unknown>).metadata as Record<string, unknown>).attributes as { trait_type: string; value: string | number }[])
          : [],
        floorPrice:
          (((raw.contract as Record<string, unknown>)?.openSeaMetadata as Record<string, number>)?.floorPrice ?? null),
        floorPriceCurrency: "ETH",
        tokenType:
          (raw.tokenType as string) === "ERC1155" ? "ERC1155" : "ERC721",
      } satisfies NFT;
    });

    allNfts.push(...nfts);
    pageKey = data.pageKey;
  } while (pageKey);

  // Group by collection
  const collectionMap = new Map<string, NFTCollection>();
  for (const nft of allNfts) {
    const key = nft.contractAddress;
    if (!collectionMap.has(key)) {
      collectionMap.set(key, {
        contractAddress: nft.contractAddress,
        name: nft.collectionName,
        image: nft.image,
        count: 0,
        floorPrice: nft.floorPrice,
        nfts: [],
      });
    }
    const col = collectionMap.get(key)!;
    col.nfts.push(nft);
    col.count += 1;
  }

  return Array.from(collectionMap.values());
}

// ─── Transaction History ──────────────────────────────────────────────────────

export async function getTransactions(
  address: string,
  chainId: number,
  pageKey?: string
): Promise<{ transactions: Transaction[]; nextPageKey: string | null }> {
  const chain = getChainById(chainId);
  if (!chain) throw new Error(`Unsupported chain: ${chainId}`);

  const baseUrl = alchemyUrl(chain.alchemyNetworkName);

  const params: Record<string, unknown> = {
    fromAddress: address,
    category: ["external", "erc20", "erc721", "erc1155"],
    withMetadata: true,
    excludeZeroValue: false,
    maxCount: "0x19", // 25
    order: "desc",
  };
  if (pageKey) params.pageKey = pageKey;

  const [sentRes, receivedRes] = await Promise.all([
    axios.post(baseUrl, {
      jsonrpc: "2.0",
      id: 1,
      method: "alchemy_getAssetTransfers",
      params: [{ ...params, fromAddress: address, toAddress: undefined }],
    }),
    axios.post(baseUrl, {
      jsonrpc: "2.0",
      id: 2,
      method: "alchemy_getAssetTransfers",
      params: [{ ...params, fromAddress: undefined, toAddress: address }],
    }),
  ]);

  const rawSent = sentRes.data.result?.transfers ?? [];
  const rawReceived = receivedRes.data.result?.transfers ?? [];
  const nextPageKey = sentRes.data.result?.pageKey ?? null;

  // Merge and deduplicate by hash
  const txMap = new Map<string, Transaction>();
  const allRaw = [...rawSent, ...rawReceived];

  for (const raw of allRaw) {
    if (txMap.has(raw.hash)) continue;

    const valueWei = raw.rawContract?.value
      ? BigInt(raw.rawContract.value)
      : BigInt(0);

    const valueFormatted = parseFloat(formatUnits(valueWei, 18));
    const gasUsed = raw.gas ?? "0";
    const gasPrice = raw.gasPrice ?? "0";
    const gasCostEth =
      parseFloat(formatUnits(BigInt(gasUsed) * BigInt(gasPrice), 18));

    const tokenTransfers: TokenTransfer[] = raw.erc20Metadata
      ? raw.erc20Metadata.map((t: Record<string, string>) => ({
          from: raw.from ?? "",
          to: raw.to ?? "",
          contractAddress: t.contractAddress ?? "",
          symbol: t.symbol ?? "???",
          name: t.name ?? "",
          decimals: Number(t.decimals ?? 18),
          amount: t.rawBalance ?? "0",
          amountFormatted: t.value ? parseFloat(t.value) : 0,
          logo: t.logo ?? null,
        }))
      : [];

    const type = detectTxType(raw, address.toLowerCase());

    txMap.set(raw.hash, {
      hash: raw.hash,
      blockNumber: parseInt(raw.blockNum, 16),
      timestamp: raw.metadata?.blockTimestamp
        ? new Date(raw.metadata.blockTimestamp).getTime() / 1000
        : Date.now() / 1000,
      from: raw.from ?? "",
      to: raw.to ?? null,
      value: valueWei.toString(),
      valueFormatted,
      gasUsed,
      gasPrice,
      gasCostEth,
      status: "success",
      type,
      tokenTransfers,
      methodName: null,
    });
  }

  const transactions = Array.from(txMap.values()).sort(
    (a, b) => b.timestamp - a.timestamp
  );

  return { transactions, nextPageKey };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveIpfs(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("ipfs://")) {
    return url.replace("ipfs://", "https://ipfs.io/ipfs/");
  }
  return url;
}

function detectTxType(raw: Record<string, unknown>, address: string): TransactionType {
  const from = ((raw.from as string) ?? "").toLowerCase();
  const to = ((raw.to as string) ?? "").toLowerCase();
  const category = raw.category as string;

  if (category === "erc20" || category === "erc721") {
    if (from === address) return "send";
    if (to === address) return "receive";
  }

  if (from === address && to) return "send";
  if (to === address) return "receive";
  if (!to) return "contract_interaction";

  return "unknown";
}
