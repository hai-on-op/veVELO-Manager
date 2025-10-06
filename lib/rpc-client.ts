import { createPublicClient, http, type PublicClient } from "viem"

let cachedClient: PublicClient | undefined

export function getEnvPublicClient(): PublicClient | undefined {
  if (cachedClient) return cachedClient
  const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL
  if (!rpcUrl) return undefined
  cachedClient = createPublicClient({ transport: http(rpcUrl) })
  return cachedClient
}


