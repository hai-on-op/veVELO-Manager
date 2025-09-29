"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useContractConfig } from "@/hooks/use-contract-config"

export default function TransactionBuilderPage() {
  const { config } = useContractConfig()
  const [target, setTarget] = useState("")
  const [functionName, setFunctionName] = useState("vote / claimBribes / claim / setRecipient / approve / sweep")
  const [selector, setSelector] = useState("0x7ac09bf7 (example)")
  const [args, setArgs] = useState("0x...")
  const [humanReadable, setHumanReadable] = useState(
    "vote( tokenId=12345, pools=[0xPoolA,0xPoolB], weights=[+6000,-2000] )",
  )
  const [gasEstimate, setGasEstimate] = useState("~ 210k")

  const contractOptions = [
    { name: "Voter", address: config.voter },
    { name: "RewardsDistributor", address: config.rewardsDistributor },
    { name: "RootVotingRewardsFactory", address: config.rootVotingRewardsFactory },
    { name: "RootMessageBridge", address: config.rootMessageBridge },
  ]

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Transaction Builder</CardTitle>
              <p className="text-sm text-muted-foreground">
                Preview targets, calldata, gas, and submit via EOA → Manager
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Contract Selector Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="contract-select">Contract</Label>
                <Select onValueChange={setTarget}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a contract" />
                  </SelectTrigger>
                  <SelectContent>
                    {contractOptions.map((contract) => (
                      <SelectItem key={contract.name} value={contract.address}>
                        <div className="flex flex-col">
                          <span className="font-medium">{contract.name}</span>
                          <span className="text-xs text-muted-foreground font-mono">{contract.address}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Target */}
              <div className="space-y-2">
                <Label htmlFor="target">Target</Label>
                <Input
                  id="target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="font-mono text-sm"
                  placeholder="Contract address will appear here"
                />
              </div>

              {/* Function */}
              <div className="space-y-2">
                <Label htmlFor="function">Function</Label>
                <Input
                  id="function"
                  value={functionName}
                  onChange={(e) => setFunctionName(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>

              {/* Selector and Args */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="selector">Selector</Label>
                  <Input
                    id="selector"
                    value={selector}
                    onChange={(e) => setSelector(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="args">Args (encoded)</Label>
                  <Textarea
                    id="args"
                    value={args}
                    onChange={(e) => setArgs(e.target.value)}
                    className="font-mono text-sm min-h-[100px]"
                    rows={4}
                  />
                </div>
              </div>

              {/* Human Readable */}
              <div className="space-y-2">
                <Label htmlFor="human-readable">Human Readable</Label>
                <Textarea
                  id="human-readable"
                  value={humanReadable}
                  onChange={(e) => setHumanReadable(e.target.value)}
                  className="font-mono text-sm bg-muted/50"
                  rows={3}
                />
              </div>

              {/* Gas Estimate */}
              <div className="space-y-2">
                <Label htmlFor="gas-estimate">Gas Estimate</Label>
                <Input
                  id="gas-estimate"
                  value={gasEstimate}
                  onChange={(e) => setGasEstimate(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>

              {/* Safe Compatible Note */}
              <div className="p-4 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Consider Safe-compatible batch export (create calldata bundle for multisig if needed).
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <Button size="lg" className="px-8">
                  Submit Tx
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
