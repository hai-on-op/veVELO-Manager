"use client"

import { useQuery } from "@tanstack/react-query"
import { useAccount } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import ERC721 from "@/abis/ERC721.json"
import VeNFTManager from "@/abis/VeNFTManager.json"

export function useOwnedVeNFTs(managerAddress?: `0x${string}`) {
  const { address } = useAccount()
  const client = getEnvPublicClient()

  return useQuery<bigint[]>({
    queryKey: ["ownedVeNFTs", address, managerAddress],
    enabled: !!client && !!address && !!managerAddress,
    queryFn: async () => {
      if (!client || !address || !managerAddress) return []
      // Fetch the veNFT token contract via manager's VE_NFT view
      const veNFTAddress = (await client.readContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "VE_NFT",
        args: [],
      })) as `0x${string}`

      const balance = (await client.readContract({
        address: veNFTAddress,
        abi: ERC721 as any,
        functionName: "balanceOf",
        args: [address],
      })) as bigint


      const count = Number(balance)
      if (count === 0) return []

      // Use project-specific non-standard enumerator: ownerToNFTokenIdList(address,uint256)
      const ids: bigint[] = []
      for (let i = 0; i < count; i++) {
        const id = (await client.readContract({
          address: veNFTAddress,
          abi: ERC721 as any,
          functionName: "ownerToNFTokenIdList",
          args: [address, BigInt(i)],
        })) as bigint
        ids.push(id)
      }
      return ids
    },
    initialData: [],
  })
}


