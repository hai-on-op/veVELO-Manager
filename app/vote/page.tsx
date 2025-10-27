"use client"

import { useEffect, useState } from "react"
import { useQueries } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useContractConfig } from "@/hooks/use-contract-config"
import { getEnvPublicClient } from "@/lib/rpc-client"
import { fetchVeHasVotedThisEpoch } from "@/hooks/use-venft-epoch-voted"
import { usePublicClient } from "wagmi"
import { isAddress, type Address } from "viem"
import { useVeNFTVote } from "@/hooks/use-venft-vote"
import { toast } from "@/hooks/use-toast"
import { useManagedVeNFTs } from "@/hooks/use-managed-venfts"

interface VoteEntry {
  tokenId: string
  pools: { address: string; weight: string }[]
  totalWeight: number
  status: "voted" | "not-voted"
}

// Parse a weight string like "50%" or "50" into a number (50). Returns null if invalid
function parseWeight(value: string): number | null {
  const trimmed = value.trim()
  const match = trimmed.match(/^(-?\d+(?:\.\d+)?)%?$/)
  if (!match) return null
  const parsed = Number(match[1])
  return Number.isFinite(parsed) ? parsed : null
}

// Compute total weight across pools. Returns NaN if any weight is invalid
function computeTotalWeight(pools: { address: string; weight: string }[]): number {
  let total = 0
  for (const pool of pools) {
    const w = parseWeight(pool.weight)
    if (w === null) return NaN
    total += w
  }
  return total
}

function areAllAddressesValid(pools: { address: string; weight: string }[]): boolean {
  return pools.length > 0 && pools.every((p) => isAddress(p.address))
}

function parseTokenIdToBigInt(value: string): bigint | undefined {
  const numeric = value.trim().replace(/[^0-9]/g, "")
  if (!numeric) return undefined
  try {
    return BigInt(numeric)
  } catch {
    return undefined
  }
}

export default function VotePage() {
  const { config } = useContractConfig()
  const wagmiClient = usePublicClient()
  const envClient = getEnvPublicClient()
  const client = envClient ?? wagmiClient
  const voterAddress: Address | undefined = isAddress(config.voter) ? (config.voter as Address) : undefined
  const { data: managedTokenIds, isLoading: isLoadingNFTs } = useManagedVeNFTs(config.contracts.veNFTManager)
  const [voteEntries, setVoteEntries] = useState<VoteEntry[]>([])

  // Initialize vote entries from managed NFTs
  useEffect(() => {
    if (managedTokenIds && managedTokenIds.length > 0) {
      setVoteEntries((prev) => {
        // Only initialize if we don't have entries yet or if the managed tokens changed
        if (prev.length === 0) {
          return managedTokenIds.map((tokenId) => ({
            tokenId: tokenId.toString(),
            pools: [{ address: "", weight: "100%" }],
            totalWeight: 100,
            status: "not-voted" as const,
          }))
        }
        return prev
      })
    }
  }, [managedTokenIds])

  // Ensure every entry always has at least one pool by default
  useEffect(() => {
    setVoteEntries((prev) =>
      prev.map((e) => (e.pools.length === 0 ? { ...e, pools: [{ address: "", weight: "100%" }] } : e)),
    )
  }, [voteEntries.length])

  const addPool = (entryIndex: number) => {
    const newEntries = [...voteEntries]
    newEntries[entryIndex].pools.push({ address: "", weight: "0%" })
    setVoteEntries(newEntries)
  }

  const updatePool = (entryIndex: number, poolIndex: number, field: "address" | "weight", value: string) => {
    const newEntries = [...voteEntries]
    newEntries[entryIndex].pools[poolIndex][field] = value
    setVoteEntries(newEntries)
  }

  const removePool = (entryIndex: number, poolIndex: number) => {
    setVoteEntries((prev) => {
      const newEntries = [...prev]
      const pools = newEntries[entryIndex].pools
      if (pools.length <= 1) return newEntries
      newEntries[entryIndex].pools = pools.filter((_, i) => i !== poolIndex)
      return newEntries
    })
  }

  const votedQueries = useQueries({
    queries: voteEntries.map((entry) => {
      const tokenId = parseTokenIdToBigInt(entry.tokenId)
      return {
        queryKey: ["veVotedThisEpoch", voterAddress, tokenId?.toString()],
        enabled: !!client && !!voterAddress && typeof tokenId === "bigint",
        queryFn: async () => fetchVeHasVotedThisEpoch(client!, voterAddress as Address, tokenId as bigint),
        staleTime: 15000,
      }
    }),
  })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Contract Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">target: Voter ({config.voter})</p>
            <p className="text-sm text-muted-foreground">
              fn: vote(uint256 tokenId, address[] pools, int256[] weights) • selector 0x7ac09bf7
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoadingNFTs && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Loading managed veNFTs...</p>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!isLoadingNFTs && voteEntries.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">No managed veNFTs found in the contract.</p>
          </CardContent>
        </Card>
      )}

      {/* Vote Entries */}
      {voteEntries.map((entry, entryIndex) => {
        const hasVotedThisEpoch = votedQueries[entryIndex]?.data?.hasVotedThisEpoch ?? false
        const computedTotal = computeTotalWeight(entry.pools)
        const allAddressesValid = areAllAddressesValid(entry.pools)
        const allWeightsParsable = entry.pools.length > 0 && entry.pools.every((p) => parseWeight(p.weight) !== null)
        const totalIs100 = Number.isFinite(computedTotal) && Math.abs(computedTotal - 100) < 1e-6
        const canVoteInputs = allAddressesValid && allWeightsParsable && totalIs100
        const canVote = canVoteInputs && !hasVotedThisEpoch

        const errors: string[] = []
        if (hasVotedThisEpoch) errors.push("Already voted this epoch.")
        if (entry.pools.length === 0) errors.push("Add at least one pool.")
        if (!allAddressesValid) errors.push("All pools must be valid Ethereum addresses.")
        if (!allWeightsParsable) errors.push("All weights must be numeric, e.g. 50 or 50%.")
        if (!(Number.isFinite(computedTotal) && Math.abs(computedTotal - 100) < 1e-6))
          errors.push("Total weight must equal 100%.")

        return (
        <Card key={entry.tokenId}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CardTitle className="text-lg">veNFT tokenId</CardTitle>
                <Input
                  value={entry.tokenId}
                  onChange={(e) => {
                    const newEntries = [...voteEntries]
                    newEntries[entryIndex].tokenId = e.target.value
                    setVoteEntries(newEntries)
                  }}
                  className="w-24 font-mono text-sm"
                />
                <Badge variant={hasVotedThisEpoch ? "default" : "secondary"}>
                  {hasVotedThisEpoch ? "Voted" : "Not voted"}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-sm font-medium text-muted-foreground">
              <Label>Root Pool</Label>
              <Label>Weight</Label>
              <div></div>
            </div>

            {entry.pools.map((pool, poolIndex) => (
              <div key={poolIndex} className="grid grid-cols-3 gap-4 items-center">
                <Input
                  value={pool.address}
                  onChange={(e) => updatePool(entryIndex, poolIndex, "address", e.target.value)}
                  className="font-mono text-sm"
                />
                <Input
                  value={pool.weight}
                  onChange={(e) => updatePool(entryIndex, poolIndex, "weight", e.target.value)}
                  className="font-mono text-sm"
                />
                <div className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removePool(entryIndex, poolIndex)}
                    disabled={entry.pools.length <= 1}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={() => addPool(entryIndex)}>
                + Add pool
              </Button>
              <div className="text-sm font-medium">
                Total: {Number.isFinite(computedTotal) ? `${Number(computedTotal.toFixed(2))}%` : "—"}
              </div>
            </div>

            {!canVote && (
              <div className="text-sm text-destructive space-y-1">
                {errors.map((err, i) => (
                  <p key={i}>{err}</p>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <VoteButton
                disabled={hasVotedThisEpoch || !canVote}
                entry={entry}
                managerAddress={config.contracts.veNFTManager}
              />
            </div>
          </CardContent>
        </Card>
        )
      })}

      {/* Footer Note */}
      {voteEntries.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Showing {voteEntries.length} managed veNFT{voteEntries.length !== 1 ? "s" : ""} from the contract.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function VoteButton({
  disabled,
  entry,
  managerAddress,
}: {
  disabled: boolean
  entry: { tokenId: string; pools: { address: string; weight: string }[] }
  managerAddress?: `0x${string}`
}) {
  const { mutateAsync, isPending } = useVeNFTVote(managerAddress)

  const handleClick = async () => {
    if (disabled) return
    const tokenId = parseTokenIdToBigInt(entry.tokenId)
    if (typeof tokenId !== "bigint") return

    const poolVote = entry.pools.map((p) => p.address as `0x${string}`)
    const weights = entry.pools.map((p) => BigInt(Math.round((parseWeight(p.weight) ?? 0) * 1)))
    // weights are integer percentages; adjust here if contract expects different scale

    console.log(tokenId, poolVote, weights)

    try {
      const th = await mutateAsync({ tokenId, poolVote, weights })
      // eslint-disable-next-line no-console
      console.log("vote tx:", th)
      toast({ title: "Vote submitted", description: th })
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error("vote error", err)
      toast({ title: "Vote failed", description: err?.shortMessage ?? err?.message ?? String(err) })
    }
  }

  return (
    <Button
      variant={disabled ? "secondary" : "default"}
      disabled={disabled || isPending}
      onClick={handleClick}
    >
      {isPending ? "Voting..." : disabled ? "Voted" : "Vote"}
    </Button>
  )
}
