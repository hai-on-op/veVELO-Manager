"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useContractConfig } from "@/hooks/use-contract-config"
import { useWithdrawVotingRewards } from "@/hooks/use-withdraw-voting-rewards"
import { useToast } from "@/hooks/use-toast"
import { isAddress, type Address } from "viem"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"

interface WithdrawalGroup {
  recipient: string
  tokens: string[]
}

export default function TransferSweepPage() {
  const { config } = useContractConfig()
  const { toast } = useToast()
  const managerAddress = config.contracts.veNFTManager

  const [withdrawalGroups, setWithdrawalGroups] = useState<WithdrawalGroup[]>([
    { recipient: "", tokens: [""] },
  ])

  const withdrawMutation = useWithdrawVotingRewards(managerAddress)

  const addWithdrawalGroup = () => {
    setWithdrawalGroups([...withdrawalGroups, { recipient: "", tokens: [""] }])
  }

  const removeWithdrawalGroup = (index: number) => {
    setWithdrawalGroups(withdrawalGroups.filter((_, i) => i !== index))
  }

  const updateRecipient = (groupIndex: number, value: string) => {
    const newGroups = [...withdrawalGroups]
    newGroups[groupIndex].recipient = value
    setWithdrawalGroups(newGroups)
  }

  const updateToken = (groupIndex: number, tokenIndex: number, value: string) => {
    const newGroups = [...withdrawalGroups]
    newGroups[groupIndex].tokens[tokenIndex] = value
    setWithdrawalGroups(newGroups)
  }

  const addTokenToGroup = (groupIndex: number) => {
    const newGroups = [...withdrawalGroups]
    newGroups[groupIndex].tokens.push("")
    setWithdrawalGroups(newGroups)
  }

  const removeTokenFromGroup = (groupIndex: number, tokenIndex: number) => {
    const newGroups = [...withdrawalGroups]
    newGroups[groupIndex].tokens = newGroups[groupIndex].tokens.filter((_, i) => i !== tokenIndex)
    setWithdrawalGroups(newGroups)
  }

  const handleWithdraw = async (groupIndex: number) => {
    const group = withdrawalGroups[groupIndex]

    if (!isAddress(group.recipient)) {
      toast({
        title: "Invalid Recipient",
        description: "Please enter a valid recipient address",
        variant: "destructive",
      })
      return
    }

    const validTokens = group.tokens.filter((t) => isAddress(t)) as Address[]

    if (validTokens.length === 0) {
      toast({
        title: "No Valid Tokens",
        description: "Please enter at least one valid token address",
        variant: "destructive",
      })
      return
    }

    try {
      const txHash = await withdrawMutation.mutateAsync({
        recipient: group.recipient as Address,
        tokens: validTokens,
      })

      toast({
        title: "Withdrawal Successful",
        description: (
          <div className="space-y-1">
            <p>Tokens withdrawn successfully!</p>
            <p className="font-mono text-xs truncate">{txHash}</p>
          </div>
        ),
      })
    } catch (error) {
      toast({
        title: "Withdrawal Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Contract Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              target: VeNFTManager • fn: withdrawVotingRewards(address _account, address[] _tokens)
            </p>
            {managerAddress && (
              <p className="text-xs font-mono text-muted-foreground">{managerAddress}</p>
            )}
            {!managerAddress && (
              <Alert variant="destructive">
                <AlertDescription>
                  Manager address not configured. Please set it in the contracts page.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Withdrawal Groups */}
      {withdrawalGroups.map((group, groupIndex) => (
        <Card key={groupIndex}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Withdrawal #{groupIndex + 1}</CardTitle>
              {withdrawalGroups.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeWithdrawalGroup(groupIndex)}
                >
                  Remove Group
                </Button>
              )}
            </div>
            <CardDescription>
              Withdraw all token balances to a single recipient
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Recipient */}
            <div className="space-y-2">
              <Label>Recipient Address</Label>
              <Input
                value={group.recipient}
                onChange={(e) => updateRecipient(groupIndex, e.target.value)}
                className="font-mono text-sm"
                placeholder="0x..."
              />
            </div>

            {/* Tokens */}
            <div className="space-y-2">
              <Label>Token Addresses</Label>
              {group.tokens.map((token, tokenIndex) => (
                <div key={tokenIndex} className="flex gap-2">
                  <Input
                    value={token}
                    onChange={(e) => updateToken(groupIndex, tokenIndex, e.target.value)}
                    className="font-mono text-sm flex-1"
                    placeholder="0x..."
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeTokenFromGroup(groupIndex, tokenIndex)}
                    disabled={group.tokens.length === 1}
                  >
                    Remove
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addTokenToGroup(groupIndex)}
                className="w-full"
              >
                + Add Token
              </Button>
            </div>

            {/* Execute Button */}
            <div className="pt-2">
              <Button
                onClick={() => handleWithdraw(groupIndex)}
                disabled={withdrawMutation.isPending || !managerAddress}
                className="w-full"
              >
                {withdrawMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Withdrawing...
                  </>
                ) : (
                  "Withdraw Tokens"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Add Group Button */}
      <Card>
        <CardContent className="pt-6">
          <Button variant="outline" onClick={addWithdrawalGroup} className="w-full">
            + Add Withdrawal Group
          </Button>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            Note: The withdrawVotingRewards function withdraws the entire balance of each token to
            the specified recipient. You can withdraw multiple tokens to the same recipient in a
            single transaction.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
