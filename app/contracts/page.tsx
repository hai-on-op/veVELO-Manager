"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useContractConfig } from "@/hooks/use-contract-config"
import { useManagerContracts } from "@/hooks/use-manager-contracts"

export default function ContractsPage() {
  const { config, isDefault } = useContractConfig()
  const {
    veNFT,
    voter,
    rewardsDistributor,
    rootVotingRewardsFactory,
    rootMessageBridge,
    weth,
    secondaryManager,
    tertiaryManager,
    managerAddress,
  } = useManagerContracts()

  const contracts = [
    {
      name: "VeNFT Manager",
      address: managerAddress || "Not configured",
    },
    {
      name: "VE NFT",
      address: veNFT || "Loading...",
    },
    {
      name: "Voter",
      address: voter || "Loading...",
    },
    {
      name: "Rewards Distributor",
      address: rewardsDistributor || "Loading...",
    },
    {
      name: "Root Voting Rewards Factory",
      address: rootVotingRewardsFactory || "Loading...",
    },
    {
      name: "Root Message Bridge",
      address: rootMessageBridge || "Loading...",
    },
    {
      name: "WETH",
      address: weth || "Loading...",
    },
    {
      name: "Secondary Manager",
      address: secondaryManager || "Loading...",
    },
    {
      name: "Tertiary Manager",
      address: tertiaryManager || "Loading...",
    },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Contract Cheat Sheet
                {isDefault && <Badge variant="secondary">Default</Badge>}
              </CardTitle>
              <p className="text-sm text-muted-foreground">Addresses & selectors ({config.network})</p>
            </div>
            {/* <Button variant="outline" size="sm" onClick={() => setShowSetup(true)}>
              <Settings className="h-4 w-4 mr-2" />
              Setup
            </Button> */}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {contracts.map((contract) => (
            <div key={contract.name} className="flex items-center justify-between py-2 border-b last:border-0">
              <h3 className="font-semibold">{contract.name}</h3>
              <span className="font-mono text-sm text-muted-foreground">{contract.address}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* <ContractSetupModal open={showSetup} onOpenChange={setShowSetup} /> */}
    </div>
  )
}
