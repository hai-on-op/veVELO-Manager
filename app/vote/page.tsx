"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useContractConfig } from "@/hooks/use-contract-config"

interface VoteEntry {
  tokenId: string
  pools: { address: string; weight: string }[]
  totalWeight: number
  status: "voted" | "not-voted"
}

export default function VotePage() {
  const { config } = useContractConfig()
  const [voteEntries, setVoteEntries] = useState<VoteEntry[]>([
    {
      tokenId: "#12345",
      pools: [
        { address: "0xPoolA", weight: "50%" },
        { address: "0xPoolB", weight: "50%" },
      ],
      totalWeight: 100,
      status: "voted",
    },
    {
      tokenId: "#67890",
      pools: [{ address: "0xPoolA", weight: "100%" }],
      totalWeight: 100,
      status: "not-voted",
    },
  ])

  const addPool = (entryIndex: number) => {
    const newEntries = [...voteEntries]
    newEntries[entryIndex].pools.push({ address: "0xPool", weight: "0%" })
    setVoteEntries(newEntries)
  }

  const updatePool = (entryIndex: number, poolIndex: number, field: "address" | "weight", value: string) => {
    const newEntries = [...voteEntries]
    newEntries[entryIndex].pools[poolIndex][field] = value
    setVoteEntries(newEntries)
  }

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

      {/* Vote Entries */}
      {voteEntries.map((entry, entryIndex) => (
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
                <Badge variant={entry.status === "voted" ? "default" : "secondary"}>
                  {entry.status === "voted" ? "Voted" : "Not voted"}
                </Badge>
              </div>
            </div>
            {entry.tokenId === "#12345" && (
              <p className="text-sm text-muted-foreground">lock: 4y • auto-max • power: 500k</p>
            )}
            {entry.tokenId === "#67890" && (
              <p className="text-sm text-muted-foreground">lock: 4y • auto-max • power: 500k</p>
            )}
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
                <div></div>
              </div>
            ))}

            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={() => addPool(entryIndex)}>
                + Add pool
              </Button>
              <div className="text-sm font-medium">Total: {entry.totalWeight}%</div>
            </div>

            <div className="flex justify-end">
              <Button variant={entry.status === "voted" ? "secondary" : "default"} disabled={entry.status === "voted"}>
                {entry.status === "voted" ? "Voted" : "Vote"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Footer Note */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Populate full list of all veNFTs held in the contract.</p>
        </CardContent>
      </Card>
    </div>
  )
}
