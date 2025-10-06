"use client"

import { useMemo } from "react"
import { usePublicClient } from "wagmi"
import { useQuery } from "@tanstack/react-query"
import VeNFTManager from "@/abis/VeNFTManager.json"

export type ManagerRole = "primary" | "secondary" | "tertiary" | "none"

export function useManagerRole(params: { managerAddress?: `0x${string}`; account?: `0x${string}` }) {
  const { managerAddress, account } = params

  const client = usePublicClient()

  const { data } = useQuery({
    queryKey: ["managerRole", managerAddress, account],
    enabled: !!client && !!managerAddress,
    queryFn: async () => {
      if (!client || !managerAddress) return { secondaryManager: undefined, tertiaryManager: undefined, isAuthorized: false }

      const [secondary, tertiary, authorized] = await Promise.all([
        client.readContract({ address: managerAddress, abi: VeNFTManager as any, functionName: "secondaryManager", args: [] }) as Promise<`0x${string}`>,
        client.readContract({ address: managerAddress, abi: VeNFTManager as any, functionName: "tertiaryManager", args: [] }) as Promise<`0x${string}`>,
        account
          ? (client.readContract({ address: managerAddress, abi: VeNFTManager as any, functionName: "authorizedAccounts", args: [account] }) as Promise<boolean>)
          : Promise.resolve(false),
      ])

      return { secondaryManager: secondary, tertiaryManager: tertiary, isAuthorized: authorized }
    },
  })

  const secondaryManager = data?.secondaryManager
  const tertiaryManager = data?.tertiaryManager
  const isAuthorized = data?.isAuthorized ?? false

  const role: ManagerRole = useMemo(() => {
    if (!account) return "none"
    const addr = account.toLowerCase()
    if (typeof secondaryManager === "string" && secondaryManager.toLowerCase() === addr) return "secondary"
    if (typeof tertiaryManager === "string" && tertiaryManager.toLowerCase() === addr) return "tertiary"
    if (isAuthorized === true) return "primary"
    return "none"
  }, [account, secondaryManager, tertiaryManager, isAuthorized])

  return { role, secondaryManager, tertiaryManager, isAuthorized }
}


