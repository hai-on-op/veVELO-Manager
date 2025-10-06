"use client"

import { usePublicClient } from "wagmi"
import { useQuery } from "@tanstack/react-query"
import VeNFTManager from "@/abis/VeNFTManager.json"
import { getEnvPublicClient } from "@/lib/rpc-client"

export interface SuperchainRecipientEntry {
  chainId: string
  recipientEOA: `0x${string}`
}

export function useSuperchainRecipients(managerAddress?: `0x${string}`) {
  const wagmiClient = usePublicClient()
  const envClient = getEnvPublicClient()
  const client = envClient ?? wagmiClient

  return useQuery<SuperchainRecipientEntry[]>({
    queryKey: ["superchainRecipients", managerAddress],
    enabled: !!client && !!managerAddress,
    queryFn: async () => {
      if (!client || !managerAddress) return []

      const logs = await client!.getContractEvents({
        address: managerAddress,
        abi: VeNFTManager as any,
        eventName: "VeNFTManagerSuperchainRecipientSet",
        fromBlock: 0n,
        toBlock: "latest",
      })
      // Keep the most recent recipient per chainId
      const byChain = new Map<string, { recipient: `0x${string}`; blockNumber: bigint; logIndex: number }>()

      // Ensure deterministic order by block/log index
      const sorted = [...logs].sort((a, b) => {
        const bnA = a.blockNumber ?? 0n
        const bnB = b.blockNumber ?? 0n
        if (bnA !== bnB) return bnA < bnB ? -1 : 1
        const liA = a.logIndex ?? 0
        const liB = b.logIndex ?? 0
        return liA - liB
      }) as Array<{
        args?: { _chainId?: bigint; _recipient?: `0x${string}` }
        blockNumber?: bigint
        logIndex?: number
      }>

      for (const log of sorted) {
        const chainId = String(log.args?._chainId ?? "")
        const recipient = log.args?._recipient as `0x${string}` | undefined
        if (!chainId || !recipient) continue
        byChain.set(chainId, {
          recipient,
          blockNumber: log.blockNumber ?? 0n,
          logIndex: log.logIndex ?? 0,
        })
      }

      return Array.from(byChain.entries())
        .sort((a, b) => BigInt(a[0]) < BigInt(b[0]) ? -1 : 1)
        .map(([chainId, v]) => ({ chainId, recipientEOA: v.recipient }))
    },
    initialData: [],
  })
}


