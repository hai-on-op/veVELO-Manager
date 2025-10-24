"use client"

import { useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useManagedVeNFTs } from "@/hooks/use-managed-venfts"
import { useContractConfig } from "@/hooks/use-contract-config"
import { ManualBribeClaimForm } from "@/components/manual-claim-bribes"
import { RewardsByAddressTester } from "@/components/rewards-tester"
import { RewardsListTester } from "@/components/rewards-list-tester"
import RewardEntries from "@/components/reward-entries"

export default function ClaimRewardsPage() {
  const { config } = useContractConfig()
  const managerAddress = config.contracts.veNFTManager
  const { data: managedTokenIds } = useManagedVeNFTs(managerAddress)
  const sugarAddress = (process.env.NEXT_PUBLIC_VE_SUGAR as `0x${string}` | undefined) ??
    ("0xFE0a44d356a9F52c9F1bE0ba0f0877d986438c9C" as `0x${string}`)

  // Keep reward entries in sync with the set of veNFTs held by the manager.
  useEffect(() => {
    // previously kept local state here; now handled inside RewardEntries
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
      <RewardEntries managerAddress={managerAddress} sugarAddress={sugarAddress} managedTokenIds={managedTokenIds ?? undefined} />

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

// veNFT sugar logging moved into RewardEntries component

