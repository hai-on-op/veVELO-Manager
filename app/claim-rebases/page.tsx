"use client"

import { useEffect, useMemo, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { useContractConfig } from "@/hooks/use-contract-config"
import { useManagedVeNFTs } from "@/hooks/use-managed-venfts"
import { useClaimRebases } from "@/hooks/use-claim-rebases"
import { useVeNFTSugarById } from "@/hooks/use-venft-sugar"
import { formatAmount } from "@/sugar-sdk/utils/format"
import { useQueryClient } from "@tanstack/react-query"

function parseTokenIdToBigInt(value: string): bigint | undefined {
  const numeric = value.trim().replace(/[^0-9]/g, "")
  if (!numeric) return undefined
  try {
    return BigInt(numeric)
  } catch {
    return undefined
  }
}

export default function ClaimRebasesPage() {
  const { config } = useContractConfig()
  const managerAddress = config.contracts.veNFTManager
  const { data: managedTokenIds } = useManagedVeNFTs(managerAddress)
  const [manualIds, setManualIds] = useState<string>("")
  const { mutateAsync, isPending } = useClaimRebases()
  const [justClaimed, setJustClaimed] = useState(false)
  const queryClient = useQueryClient()
  const sugarAddress = (process.env.NEXT_PUBLIC_VE_SUGAR as `0x${string}` | undefined) ??
    ("0xFE0a44d356a9F52c9F1bE0ba0f0877d986438c9C" as `0x${string}`)

  const tokenIds = useMemo(() => {
    // If user typed manual ids like "#1, 2, #3" parse them, else use managed
    const manual = manualIds
      .split(/[,\s]+/)
      .map((s) => parseTokenIdToBigInt(s))
      .filter((v): v is bigint => typeof v === "bigint")
    if (manual.length > 0) return manual
    return (managedTokenIds ?? []) as bigint[]
  }, [manualIds, managedTokenIds])

  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [eligible, setEligible] = useState<Map<string, boolean>>(new Map())

  const allSelected = tokenIds.length > 0 && tokenIds
    .filter((id) => eligible.get(id.toString()))
    .every((id) => selected.has(id.toString()))
  const toggleAll = (checked: boolean) => {
    if (checked) setSelected(new Set(tokenIds.filter((i) => eligible.get(i.toString())).map((i) => i.toString())))
    else setSelected(new Set())
  }
  const toggleOne = (id: bigint, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev)
      const key = id.toString()
      if (checked) next.add(key)
      else next.delete(key)
      return next
    })
  }

  const selectedIds = tokenIds.filter((id) => selected.has(id.toString()) && eligible.get(id.toString()))
  const canSubmit = !!managerAddress && selectedIds.length > 0 && !isPending

  const handleEligibility = useCallback((venftId: bigint, isEligible: boolean) => {
    setEligible((prev) => {
      const prevVal = prev.get(venftId.toString())
      if (prevVal === isEligible) return prev
      const next = new Map(prev)
      next.set(venftId.toString(), isEligible)
      return next
    })
  }, [])

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Contract Info 
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">target: VeNFTManager ({managerAddress})</p>
            <p className="text-sm text-muted-foreground">fn: claimAndLockRebases(uint256[] tokenIds)</p>
          </div>
        </CardContent>
      </Card>*/}

      {/* Manual override
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Manual tokenIds (optional)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="#1, #2, 3, 4"
            value={manualIds}
            onChange={(e) => setManualIds(e.target.value)}
            className="font-mono text-sm"
          />
          <div className="text-xs text-muted-foreground">Leave empty to use all managed veNFTs.</div>
        </CardContent>
      </Card> */}

      {/* Managed IDs list */}
      <Card>
        <CardHeader>
          <div className="grid grid-cols-3 gap-4 items-center text-sm font-medium text-muted-foreground">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={allSelected}
                onCheckedChange={(v) => toggleAll(Boolean(v))}
                id="select-all"
              />
              <label htmlFor="select-all">Select all</label>
            </div>
            <div>veNFT tokenId</div>
            <div className="text-right">Rebase available</div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            {tokenIds.map((id) => (
              <RebaseRow
                key={id.toString()}
                id={id}
                selected={selected.has(id.toString())}
                onToggle={toggleOne}
                sugarAddress={sugarAddress}
                onEligibility={handleEligibility}
              />
            ))}
          </div>
          <div className="flex items-center justify-between pt-2">
            <Badge variant="secondary">{selectedIds.length} selected</Badge>
            <Button
              disabled={!canSubmit}
              variant={isPending ? "secondary" : justClaimed ? "secondary" : "default"}
              onClick={async () => {
                if (!managerAddress || selectedIds.length === 0) return
                // eslint-disable-next-line no-console
                console.log("claimAndLockRebases inputs:", selectedIds.map(String))
                try {
                  await mutateAsync({ managerAddress, tokenIds: selectedIds })
                  setJustClaimed(true)
                  setTimeout(() => setJustClaimed(false), 2500)
                  await Promise.all(
                    selectedIds.map((id) =>
                      queryClient.invalidateQueries({ queryKey: ["veNFTSugarById", sugarAddress, id.toString()] })
                    )
                  )
                } catch (e) {
                  // eslint-disable-next-line no-console
                  console.error("claimAndLockRebases error", e)
                }
              }}
            >
              {isPending ? "Claiming..." : justClaimed ? "Claimed!" : "Claim & Lock"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            This will claim rebases for the selected veNFTs from the manager and lock them.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

function RebaseRow({ id, selected, onToggle, sugarAddress, onEligibility }: { id: bigint; selected: boolean; onToggle: (id: bigint, checked: boolean) => void; sugarAddress?: `0x${string}`; onEligibility?: (id: bigint, eligible: boolean) => void }) {
  const { data, isLoading } = useVeNFTSugarById(sugarAddress, id)
  const hasRebase = !!data && data.rebase_amount > 0n
  const rebase = data ? formatAmount(data.rebase_amount.toString(), data.decimals) : "—"

  useEffect(() => {
    // Only notify once per computed eligibility to avoid loops
    onEligibility?.(id, hasRebase)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasRebase])
  return (
    <div className="grid grid-cols-3 gap-4 items-center">
      <div className="flex items-center gap-2">
        <Checkbox checked={selected && hasRebase} disabled={!hasRebase} onCheckedChange={(v) => onToggle(id, Boolean(v))} id={`sel-${id.toString()}`} />
      </div>
      <div className="font-mono text-sm">#{id.toString()}</div>
      <div className="text-right font-mono text-sm">{isLoading ? "…" : rebase}</div>
    </div>
  )
}
