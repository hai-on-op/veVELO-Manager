"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRewardsByAddress } from "@/hooks/use-venft-rewards-sugar"
import { SUGAR_ADDRESSES, DEFAULT_SUGAR_CHAIN_ID } from "@/lib/sugar"
import { isAddress } from "viem"

function parseTokenIdToBigInt(value: string): bigint | undefined {
  const numeric = value.trim().replace(/[^0-9]/g, "")
  if (!numeric) return undefined
  try {
    return BigInt(numeric)
  } catch {
    return undefined
  }
}

export function RewardsByAddressTester() {
  const [chainId, setChainId] = useState<number>(DEFAULT_SUGAR_CHAIN_ID)
  const [venftIdInput, setVenftIdInput] = useState<string>("")
  const [poolInput, setPoolInput] = useState<string>("")
  const [submitted, setSubmitted] = useState<{ chainId: number; venftId?: bigint; pool?: `0x${string}` }>()

  const chains = useMemo(() => Object.keys(SUGAR_ADDRESSES).map((id) => Number(id)).sort((a,b)=>a-b), [])
  const parsedId = parseTokenIdToBigInt(venftIdInput)
  const pool = isAddress(poolInput) ? (poolInput as `0x${string}`) : undefined

  const { data } = useRewardsByAddress(submitted?.venftId, submitted?.pool, { chainId: submitted?.chainId })

  useEffect(() => {
    if (submitted?.venftId && submitted?.pool) {
      // eslint-disable-next-line no-console
      console.log("rewardsByAddress", { chainId: submitted.chainId, venftId: submitted.venftId.toString(), pool: submitted.pool }, data)
    }
  }, [submitted, data])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Rewards by Address Tester</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Chain</Label>
            <Select value={String(chainId)} onValueChange={(v) => setChainId(Number(v))}>
              <SelectTrigger>
                <SelectValue placeholder="Select chain" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {chains.map((id) => (
                    <SelectItem key={id} value={String(id)}>
                      {id}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>veNFT ID</Label>
            <Input value={venftIdInput} onChange={(e) => setVenftIdInput(e.target.value)} placeholder="#12345 or 12345" className="font-mono text-sm" />
          </div>
          <div className="space-y-2">
            <Label>Pool</Label>
            <Input value={poolInput} onChange={(e) => setPoolInput(e.target.value)} placeholder="0xPoolAddress" className="font-mono text-sm" />
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() => setSubmitted({ chainId, venftId: parsedId, pool })}
            disabled={!(typeof parsedId === "bigint" && pool)}
            variant={typeof parsedId === "bigint" && pool ? "default" : "secondary"}
          >
            Query
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}



