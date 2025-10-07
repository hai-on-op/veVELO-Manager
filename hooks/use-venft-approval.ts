"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAccount, usePublicClient, useWalletClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import ERC721 from "@/abis/ERC721.json"
import VeNFTManager from "@/abis/VeNFTManager.json"

export function useVeNFTApproval(managerAddress?: `0x${string}`) {
  const { address } = useAccount()
  const wagmiClient = usePublicClient()
  const publicClient = getEnvPublicClient() ?? wagmiClient
  const { data: walletClient } = useWalletClient()
  const queryClient = useQueryClient()

  const approvalQuery = useQuery({
    queryKey: ["venftApprovedForAll", address, managerAddress],
    enabled: !!publicClient && !!address && !!managerAddress,
    queryFn: async () => {
      if (!publicClient || !address || !managerAddress) return false
      const veNFTAddress = (await publicClient.readContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "VE_NFT",
        args: [],
      })) as `0x${string}`

      const approved = (await publicClient.readContract({
        address: veNFTAddress,
        abi: ERC721 as any,
        functionName: "isApprovedForAll",
        args: [address, managerAddress],
      })) as boolean
      return approved
    },
    initialData: false,
  })

  const approveMutation = useMutation({
    mutationKey: ["approveAllVeNFTs", address, managerAddress],
    mutationFn: async () => {
      if (!walletClient) throw new Error("Wallet not connected")
      if (!publicClient || !address || !managerAddress) throw new Error("Missing client or addresses")

      const veNFTAddress = (await publicClient.readContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "VE_NFT",
        args: [],
      })) as `0x${string}`

      const txHash = await walletClient.writeContract({
        address: veNFTAddress,
        abi: ERC721 as any,
        functionName: "setApprovalForAll",
        args: [managerAddress, true],
      })
      await (publicClient as any).waitForTransactionReceipt?.({ hash: txHash })
      return txHash
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["venftApprovedForAll"], exact: false })
      await queryClient.refetchQueries({ queryKey: ["venftApprovedForAll"], exact: false })
    },
  })

  return { isApprovedForAll: approvalQuery.data as boolean, approving: approveMutation.isPending, approveAll: approveMutation.mutateAsync }
}


