"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

interface RebaseEntry {
  tokenId: string
  power: string
  rebase: string
  status: "claimed" | "unclaimed"
}

export default function ClaimRebasesPage() {
  const [rebaseEntries, setRebaseEntries] = useState<RebaseEntry[]>([
    {
      tokenId: "#12345",
      power: "500k",
      rebase: "200",
      status: "claimed",
    },
    {
      tokenId: "#67890",
      power: "500k",
      rebase: "200",
      status: "unclaimed",
    },
    {
      tokenId: "#54321",
      power: "500k",
      rebase: "200",
      status: "unclaimed",
    },
  ])

  const totalRebase = rebaseEntries.reduce((sum, entry) => sum + Number.parseInt(entry.rebase), 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Contract Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              target: RewardsDistributor (0x9D4736EC60715e71aFe72973f7885DCBC21EA99b)
            </p>
            <p className="text-sm text-muted-foreground">fn: claim(uint256 tokenId) • selector 0x379607f5</p>
          </div>
        </CardContent>
      </Card>

      {/* Rebase Entries */}
      <Card>
        <CardHeader>
          <div className="grid grid-cols-4 gap-4 text-sm font-medium text-muted-foreground">
            <div>veNFT tokenId</div>
            <div>Power</div>
            <div>Rebase</div>
            <div></div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {rebaseEntries.map((entry, index) => (
            <div key={entry.tokenId} className="grid grid-cols-4 gap-4 items-center">
              <Input
                value={entry.tokenId}
                onChange={(e) => {
                  const newEntries = [...rebaseEntries]
                  newEntries[index].tokenId = e.target.value
                  setRebaseEntries(newEntries)
                }}
                className="font-mono text-sm"
              />
              <Input
                value={entry.power}
                onChange={(e) => {
                  const newEntries = [...rebaseEntries]
                  newEntries[index].power = e.target.value
                  setRebaseEntries(newEntries)
                }}
                className="font-mono text-sm"
              />
              <Input
                value={entry.rebase}
                onChange={(e) => {
                  const newEntries = [...rebaseEntries]
                  newEntries[index].rebase = e.target.value
                  setRebaseEntries(newEntries)
                }}
                className="font-mono text-sm"
              />
              <div className="flex items-center gap-2">
                <Badge variant={entry.status === "claimed" ? "secondary" : "default"}>
                  {entry.status === "claimed" ? "Claimed" : "Claim & Lock"}
                </Badge>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="text-sm font-medium">Total: {totalRebase}</div>
            <div></div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            Populate full list of veNFTs + rebases held in the Manager. If Manager batches, have a single 'Claim & Lock'
            button.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
