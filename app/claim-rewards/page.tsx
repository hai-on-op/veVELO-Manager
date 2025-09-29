"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

interface RewardEntry {
  tokenId: string
  bribeContracts: string
  status: "claimed" | "unclaimed"
}

export default function ClaimRewardsPage() {
  const [rewardEntries, setRewardEntries] = useState<RewardEntry[]>([
    {
      tokenId: "#12345",
      bribeContracts: "[0xBribeA..., [WETH, AERO]]; [0xBribeB..., [VELO]]; ...",
      status: "claimed",
    },
    {
      tokenId: "#67890",
      bribeContracts: "[0xBribeA..., [WETH, AERO]]; [0xBribeB..., [VELO]]; ...",
      status: "unclaimed",
    },
  ])

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Contract Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">target: Voter (0x41C914ee0c7E1A5edCD0295623e6dC557B5aBf3C)</p>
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
