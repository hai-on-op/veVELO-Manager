"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useManagedVeNFTs } from "@/hooks/use-managed-venfts"
import { useContractConfig } from "@/hooks/use-contract-config"
import { useVeNFTSugarById } from "@/hooks/use-venft-sugar"
import { isAddress } from "viem"
import { ManualBribeClaimForm } from "@/components/manual-claim-bribes"
import { RewardsByAddressTester } from "@/components/rewards-tester"
import { RewardsListTester } from "@/components/rewards-list-tester"

interface RewardEntry {
  tokenId: string
  bribeContracts: string
  status: "claimed" | "unclaimed"
}

export default function ClaimRewardsPage() {
  const { config } = useContractConfig()
  const managerAddress = config.contracts.veNFTManager
  const { data: managedTokenIds } = useManagedVeNFTs(managerAddress)
  const sugarAddress = (process.env.NEXT_PUBLIC_VE_SUGAR as `0x${string}` | undefined) ??
    ("0xFE0a44d356a9F52c9F1bE0ba0f0877d986438c9C" as `0x${string}`)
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Manual ClaimBribes */}
      <ManualBribeClaimForm managerAddress={managerAddress} />

      {/* Rewards Tester */}
      <RewardsByAddressTester />

      {/* Rewards List Tester */}
      <RewardsListTester />

      {/* Contract Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">target: Voter ({config.voter})</p>
            <p className="text-sm text-muted-foreground">
              fn: claimBribes(address[] bribeContracts, address[][] tokens, uint256 tokenId) • selector 0x7715ee75
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Reward Entries */}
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

            <div className="flex justify-end">
              <Button
                variant={entry.status === "claimed" ? "secondary" : "default"}
                disabled={entry.status === "claimed"}
              >
                {entry.status === "claimed" ? "Claimed" : "Claim"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Footer Note */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            Populate full list of veNFTs held by the Manager and generate the arrays to claim the rewards.
          </p>
        </CardContent>
      </Card>
    </div>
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

