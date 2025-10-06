"use client"

import { useMemo } from "react"
import { usePublicClient } from "wagmi"
import { useQuery } from "@tanstack/react-query"
import VeNFTManager from "@/abis/VeNFTManager.json"
import ERC20 from "@/abis/ERC20.json"

interface UseIsApprovedParams {
  managerAddress?: `0x${string}`
  wethAddress?: `0x${string}`
  minimumWei?: bigint
}

// Defaults: 0.001 WETH
const DEFAULT_MINIMUM_WEI = 10n ** 15n

export function useIsApproved({ managerAddress, wethAddress, minimumWei = DEFAULT_MINIMUM_WEI }: UseIsApprovedParams) {
  const client = usePublicClient()

  const { data } = useQuery({
    queryKey: ["isApproved", managerAddress, wethAddress],
    enabled: !!client && !!managerAddress,
    queryFn: async () => {
      if (!client || !managerAddress) return { allowance: 0n, rootMessageBridge: undefined as `0x${string}` | undefined, weth: undefined as `0x${string}` | undefined }

      const [rootMessageBridge, weth] = await Promise.all([
        client.readContract({ address: managerAddress, abi: VeNFTManager as any, functionName: "rootMessageBridge", args: [] }) as Promise<`0x${string}`>,
        (async () => {
          if (wethAddress) return wethAddress
          const w = await client.readContract({ address: managerAddress, abi: VeNFTManager as any, functionName: "WETH", args: [] })
          return w as `0x${string}`
        })(),
      ])

      const allowance = (await client.readContract({ address: weth, abi: ERC20 as any, functionName: "allowance", args: [managerAddress, rootMessageBridge] })) as bigint

      return { allowance, rootMessageBridge, weth }
    },
  })

  const allowance = data?.allowance
  const rootMessageBridge = data?.rootMessageBridge
  const weth = data?.weth

  const isApproved = useMemo(() => {
    if (allowance === undefined) return false
    try {
      const value = BigInt(allowance)
      return value >= minimumWei
    } catch {
      return false
    }
  }, [allowance, minimumWei])

  return { isApproved, allowance, rootMessageBridge, weth }
}


