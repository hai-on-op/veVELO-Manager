"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePublicClient, useWalletClient } from "wagmi"
import { getEnvPublicClient } from "@/lib/rpc-client"
import VeNFTManager from "@/abis/VeNFTManager.json"
import { isAddress, type Address } from "viem"
import { toast } from "@/hooks/use-toast"

function parseTokenIdToBigInt(value: string): bigint | undefined {
  const numeric = value.trim().replace(/[^0-9]/g, "")
  if (!numeric) return undefined
  try {
    return BigInt(numeric)
  } catch {
    return undefined
  }
}

export function ManualBribeClaimForm({ managerAddress }: { managerAddress?: `0x${string}` }) {
  const wagmiPublic = usePublicClient()
  const publicClient = getEnvPublicClient() ?? wagmiPublic
  const { data: walletClient } = useWalletClient()

  const [tokenIdInput, setTokenIdInput] = useState<string>("")
  const [bribes, setBribes] = useState<string[]>([""])
  const [tokensByBribe, setTokensByBribe] = useState<string[][]>([[""]])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const parsedTokenId = parseTokenIdToBigInt(tokenIdInput)

  const allBribesValid = bribes.length > 0 && bribes.every((b) => isAddress(b))
  const allTokensValid =
    tokensByBribe.length === bribes.length &&
    tokensByBribe.length > 0 &&
    tokensByBribe.every((row) => row.length > 0 && row.every((t) => isAddress(t)))

  const canSubmit = !!managerAddress && typeof parsedTokenId === "bigint" && allBribesValid && allTokensValid && !isSubmitting

  const addBribe = () => {
    setBribes((prev) => [...prev, ""]) 
    setTokensByBribe((prev) => [...prev, [""]])
  }

  const removeBribe = (index: number) => {
    setBribes((prev) => prev.filter((_, i) => i !== index))
    setTokensByBribe((prev) => prev.filter((_, i) => i !== index))
  }

  const updateBribe = (index: number, value: string) => {
    const next = [...bribes]
    next[index] = value
    setBribes(next)
  }

  const addToken = (bribeIndex: number) => {
    const next = [...tokensByBribe]
    next[bribeIndex] = [...next[bribeIndex], ""]
    setTokensByBribe(next)
  }

  const removeToken = (bribeIndex: number, tokenIndex: number) => {
    const next = [...tokensByBribe]
    if (next[bribeIndex].length <= 1) return
    next[bribeIndex] = next[bribeIndex].filter((_, i) => i !== tokenIndex)
    setTokensByBribe(next)
  }

  const updateToken = (bribeIndex: number, tokenIndex: number, value: string) => {
    const next = [...tokensByBribe]
    next[bribeIndex][tokenIndex] = value
    setTokensByBribe(next)
  }

  const submit = async () => {
    if (!canSubmit) return
    if (!walletClient) {
      toast({ title: "Wallet not connected" })
      return
    }
    try {
      setIsSubmitting(true)
      const bribesAddrs = bribes as Address[]
      const tokens2d = tokensByBribe.map((row) => row as Address[])
      const txHash = await walletClient.writeContract({
        address: managerAddress as `0x${string}`,
        abi: VeNFTManager as any,
        functionName: "claimBribes",
        args: [bribesAddrs, tokens2d, parsedTokenId as bigint],
      })
      await (publicClient as any)?.waitForTransactionReceipt?.({ hash: txHash })
      // eslint-disable-next-line no-console
      console.log("claimBribes tx:", txHash)
      toast({ title: "Claim submitted", description: txHash })
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error("claimBribes error", err)
      toast({ title: "Claim failed", description: err?.shortMessage ?? err?.message ?? String(err) })
    } finally {
      setIsSubmitting(false)
    }
  }

  const errors: string[] = []
  if (!managerAddress) errors.push("Manager address not set.")
  if (typeof parsedTokenId !== "bigint") errors.push("Enter a valid tokenId.")
  if (!allBribesValid) errors.push("All bribe addresses must be valid.")
  if (!allTokensValid) errors.push("Each bribe must include valid token addresses.")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Manual claimBribes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">veNFT tokenId</label>
          <Input
            value={tokenIdInput}
            onChange={(e) => setTokenIdInput(e.target.value)}
            className="w-40 font-mono text-sm"
            placeholder="#12345 or 12345"
          />
        </div>

        <div className="space-y-3">
          <div className="text-sm font-medium text-muted-foreground">Bribes & tokens</div>
          {bribes.map((b, i) => (
            <div key={i} className="space-y-2 p-3 rounded-md border">
              <div className="grid grid-cols-3 gap-3 items-center">
                <Input
                  value={b}
                  onChange={(e) => updateBribe(i, e.target.value)}
                  className="font-mono text-sm col-span-2"
                  placeholder="0xBribeAddress"
                />
                <div className="flex justify-end">
                  <Button variant="ghost" size="sm" onClick={() => removeBribe(i)} disabled={bribes.length <= 1}>
                    Remove bribe
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                {tokensByBribe[i]?.map((t, j) => (
                  <div key={j} className="grid grid-cols-3 gap-3 items-center">
                    <Input
                      value={t}
                      onChange={(e) => updateToken(i, j, e.target.value)}
                      className="font-mono text-sm col-span-2"
                      placeholder="0xTokenAddress"
                    />
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeToken(i, j)}
                        disabled={(tokensByBribe[i]?.length ?? 0) <= 1}
                      >
                        Remove token
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="ghost" size="sm" onClick={() => addToken(i)}>
                  + Add token
                </Button>
              </div>
            </div>
          ))}
          <Button variant="ghost" size="sm" onClick={addBribe}>
            + Add bribe
          </Button>
        </div>

        {errors.length > 0 && (
          <div className="text-sm text-destructive space-y-1">
            {errors.map((e, idx) => (
              <p key={idx}>{e}</p>
            ))}
          </div>
        )}

        <div className="flex justify-end">
          <Button onClick={submit} disabled={!canSubmit} variant={canSubmit ? "default" : "secondary"}>
            {isSubmitting ? "Submitting..." : "Claim bribes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}


