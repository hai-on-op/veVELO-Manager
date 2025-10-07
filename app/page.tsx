"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAccount } from "wagmi"
import { ManagerRoleBadge } from "@/components/manager-role-badge"
import { useIsApproved } from "@/hooks/use-is-approved"
import { useSuperchainRecipients } from "@/hooks/use-superchain-recipients"
import { useManagedVeNFTs } from "@/hooks/use-managed-venfts"

export default function OverviewPage() {
  const { address: connectedAddress } = useAccount()
  const managerAddress = process.env.NEXT_PUBLIC_VE_MANAGER as `0x${string}` | undefined
  const { isApproved } = useIsApproved({ managerAddress })
  const { data: superchainRecipients } = useSuperchainRecipients(managerAddress)
  const hasRecipient = (superchainRecipients?.length ?? 0) > 0
  const { data: managedVeNFTs, isLoading: loadingVeNFTs } = useManagedVeNFTs(managerAddress)
  return (
    <div className="container mx-auto px-6 py-6">
      <div className="grid gap-6">
        {/* Connection Status */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Connected EOA</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <p className="font-mono text-sm">{connectedAddress ?? "Not connected"}</p>
                <ManagerRoleBadge managerAddress={managerAddress} account={connectedAddress as `0x${string}` | undefined} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Manager Contract (target)</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-sm">{managerAddress ?? "Not set"}</p>
            </CardContent>
          </Card>
        </div>

        {/* veVELO NFTs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">veVELO NFTs (owned by Manager)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingVeNFTs && (
              <div className="text-sm text-muted-foreground">Loading...</div>
            )}
            {!loadingVeNFTs && (managedVeNFTs?.length ?? 0) === 0 && (
              <div className="text-sm text-muted-foreground">No veVELO NFTs found for manager.</div>
            )}
            {!loadingVeNFTs && managedVeNFTs && managedVeNFTs.map((id) => (
              <div key={id.toString()} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="font-medium">#{id.toString()}</span>
                  <span className="text-sm text-muted-foreground">owned by manager</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Order of Operations */}
        <Card>
          <CardHeader>
            <CardTitle>Order of Operations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 ${isApproved ? "bg-green-500" : "bg-orange-500"} rounded-full`}></div>
              <span className="text-sm">1) Approve 0.01 WETH for Superchain vote/claim (RootMessageBridge)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 ${hasRecipient ? "bg-green-500" : "bg-orange-500"} rounded-full`}></div>
              <span className="text-sm">
                2) Assign Superchain EOA recipient (RootVotingRewardsFactory.setRecipient)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-sm">3) Vote (Voter.vote)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-sm">4) Claim voting rewards (Voter.claimBribes)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-sm">5) Claim & lock rebases (RewardsDistributor.claim)</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
