"use client";

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SUGAR_ADDRESSES, DEFAULT_SUGAR_CHAIN_ID } from "@/lib/sugar"
import { useRewards } from "@/hooks/use-venft-rewards-sugar"

function parseTokenIdToBigInt(value: string): bigint | undefined {
  const numeric = value.trim().replace(/[^0-9]/g, "")
  if (!numeric) return undefined
  try {
    return BigInt(numeric)
  } catch {
    return undefined
  }
}

export function RewardsListTester() {
  const [chainId, setChainId] = useState(DEFAULT_SUGAR_CHAIN_ID)
  const [venftIdInput, setVenftIdInput] = useState("")
  const [limitInput, setLimitInput] = useState("25")
  const [offsetInput, setOffsetInput] = useState("0")
  const [submitted, setSubmitted] = useState<any>(undefined)

  const chains = useMemo(() => Object.keys(SUGAR_ADDRESSES).map((id) => Number(id)).sort((a,b)=>a-b), [])
  const parsedId = parseTokenIdToBigInt(venftIdInput)
  const parsedLimit = Number.isFinite(Number(limitInput)) ? Number(limitInput) : undefined
  const parsedOffset = Number.isFinite(Number(offsetInput)) ? Number(offsetInput) : undefined

  const { data } = useRewards(submitted?.limit, submitted?.offset, submitted?.venftId, { chainId: submitted?.chainId })

  useEffect(() => {
    if (submitted?.venftId != null && submitted?.limit != null && submitted?.offset != null) {
      // eslint-disable-next-line no-console
      console.log(
        "rewards list",
        { chainId: submitted.chainId, venftId: submitted.venftId.toString(), limit: submitted.limit, offset: submitted.offset },
        data
      )
    }
  }, [submitted, data])

  const canQuery = typeof parsedId === "bigint" && typeof parsedLimit === "number" && typeof parsedOffset === "number"

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Rewards List Tester</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-4 gap-4">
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
            <Label>Limit</Label>
            <Input value={limitInput} onChange={(e) => setLimitInput(e.target.value)} placeholder="25" className="font-mono text-sm" />
          </div>
          <div className="space-y-2">
            <Label>Offset</Label>
            <Input value={offsetInput} onChange={(e) => setOffsetInput(e.target.value)} placeholder="0" className="font-mono text-sm" />
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() => setSubmitted({ chainId, venftId: parsedId, limit: parsedLimit, offset: parsedOffset })}
            disabled={!canQuery}
            variant={canQuery ? "default" : "secondary"}
          >
            Query
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}


