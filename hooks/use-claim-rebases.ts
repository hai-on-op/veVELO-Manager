"use client"

import { useMutation } from "@tanstack/react-query"
import { usePublicClient, useWalletClient } from "wagmi"
import VeNFTManager from "@/abis/VeNFTManager.json"

export function useClaimRebases() {
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()

  return useMutation<string, Error, { managerAddress: `0x${string}`; tokenIds: bigint[] }>(
    {
      mutationKey: ["claimRebases"],
      mutationFn: async ({ managerAddress, tokenIds }) => {
        if (!walletClient) throw new Error("Wallet not connected")
        // eslint-disable-next-line no-console
        console.log("Prepared claimAndLockRebases:", tokenIds.map(String))
        const txHash = await walletClient.writeContract({
          address: managerAddress,
          abi: VeNFTManager as any,
          functionName: "claimAndLockRebases",
          args: [tokenIds],
        })
        await (publicClient as any)?.waitForTransactionReceipt?.({ hash: txHash })
        return txHash
      },
    }
  )
}


