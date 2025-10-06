"use client"

import { useMemo } from "react"
import { useReadContract } from "wagmi"
import VeNFTManager from "@/abis/VeNFTManager.json"

export type ManagerRole = "primary" | "secondary" | "tertiary" | "none"

export function useManagerRole(params: { managerAddress?: `0x${string}`; account?: `0x${string}` }) {
  const { managerAddress, account } = params

  const { data: secondaryManager } = useReadContract({
    abi: VeNFTManager as any,
    address: managerAddress,
    functionName: "secondaryManager",
    query: { enabled: !!managerAddress },
  })

  const { data: tertiaryManager } = useReadContract({
    abi: VeNFTManager as any,
    address: managerAddress,
    functionName: "tertiaryManager",
    query: { enabled: !!managerAddress },
  })

  const { data: isAuthorized } = useReadContract({
    abi: VeNFTManager as any,
    address: managerAddress,
    functionName: "authorizedAccounts",
    args: account ? [account] : undefined,
    query: { enabled: !!managerAddress && !!account },
  })

  const role: ManagerRole = useMemo(() => {
    if (!account) return "none"
    const addr = account.toLowerCase()
    if (typeof secondaryManager === "string" && secondaryManager.toLowerCase() === addr) return "secondary"
    if (typeof tertiaryManager === "string" && tertiaryManager.toLowerCase() === addr) return "tertiary"
    if (isAuthorized === true) return "primary"
    return "none"
  }, [account, secondaryManager, tertiaryManager, isAuthorized])

  return { role, secondaryManager, tertiaryManager, isAuthorized: !!isAuthorized }
}


