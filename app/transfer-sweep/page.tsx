"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface TransferEntry {
  token: string
  recipient: string
  amount: string
}

export default function TransferSweepPage() {
  const [transferEntries, setTransferEntries] = useState<TransferEntry[]>([
    { token: "ERC20 address", recipient: "EOA address", amount: "max / custom" },
    { token: "ERC20 address", recipient: "EOA address", amount: "max / custom" },
    { token: "ERC20 address", recipient: "EOA address", amount: "max / custom" },
  ])

  const addTransferEntry = () => {
    setTransferEntries([
      ...transferEntries,
      { token: "ERC20 address", recipient: "EOA address", amount: "max / custom" },
    ])
  }

  const removeTransferEntry = (index: number) => {
    setTransferEntries(transferEntries.filter((_, i) => i !== index))
  }

  const updateTransferEntry = (index: number, field: keyof TransferEntry, value: string) => {
    const newEntries = [...transferEntries]
    newEntries[index][field] = value
    setTransferEntries(newEntries)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Contract Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              target: Manager (custom) • fn: sweep(address token, address to, uint256 amount)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Transfer Entries */}
      <Card>
        <CardHeader>
          <div className="grid grid-cols-4 gap-4 text-sm font-medium text-muted-foreground">
            <Label>Token</Label>
            <Label>Recipient</Label>
            <Label>Amount</Label>
            <div></div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {transferEntries.map((entry, index) => (
            <div key={index} className="grid grid-cols-4 gap-4 items-center">
              <Input
                value={entry.token}
                onChange={(e) => updateTransferEntry(index, "token", e.target.value)}
                className="font-mono text-sm"
                placeholder="ERC20 address"
              />
              <Input
                value={entry.recipient}
                onChange={(e) => updateTransferEntry(index, "recipient", e.target.value)}
                className="font-mono text-sm"
                placeholder="EOA address"
              />
              <Input
                value={entry.amount}
                onChange={(e) => updateTransferEntry(index, "amount", e.target.value)}
                className="font-mono text-sm"
                placeholder="max / custom"
              />
              <Button variant="ghost" size="sm" onClick={() => removeTransferEntry(index)}>
                - Remove
              </Button>
            </div>
          ))}

          <div className="flex justify-between items-center pt-4">
            <Button variant="ghost" size="sm" onClick={addTransferEntry}>
              + Add transfer
            </Button>
            <Button size="default">Transfer</Button>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            Populate list of all ERC20s and amounts held by Manager and generate array to transfer. If auto-sweep
            enabled on Manager, show status and last run timestamp.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
