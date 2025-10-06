"use client"

import { useMemo } from "react"
import { useReadContract } from "wagmi"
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
  const { data: rootMessageBridge } = useReadContract({
    abi: VeNFTManager as any,
    address: managerAddress,
    functionName: "rootMessageBridge",
    query: { enabled: !!managerAddress },
  })

  const { data: managerWeth } = useReadContract({
    abi: VeNFTManager as any,
    address: managerAddress,
    functionName: "WETH",
    query: { enabled: !!managerAddress },
  })

  const { data: allowance } = useReadContract({
    abi: ERC20 as any,
    address: (wethAddress ?? (managerWeth as `0x${string}` | undefined)),
    functionName: "allowance",
    args: managerAddress && typeof rootMessageBridge === "string" ? [managerAddress, rootMessageBridge] : undefined,
    query: {
      enabled:
        (!!wethAddress || typeof managerWeth === "string") &&
        !!managerAddress &&
        typeof rootMessageBridge === "string",
    },
  })

  const isApproved = useMemo(() => {
    if (!allowance) return false
    try {
      const value = BigInt(allowance as unknown as string | bigint)
      return value >= minimumWei
    } catch {
      return false
    }
  }, [allowance, minimumWei])

  return {
    isApproved,
    allowance: allowance as bigint | undefined,
    rootMessageBridge: rootMessageBridge as `0x${string}` | undefined,
    weth: (wethAddress ?? (managerWeth as `0x${string}` | undefined)),
  }
}


