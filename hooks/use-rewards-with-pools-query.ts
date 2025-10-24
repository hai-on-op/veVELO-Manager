"use client"

import { useQuery } from "@tanstack/react-query"
import { createSDK } from "@/sugar-sdk"
import type { RewardsAggregate } from "@/sugar-sdk/types"

export function useRewardsWithPoolsQuery(veNftId: bigint | undefined) {
  return useQuery<RewardsAggregate, Error>({
    queryKey: ["rewardsWithPools", veNftId?.toString()],
    enabled: typeof veNftId === "bigint",
    queryFn: async () => {
      if (typeof veNftId !== "bigint") throw new Error("Invalid veNFT id")
      const sdk = createSDK()
      return await sdk.rewards.getRewardsForVeNFT(Number(veNftId), {
        includePoolDetails: true,
      })
    },
    staleTime: 30_000,
  })
}


