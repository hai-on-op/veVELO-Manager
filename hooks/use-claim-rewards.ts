"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usePublicClient, useWalletClient } from "wagmi"
import VeNFTManager from "@/abis/VeNFTManager.json"
import type { Address } from "viem"

type ClaimArgs = {
  managerAddress: `0x${string}`
  tokenId: bigint
  bribeContracts: Address[]
  tokens: Address[][]
}

export function useClaimRewards() {
  const queryClient = useQueryClient()
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()

  return useMutation<string, Error, ClaimArgs>({
    mutationKey: ["claimRewards"],
    mutationFn: async ({ managerAddress, tokenId, bribeContracts, tokens }) => {
      if (!walletClient) throw new Error("Wallet not connected")

      // eslint-disable-next-line no-console
      console.log("Prepared claim data:", {
        bribeContracts,
        tokens,
        tokenId: tokenId.toString(),
      })

      const txHash = await walletClient.writeContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "claimBribes",
        args: [bribeContracts, tokens, tokenId],
      })

      await (publicClient as any)?.waitForTransactionReceipt?.({ hash: txHash })
      return txHash
    },
    onSuccess: async (_hash, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["rewardsWithPools", variables.tokenId.toString()] })
      await queryClient.refetchQueries({ queryKey: ["rewardsWithPools", variables.tokenId.toString()] })
    },
  })
}


