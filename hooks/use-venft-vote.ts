"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usePublicClient, useWalletClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import VeNFTManager from "@/abis/VeNFTManager.json"

export interface VoteArgs {
  tokenId: bigint
  poolVote: `0x${string}`[]
  weights: bigint[]
}

export function useVeNFTVote(managerAddress?: `0x${string}`) {
  const wagmiClient = usePublicClient()
  const publicClient = getEnvPublicClient() ?? wagmiClient
  const { data: walletClient } = useWalletClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["veVote", managerAddress],
    mutationFn: async ({ tokenId, poolVote, weights }: VoteArgs) => {
      if (!walletClient) throw new Error("Wallet not connected")
      if (!publicClient || !managerAddress) throw new Error("Missing client or manager address")

      const txHash = await walletClient.writeContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "vote",
        args: [tokenId, poolVote, weights],
      })

      await (publicClient as any).waitForTransactionReceipt?.({ hash: txHash })
      return txHash
    },
    onSuccess: async () => {
      // Invalidate epoch vote status and any related displays
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["veVotedThisEpoch"], exact: false }),
      ])
    },
  })
}


