"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useContractConfig, type ContractConfig } from "@/hooks/use-contract-config"

interface ContractSetupModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ContractSetupModal({ open, onOpenChange }: ContractSetupModalProps) {
  const { config, updateConfig, resetConfig, isDefault } = useContractConfig()
  const [tempConfig, setTempConfig] = useState<ContractConfig>(config)

  const handleSave = () => {
    updateConfig(tempConfig)
    onOpenChange(false)
  }

  const handleReset = () => {
    resetConfig()
    setTempConfig(config)
  }

  const updateTempConfig = (field: keyof ContractConfig, value: string) => {
    setTempConfig((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Contract Setup
            {isDefault && <Badge variant="secondary">Default</Badge>}
          </DialogTitle>
          <DialogDescription>
            Configure contract addresses for your network. These will be used across all operations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Network */}
          <div className="space-y-2">
            <Label htmlFor="network">Network</Label>
            <Input
              id="network"
              value={tempConfig.network}
              onChange={(e) => updateTempConfig("network", e.target.value)}
              placeholder="OP Mainnet"
            />
          </div>

          {/* Contract Addresses */}
          <div className="space-y-4">
            <h3 className="font-medium">Contract Addresses</h3>

            <div className="space-y-2">
              <Label htmlFor="voter">Voter</Label>
              <Input
                id="voter"
                value={tempConfig.voter}
                onChange={(e) => updateTempConfig("voter", e.target.value)}
                className="font-mono text-sm"
                placeholder="0x..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rewardsDistributor">Rewards Distributor</Label>
              <Input
                id="rewardsDistributor"
                value={tempConfig.rewardsDistributor}
                onChange={(e) => updateTempConfig("rewardsDistributor", e.target.value)}
                className="font-mono text-sm"
                placeholder="0x..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rootVotingRewardsFactory">Root Voting Rewards Factory</Label>
              <Input
                id="rootVotingRewardsFactory"
                value={tempConfig.rootVotingRewardsFactory}
                onChange={(e) => updateTempConfig("rootVotingRewardsFactory", e.target.value)}
                className="font-mono text-sm"
                placeholder="0x..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rootMessageBridge">Root Message Bridge</Label>
              <Input
                id="rootMessageBridge"
                value={tempConfig.rootMessageBridge}
                onChange={(e) => updateTempConfig("rootMessageBridge", e.target.value)}
                className="font-mono text-sm"
                placeholder="0x..."
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t">
            <Button variant="outline" onClick={handleReset}>
              Reset to Default
            </Button>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Save Configuration</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
