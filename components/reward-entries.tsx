"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useVeNFTSugarById } from "@/hooks/use-venft-sugar"
import { useRewardsWithPools } from "@/hooks/use-rewards-with-pools"

type RewardEntry = {
  tokenId: string
  bribeContracts: string
  status: "claimed" | "unclaimed"
}

export default function RewardEntries({
  sugarAddress,
  managedTokenIds,
}: {
  sugarAddress?: `0x${string}`
  managedTokenIds?: readonly bigint[] | null
}) {
  const [rewardEntries, setRewardEntries] = useState<RewardEntry[]>([])

  // Keep reward entries in sync with the set of veNFTs held by the manager.
  useEffect(() => {
    if (!managedTokenIds) return
    setRewardEntries((prev) => {
      const next: RewardEntry[] = managedTokenIds.map((id) => {
        const tokenIdStr = `#${id.toString()}`
        const existing = prev.find((e) => e.tokenId === tokenIdStr)
        return (
          existing ?? {
              tokenId: tokenIdStr,
              bribeContracts: "",
              status: "unclaimed",
            }
        )
      })
      return next
    })
  }, [managedTokenIds])

  return (
    <>
      {rewardEntries.map((entry, index) => (
        <Card key={entry.tokenId}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CardTitle className="text-lg">veNFT tokenId</CardTitle>
                <Input
                  value={entry.tokenId}
                  onChange={(e) => {
                    const newEntries = [...rewardEntries]
                    newEntries[index].tokenId = e.target.value
                    setRewardEntries(newEntries)
                  }}
                  className="w-24 font-mono text-sm"
                />
              </div>
              <Badge variant={entry.status === "claimed" ? "secondary" : "default"}>
                {entry.status === "claimed" ? "Claimed" : "Unclaimed"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Log sugar data for this veNFT */}
            <VeNFTSugarLogger sugarAddress={sugarAddress} tokenIdDisplay={entry.tokenId} />
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Bribe contracts & tokens</label>
              <Textarea
                value={entry.bribeContracts}
                onChange={(e) => {
                  const newEntries = [...rewardEntries]
                  newEntries[index].bribeContracts = e.target.value
                  setRewardEntries(newEntries)
                }}
                className="font-mono text-sm min-h-[100px]"
                rows={4}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <LoggerButton tokenIdDisplay={entry.tokenId} />
              <div className="flex justify-end">
                <Button
                  variant={entry.status === "claimed" ? "secondary" : "default"}
                  disabled={entry.status === "claimed"}
                >
                  {entry.status === "claimed" ? "Claimed" : "Claim"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  )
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

function VeNFTSugarLogger({
  sugarAddress,
  tokenIdDisplay,
}: {
  sugarAddress?: `0x${string}`
  tokenIdDisplay: string
}) {
  const id = parseTokenIdToBigInt(tokenIdDisplay)
  const { data } = useVeNFTSugarById(sugarAddress, id)

  useEffect(() => {
    if (typeof id === "bigint" && data) {
      // eslint-disable-next-line no-console
      console.log("veNFT sugar data", `#${id.toString()}`, data)
    }
  }, [id, data])

  return null
}

function LoggerButton({ tokenIdDisplay }: { tokenIdDisplay: string }) {
  const id = parseTokenIdToBigInt(tokenIdDisplay)
  const { mutateAsync, isPending } = useRewardsWithPools()

  return (
    <Button
      variant="outline"
      disabled={typeof id !== "bigint" || isPending}
      onClick={async () => {
        if (typeof id !== "bigint") return
        try {
          const result = await mutateAsync({ veNftId: id })
          // Structured console output matching the SDK example's spirit
          // eslint-disable-next-line no-console
          console.log(`\n🔍 Rewards with pool details for veNFT #${id.toString()}\n`)
          // eslint-disable-next-line no-console
          console.log(`Total Rewards: ${result.metadata.totalRewards}`)
          // eslint-disable-next-line no-console
          console.log("Chains with rewards:")
          result.chainResults
            .filter((c) => c.success && (c.totalRewards || 0) > 0)
            .forEach((chain) => {
              // eslint-disable-next-line no-console
              console.log(`\n  📍 ${chain.chainName}: ${chain.totalRewards} rewards`)
              if ((chain.rewards?.length || 0) > 0) {
                const reward = chain.rewards![0]
                if (reward.poolDetails) {
                  // eslint-disable-next-line no-console
                  console.log(`     Pool: ${reward.poolDetails.symbol}`)
                  // eslint-disable-next-line no-console
                  console.log(`     Type: ${reward.poolDetails.type}`)
                  // eslint-disable-next-line no-console
                  console.log(`     Token0: ${reward.poolDetails.token0.address}`)
                  // eslint-disable-next-line no-console
                  console.log(`     Token1: ${reward.poolDetails.token1.address}`)
                  // eslint-disable-next-line no-console
                  console.log(`     Reserve0: ${reward.poolDetails.token0.reserve}`)
                  // eslint-disable-next-line no-console
                  console.log(`     Reserve1: ${reward.poolDetails.token1.reserve}`)
                }
              }
            })

          // Simple aggregation examples
          const allRewardsFlat = result.chainResults
            .filter((c) => c.success)
            .flatMap((c) => c.rewards || [])
            .filter((r) => r.poolDetails)

          const countsByType = allRewardsFlat.reduce<Record<string, number>>((acc, r) => {
            const t = r.poolDetails!.type
            acc[t] = (acc[t] || 0) + 1
            return acc
          }, {})
          // eslint-disable-next-line no-console
          console.log("\nPool type counts:", countsByType)
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error("Failed to fetch rewards with pools:", err)
        }
      }}
    >
      {isPending ? "Loading..." : "Log token data"}
    </Button>
  )
}


