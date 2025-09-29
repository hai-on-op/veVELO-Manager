import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function OverviewPage() {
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
              <p className="font-mono text-sm">0xE0A...ABCD</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Manager Contract (target)</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-sm">0x7F4735237c41F785A7d1A5e3BCFa3D4A3</p>
            </CardContent>
          </Card>
        </div>

        {/* veVELO NFTs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">veVELO NFTs (owned by Manager)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="font-medium">#12345</span>
                <span className="text-sm text-muted-foreground">
                  lock: 4y • auto-max • power: 500k • eligible: voting, bribes, rebases
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span className="font-medium">#67890</span>
                <span className="text-sm text-muted-foreground">
                  lock: 4y • auto-max • power: 500k • eligible: voting, bribes, rebases
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order of Operations */}
        <Card>
          <CardHeader>
            <CardTitle>Order of Operations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm">1) Approve 0.01 WETH for Superchain vote/claim (RootMessageBridge)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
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
