import { createPublicClient, http, type PublicClient } from "viem"

let cachedDefaultClient: PublicClient | undefined
const chainClientCache = new Map<number, PublicClient>()

// Default public RPCs by chain id. Add/update as needed.
const DEFAULT_PUBLIC_RPCS: Record<number, string> = {
  10: "https://mainnet.optimism.io",
  252: "https://rpc.frax.com",
  42220: "https://forno.celo.org",
  34443: "https://mainnet.mode.network",
  1135: "https://rpc.api.lisk.com",
  57073: "https://rpc.pgn.publicgoods.network",
  1750: "https://rpc.metis.io",
  1868: "https://rpc.mantle.xyz",
  5330: "https://rpc.soniclabs.com", // placeholder; update if different for chain 5330
  1923: "https://rpc.btcl2.io", // placeholder; update to correct endpoint
  130: "https://rpc.unichain.org", // placeholder; update to correct endpoint
}

export function getEnvPublicClient(): PublicClient | undefined {
  if (cachedDefaultClient) return cachedDefaultClient
  const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL
  if (!rpcUrl) return undefined
  cachedDefaultClient = createPublicClient({ transport: http(rpcUrl) })
  return cachedDefaultClient
}

export function getChainPublicClient(chainId: number, wagmiClient?: PublicClient): PublicClient | undefined {
  // Prefer explicit per-chain env like NEXT_PUBLIC_RPC_10, NEXT_PUBLIC_RPC_34443, etc.
  const ENV_RPCS: Record<number, string | undefined> = {
    10: process.env.NEXT_PUBLIC_RPC_10,
    252: process.env.NEXT_PUBLIC_RPC_252,
    42220: process.env.NEXT_PUBLIC_RPC_42220,
    34443: process.env.NEXT_PUBLIC_RPC_34443,
    1135: process.env.NEXT_PUBLIC_RPC_1135,
    57073: process.env.NEXT_PUBLIC_RPC_57073,
    1750: process.env.NEXT_PUBLIC_RPC_1750,
    1868: process.env.NEXT_PUBLIC_RPC_1868,
    5330: process.env.NEXT_PUBLIC_RPC_5330,
    1923: process.env.NEXT_PUBLIC_RPC_1923,
    130: process.env.NEXT_PUBLIC_RPC_130,
  }
  const rpcUrl = ENV_RPCS[chainId]
  if (rpcUrl && typeof rpcUrl === "string" && rpcUrl.length > 0) {
    const cached = chainClientCache.get(chainId)
    if (cached) return cached
    const client = createPublicClient({ transport: http(rpcUrl) })
    chainClientCache.set(chainId, client)
    return client
  }


  // Use default public RPC if available
  const defaultUrl = DEFAULT_PUBLIC_RPCS[chainId]


  console.log("rpcUrl", rpcUrl, defaultUrl);

  if (defaultUrl) {
    const cached = chainClientCache.get(chainId)
    if (cached) return cached
    const client = createPublicClient({ transport: http(defaultUrl) })
    chainClientCache.set(chainId, client)
    return client
  }

  // If wagmi client is connected to this chain, use it
  if (wagmiClient && (wagmiClient as any).chain?.id === chainId) return wagmiClient

  // As a last resort, if this is Optimism mainnet, fall back to default env client
  if (chainId === 10) return getEnvPublicClient()

  // No suitable client found for this chain
  return undefined
}


