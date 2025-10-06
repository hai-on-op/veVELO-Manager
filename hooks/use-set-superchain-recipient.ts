"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usePublicClient, useWalletClient } from "wagmi"
import VeNFTManager from "@/abis/VeNFTManager.json"

export interface SetRecipientArgs {
  chainId: string | number | bigint
  recipient: `0x${string}`
}

export function useSetSuperchainRecipient(managerAddress?: `0x${string}`) {
  const queryClient = useQueryClient()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()

  return useMutation({
    mutationKey: ["setSuperchainRecipient", managerAddress],
    mutationFn: async ({ chainId, recipient }: SetRecipientArgs) => {
      if (!walletClient) throw new Error("Wallet not connected")
      if (!managerAddress) throw new Error("Manager address is not set")

      const chainIdBigInt = typeof chainId === "bigint" ? chainId : BigInt(chainId)

      const txHash = await walletClient.writeContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "setSuperchainRecipient",
        args: [chainIdBigInt, recipient],
      })

      if (!publicClient) return { txHash }
      const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash })
      return receipt
    },
    onSuccess: async () => {
      // Refresh recipients list immediately
      await queryClient.invalidateQueries({ queryKey: ["superchainRecipients"], exact: false })
      await queryClient.refetchQueries({ queryKey: ["superchainRecipients"], exact: false })
    },
  })
}


