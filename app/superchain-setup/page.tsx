"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useIsApproved } from "@/hooks/use-is-approved"
import { useApproveSuperchainAllowance } from "@/hooks/use-approve-superchain"
import { useSuperchainRecipients } from "@/hooks/use-superchain-recipients"
import { useSetSuperchainRecipient } from "@/hooks/use-set-superchain-recipient"
import { useOwnedVeNFTs } from "@/hooks/use-owned-venfts"
import { useVeNFTApproval } from "@/hooks/use-venft-approval"
import { useDepositVeNFTs } from "@/hooks/use-deposit-venfts"

export default function SuperchainSetupPage() {
  // Add-new row state
  const [newChainId, setNewChainId] = useState("")
  const [newRecipient, setNewRecipient] = useState("")
  const [addMode, setAddMode] = useState(false)
  // Edit-existing row state
  const [editingChainId, setEditingChainId] = useState<string | null>(null)
  const [editingRecipient, setEditingRecipient] = useState("")
  const managerAddress = process.env.NEXT_PUBLIC_VE_MANAGER as `0x${string}` | undefined
  const { isApproved, rootMessageBridge, weth } = useIsApproved({ managerAddress })
  const approveMutation = useApproveSuperchainAllowance(managerAddress)
  const { data: superchainRecipients } = useSuperchainRecipients(managerAddress)
  const setRecipientMutation = useSetSuperchainRecipient(managerAddress)
  const { data: ownedVeNFTs } = useOwnedVeNFTs(managerAddress)
  const { isApprovedForAll, approving, approveAll } = useVeNFTApproval(managerAddress)
  const depositMutation = useDepositVeNFTs(managerAddress)
  const [selectedIds, setSelectedIds] = useState<bigint[]>([])

  const toggleSelect = (id: bigint) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const onDeposit = async () => {
    if (selectedIds.length === 0) return
    await depositMutation.mutateAsync({ tokenIds: selectedIds })
    setSelectedIds([])
  }

  const startAddNetwork = () => {
    setAddMode(true)
    setNewChainId("")
    setNewRecipient("")
  }

  const cancelAddNetwork = () => {
    setAddMode(false)
    setNewChainId("")
    setNewRecipient("")
  }

  const onSetNew = async () => {
    if (!newChainId || !newRecipient) return
    await setRecipientMutation.mutateAsync({ chainId: newChainId, recipient: newRecipient as `0x${string}` })
    cancelAddNetwork()
  }

  const startEdit = (chainId: string, currentRecipient: `0x${string}`) => {
    setEditingChainId(chainId)
    setEditingRecipient(currentRecipient)
  }

  const cancelEdit = () => {
    setEditingChainId(null)
    setEditingRecipient("")
  }

  const onSetEdit = async () => {
    if (!editingChainId || !editingRecipient) return
    await setRecipientMutation.mutateAsync({ chainId: editingChainId, recipient: editingRecipient as `0x${string}` })
    cancelEdit()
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
            <p className="text-sm font-mono">target: VeNFTManager ({managerAddress ?? "loading..."})</p>
            <p className="text-sm font-mono">
              fn: setSuperchainRecipient(uint256 chainId, address recipient)
            </p>
            <div className="pt-2 space-y-2">
              <p className="text-xs text-muted-foreground">Current assignments:</p>
              {(!superchainRecipients || superchainRecipients.length === 0) && (
                <p className="text-sm text-muted-foreground">No assignments yet.</p>
              )}
              <div className="space-y-2">
                {superchainRecipients && superchainRecipients.map((entry) => (
                  <div key={entry.chainId} className="flex items-center gap-3">
                    <div className="text-sm font-mono flex-1">
                      chainId {entry.chainId} → {editingChainId === entry.chainId ? (
                        <span className="inline-flex items-center gap-2">
                          <Input
                            value={editingRecipient}
                            onChange={(e) => setEditingRecipient(e.target.value)}
                            className="font-mono text-xs w-[360px]"
                          />
                        </span>
                      ) : (
                        <span>{entry.recipientEOA}</span>
                      )}
                    </div>
                    {editingChainId === entry.chainId ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={cancelEdit}
                          disabled={setRecipientMutation.isPending}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={onSetEdit}
                          disabled={setRecipientMutation.isPending || !editingRecipient}
                        >
                          {setRecipientMutation.isPending ? "Setting..." : "Set"}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => startEdit(entry.chainId, entry.recipientEOA)}
                      >
                        Change
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            {!addMode ? (
              <Button variant="ghost" size="sm" onClick={startAddNetwork}>
                + Add network
              </Button>
            ) : (
              <div className="w-full flex flex-col gap-2">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="newChainId">Chain ID / Network</Label>
                    <Input
                      id="newChainId"
                      value={newChainId}
                      onChange={(e) => setNewChainId(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newRecipient">Recipient EOA</Label>
                    <Input
                      id="newRecipient"
                      value={newRecipient}
                      onChange={(e) => setNewRecipient(e.target.value)}
                      className="font-mono text-sm"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={cancelAddNetwork} disabled={setRecipientMutation.isPending}>
                    Cancel
                  </Button>
                  <Button size="sm" onClick={onSetNew} disabled={setRecipientMutation.isPending || !newChainId || !newRecipient}>
                    {setRecipientMutation.isPending ? "Setting..." : "Set"}
                  </Button>
                </div>
              </div>
            )}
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

      {/* Deposit veNFTs */}
      <Card>
        <CardHeader>
          <CardTitle>Deposit veNFTs into Manager</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg space-y-2">
            <p className="text-sm font-mono">target: VeNFTManager ({managerAddress ?? "loading..."})</p>
            <p className="text-sm font-mono">fn: depositVeNFTs(uint256[] tokenIds)</p>
            <p className="text-xs text-muted-foreground">Your veNFTs:</p>
            <div className="flex flex-wrap gap-2">
              {(ownedVeNFTs ?? []).map((id) => (
                <button
                  key={id.toString()}
                  onClick={() => toggleSelect(id)}
                  className={`px-2 py-1 rounded border text-sm font-mono ${selectedIds.includes(id) ? "bg-primary text-primary-foreground" : "bg-background"}`}
                >
                  #{id.toString()}
                </button>
              ))}
              {(ownedVeNFTs?.length ?? 0) === 0 && (
                <span className="text-sm text-muted-foreground">No veNFTs in your wallet.</span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm">
              {isApprovedForAll ? (
                <span className="text-green-600">Approved for manager</span>
              ) : (
                <span className="text-orange-600">Approval required</span>
              )}
            </div>
            <div className="flex gap-2">
              {!isApprovedForAll && (
                <Button size="sm" onClick={() => approveAll()} disabled={approving}>
                  {approving ? "Approving..." : "Approve"}
                </Button>
              )}
              <Button size="sm" onClick={onDeposit} disabled={!isApprovedForAll || selectedIds.length === 0 || depositMutation.isPending}>
                {depositMutation.isPending ? "Depositing..." : `Deposit (${selectedIds.length})`}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
