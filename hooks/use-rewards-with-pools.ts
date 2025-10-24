"use client"

import { useMutation } from "@tanstack/react-query"
import { createSDK } from "@/sugar-sdk"
import type { RewardsAggregate } from "@/sugar-sdk/types"

export function useRewardsWithPools() {
  return useMutation<RewardsAggregate, Error, { veNftId: bigint }>(
    {
      mutationKey: ["rewardsWithPools"],
      mutationFn: async ({ veNftId }) => {
        const idNum = Number(veNftId)
        if (!Number.isFinite(idNum)) throw new Error("Invalid veNFT id")
        const sdk = createSDK()
        return await sdk.rewards.getRewardsForVeNFT(idNum, {
          includePoolDetails: true,
        })
      },
    }
  )
}


