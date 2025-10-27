"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { usePublicClient, useWalletClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import VeNFTManager from "@/abis/VeNFTManager.json"
import type { Address } from "viem"

export interface WithdrawVotingRewardsArgs {
  recipient: Address
  tokens: Address[]
}

export function useWithdrawVotingRewards(managerAddress?: `0x${string}`) {
  const wagmiClient = usePublicClient()
  const publicClient = getEnvPublicClient() ?? wagmiClient
  const { data: walletClient } = useWalletClient()
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["withdrawVotingRewards", managerAddress],
    mutationFn: async ({ recipient, tokens }: WithdrawVotingRewardsArgs) => {
      if (!walletClient) throw new Error("Wallet not connected")
      if (!publicClient || !managerAddress) throw new Error("Missing client or manager address")
      if (!recipient) throw new Error("Recipient address is required")
      if (!tokens || tokens.length === 0) throw new Error("At least one token address is required")

      const txHash = await walletClient.writeContract({
        address: managerAddress,
        abi: VeNFTManager as any,
        functionName: "withdrawVotingRewards",
        args: [recipient, tokens],
      })

      // Wait for confirmation
      await (publicClient as any).waitForTransactionReceipt?.({ hash: txHash })
      return txHash
    },
    onSuccess: async () => {
      // Invalidate any token balance queries
      await queryClient.invalidateQueries({ queryKey: ["tokenBalances"], exact: false })
    },
  })
}

