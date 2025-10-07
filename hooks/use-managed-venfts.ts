"use client"

import { useQuery } from "@tanstack/react-query"
import { usePublicClient } from "wagmi"
import VeNFTManager from "@/abis/VeNFTManager.json"
import { getEnvPublicClient } from "@/lib/rpc-client"

export function useManagedVeNFTs(managerAddress?: `0x${string}`) {
  const wagmiClient = usePublicClient()
  const envClient = getEnvPublicClient()
  const client = envClient ?? wagmiClient

  return useQuery<bigint[]>({
    queryKey: ["managedVeNFTs", managerAddress],
    enabled: !!client && !!managerAddress,
    queryFn: async () => {
      if (!client || !managerAddress) return []
      const ids = (await client.readContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "getManagedTokenIds",
        args: [],
      })) as bigint[]
      return ids
    },
    initialData: [],
  })
}


