"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useIsApproved } from "@/hooks/use-is-approved"
import { useApproveSuperchainAllowance } from "@/hooks/use-approve-superchain"

export default function SuperchainSetupPage() {
  const [chainId, setChainId] = useState("123")
  const [recipientAddress, setRecipientAddress] = useState("0xEOArecipient")
  const managerAddress = process.env.NEXT_PUBLIC_VE_MANAGER as `0x${string}` | undefined
  const { isApproved, rootMessageBridge, weth } = useIsApproved({ managerAddress })
  const approveMutation = useApproveSuperchainAllowance(managerAddress)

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
            <p className="text-sm font-mono">target: RootMessageBridge ({rootMessageBridge ?? "loading..."})</p>
            <p className="text-sm font-mono">token: WETH ({weth ?? "loading..."})</p>
            <p className="text-sm font-mono">action: ERC20(WETH).approve(bridge, 0.01e18)</p>
          </div>

          <div className="flex items-center justify-between">
            <div />
            {isApproved ? (
              <div className="flex items-center gap-2 text-green-600">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm">Approved</span>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button onClick={() => approveMutation.mutate()} disabled={approveMutation.isPending}>
                  {approveMutation.isPending ? "Approving..." : "Approve"}
                </Button>
              </div>
            )}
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
