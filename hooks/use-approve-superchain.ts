"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usePublicClient, useWalletClient } from "wagmi"
import VeNFTManager from "@/abis/VeNFTManager.json"

export function useApproveSuperchainAllowance(managerAddress?: `0x${string}`) {
  const queryClient = useQueryClient()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()

  return useMutation({
    mutationKey: ["approveSuperchainAllowance", managerAddress],
    mutationFn: async () => {
      if (!walletClient) throw new Error("Wallet not connected")
      if (!managerAddress) throw new Error("Manager address is not set")

      const txHash = await walletClient.writeContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "approveSuperchainGasAllowance",
        args: [],
      })

      if (!publicClient) return { txHash }
      const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash })
      return receipt
    },
    onSuccess: () => {
      // Refetch approval state after confirmation
      queryClient.invalidateQueries({ queryKey: ["isApproved", managerAddress] })
    },
  })
}


