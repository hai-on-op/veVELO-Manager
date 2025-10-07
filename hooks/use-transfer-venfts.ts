"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usePublicClient, useWalletClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import VeNFTManager from "@/abis/VeNFTManager.json"

export function useTransferVeNFTs(managerAddress?: `0x${string}`) {
  const wagmiClient = usePublicClient()
  const publicClient = getEnvPublicClient() ?? wagmiClient
  const { data: walletClient } = useWalletClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["transferVeNFTs", managerAddress],
    mutationFn: async ({ to, tokenIds }: { to: `0x${string}`; tokenIds: bigint[] }) => {
      if (!walletClient) throw new Error("Wallet not connected")
      if (!publicClient || !managerAddress) throw new Error("Missing client or manager address")

      const txHash = await walletClient.writeContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "transferVeNFTs",
        args: [to, tokenIds],
      })

      // Wait for confirmation
      await (publicClient as any).waitForTransactionReceipt?.({ hash: txHash })
      return txHash
    },
    onSuccess: async () => {
      // Refresh both owned and managed lists
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["ownedVeNFTs"], exact: false }),
        queryClient.invalidateQueries({ queryKey: ["managedVeNFTs"], exact: false }),
      ])
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ["ownedVeNFTs"], exact: false }),
        queryClient.refetchQueries({ queryKey: ["managedVeNFTs"], exact: false }),
      ])
    },
  })
}


