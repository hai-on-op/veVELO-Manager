"use client"

import { useQuery } from "@tanstack/react-query"
import { usePublicClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import VeNFTSugarAbi from "@/abis/VeNFTSugar.json"

export interface LpVote {
  lp: `0x${string}`
  weight: bigint
}

export interface VeNFTSugarData {
  id: bigint
  account: `0x${string}`
  decimals: number
  amount: bigint
  voting_amount: bigint
  governance_amount: bigint
  rebase_amount: bigint
  expires_at: bigint
  voted_at: bigint
  votes: LpVote[]
  token: `0x${string}`
  permanent: boolean
  delegate_id: bigint
  managed_id: bigint
}

export function useVeNFTSugarById(sugarAddress: `0x${string}` | undefined, id: bigint | undefined) {
  const wagmiClient = usePublicClient()
  const client = getEnvPublicClient() ?? wagmiClient

  return useQuery<VeNFTSugarData | undefined>({
    queryKey: ["veNFTSugarById", sugarAddress, id?.toString()],
    enabled: !!client && !!sugarAddress && typeof id === "bigint",
    queryFn: async () => {
      if (!client || !sugarAddress || typeof id !== "bigint") return undefined
      const data = (await client.readContract({
        address: sugarAddress,
        abi: VeNFTSugarAbi as any,
        functionName: "byId",
        args: [id],
      })) as any

      // viem returns tuple to a structured object when ABI names are present; cast shape explicitly
      const result: VeNFTSugarData = {
        id: BigInt(data.id),
        account: data.account,
        decimals: Number(data.decimals),
        amount: BigInt(data.amount),
        voting_amount: BigInt(data.voting_amount),
        governance_amount: BigInt(data.governance_amount),
        rebase_amount: BigInt(data.rebase_amount),
        expires_at: BigInt(data.expires_at),
        voted_at: BigInt(data.voted_at),
        votes: (data.votes ?? []).map((v: any) => ({ lp: v.lp, weight: BigInt(v.weight) })),
        token: data.token,
        permanent: Boolean(data.permanent),
        delegate_id: BigInt(data.delegate_id),
        managed_id: BigInt(data.managed_id),
      }

      return result
    },
    staleTime: 15_000,
  })
}


