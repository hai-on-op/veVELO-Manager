"use client"

import { useQuery } from "@tanstack/react-query"
import { type Address, isAddress, type PublicClient } from "viem"
import { usePublicClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"

const VOTER_ABI = [
  {
    type: "function",
    stateMutability: "view",
    name: "lastVoted",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ type: "uint256" }],
  },
] as const

const EPOCH_SECONDS = 7n * 24n * 60n * 60n

export interface VeVotedEpochResult {
  hasVotedThisEpoch: boolean
  lastVoted: bigint
}

export async function fetchVeHasVotedThisEpoch(
  client: PublicClient,
  voterAddress: Address,
  tokenId: bigint,
): Promise<VeVotedEpochResult> {
  const [lastVoted, latestBlock] = await Promise.all([
    client.readContract({
      address: voterAddress,
      abi: VOTER_ABI,
      functionName: "lastVoted",
      args: [tokenId],
    }) as Promise<bigint>,
    client.getBlock({ blockTag: "latest" }),
  ])
  const nowTs = latestBlock.timestamp
  const hasVotedThisEpoch = lastVoted > 0n && nowTs - lastVoted < EPOCH_SECONDS
  return { hasVotedThisEpoch, lastVoted }
}

export function useVeNFTEpochVoted(voter?: string, tokenId?: bigint) {
  const wagmiClient = usePublicClient()
  const envClient = getEnvPublicClient()
  const client = envClient ?? wagmiClient

  const voterAddress = voter && isAddress(voter) ? (voter as Address) : undefined

  return useQuery<VeVotedEpochResult>({
    queryKey: ["veVotedThisEpoch", voterAddress, tokenId?.toString()],
    enabled: !!client && !!voterAddress && typeof tokenId === "bigint",
    queryFn: async () => {
      if (!client || !voterAddress || typeof tokenId !== "bigint") {
        return { hasVotedThisEpoch: false, lastVoted: 0n }
      }
      return fetchVeHasVotedThisEpoch(client, voterAddress, tokenId)
    },
    staleTime: 15_000,
  })
}


