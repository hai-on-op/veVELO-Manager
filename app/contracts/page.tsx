"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Settings } from "lucide-react"
import { useContractConfig } from "@/hooks/use-contract-config"
import { ContractSetupModal } from "@/components/contract-setup-modal"

export default function ContractsPage() {
  const { config, isDefault } = useContractConfig()
  const [showSetup, setShowSetup] = useState(false)

  const contracts = [
    {
      name: "Voter",
      address: config.voter,
      functions: [
        { name: "vote(uint256,address[],int256[])", selector: "0x7ac09bf7" },
        { name: "claimBribes(address[],address[][],uint256)", selector: "0x7715ee75" },
      ],
    },
    {
      name: "RewardsDistributor",
      address: config.rewardsDistributor,
      functions: [{ name: "claim(uint256)", selector: "0x379607f5" }],
    },
    {
      name: "RootVotingRewardsFactory",
      address: config.rootVotingRewardsFactory,
      functions: [{ name: "setRecipient(bytes32,address)", selector: "0xdd6e7b0c" }],
    },
    {
      name: "RootMessageBridge",
      address: config.rootMessageBridge,
      functions: [{ name: "approve(WETH, 0.01e18)", selector: "standard ERC20 approve" }],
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
            <Button variant="outline" size="sm" onClick={() => setShowSetup(true)}>
              <Settings className="h-4 w-4 mr-2" />
              Setup
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {contracts.map((contract) => (
            <div key={contract.name} className="space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{contract.name}</h3>
                <span className="font-mono text-sm text-muted-foreground">{contract.address}</span>
              </div>
              <div className="ml-4 space-y-2">
                {contract.functions.map((func, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">•</span>
                    <span className="font-mono">{func.name}</span>
                    <span className="text-muted-foreground">............</span>
                    <span className="font-mono text-muted-foreground">{func.selector}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <ContractSetupModal open={showSetup} onOpenChange={setShowSetup} />
    </div>
  )
}
