"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function SuperchainSetupPage() {
  const [approvalStatus, setApprovalStatus] = useState<"approved" | "pending">("pending")
  const [chainId, setChainId] = useState("123")
  const [recipientAddress, setRecipientAddress] = useState("0xEOArecipient")

  const handleApprove = () => {
    setApprovalStatus("approved")
  }

  const addNetwork = () => {
    // Add network functionality
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* WETH Approval Section */}
      <Card>
        <CardHeader>
          <CardTitle>Approve 0.01 WETH for bridge ops</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg space-y-2">
            <p className="text-sm font-mono">target: RootMessageBridge (0x278761576f45472bdd721eaca1937ce159c011)</p>
            <p className="text-sm font-mono">action: ERC20(WETH).approve(bridge, 0.01e18)</p>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">If WETH already approved, display green confirmation.</p>
            <div className="flex gap-2">
              <Button
                variant={approvalStatus === "approved" ? "secondary" : "default"}
                onClick={handleApprove}
                disabled={approvalStatus === "approved"}
              >
                {approvalStatus === "approved" ? "Approved" : "Approve"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assign Superchain EOA Recipient */}
      <Card>
        <CardHeader>
          <CardTitle>Assign Superchain EOA recipient</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg space-y-2">
            <p className="text-sm font-mono">target: RootVotingRewardsFactory (0x7dc9fd82f91B36f16A89f4Fb2F)</p>
            <p className="text-sm font-mono">
              fn: setRecipient(bytes32 chainId, address recipient) • selector 0xdd6e7b0c
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="chainId">Chain ID / Network</Label>
              <Input
                id="chainId"
                value={chainId}
                onChange={(e) => setChainId(e.target.value)}
                className="font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipient">Recipient EOA</Label>
              <Input
                id="recipient"
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                className="font-mono text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={addNetwork}>
              + Add network
            </Button>
            <Button>Set Recipient</Button>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            Populate full list of supported networks on Velodrome, with ability to add custom network.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
