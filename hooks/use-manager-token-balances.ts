"use client"

import { useQuery } from "@tanstack/react-query"
import { usePublicClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import ERC20 from "@/abis/ERC20.json"
import type { Address } from "viem"

export interface TokenBalance {
  token: Address
  balance: bigint
  symbol?: string
  decimals?: number
}

export function useManagerTokenBalances(
  managerAddress?: `0x${string}`,
  tokenAddresses?: Address[]
) {
  const wagmiClient = usePublicClient()
  const publicClient = getEnvPublicClient() ?? wagmiClient

  return useQuery({
    queryKey: ["tokenBalances", managerAddress, tokenAddresses],
    queryFn: async () => {
      if (!publicClient || !managerAddress || !tokenAddresses || tokenAddresses.length === 0) {
        return []
      }

      const balances: TokenBalance[] = await Promise.all(
        tokenAddresses.map(async (tokenAddress) => {
          try {
            // Get balance
            const balance = (await publicClient.readContract({
              address: tokenAddress,
              abi: ERC20 as any,
              functionName: "balanceOf",
              args: [managerAddress],
            })) as bigint

            // Get symbol
            let symbol: string | undefined
            try {
              symbol = (await publicClient.readContract({
                address: tokenAddress,
                abi: ERC20 as any,
                functionName: "symbol",
                args: [],
              })) as string
            } catch {
              symbol = undefined
            }

            // Get decimals
            let decimals: number | undefined
            try {
              decimals = (await publicClient.readContract({
                address: tokenAddress,
                abi: ERC20 as any,
                functionName: "decimals",
                args: [],
              })) as number
            } catch {
              decimals = 18
            }

            return {
              token: tokenAddress,
              balance,
              symbol,
              decimals,
            }
          } catch (error) {
            console.error(`Error fetching balance for ${tokenAddress}:`, error)
            return {
              token: tokenAddress,
              balance: BigInt(0),
              symbol: undefined,
              decimals: 18,
            }
          }
        })
      )

      return balances
    },
    enabled: !!publicClient && !!managerAddress && !!tokenAddresses && tokenAddresses.length > 0,
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

