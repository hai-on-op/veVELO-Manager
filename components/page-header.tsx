"use client"

import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"

const pageInfo = {
  "/": {
    title: "haiVELO Ops — Overview",
    description: "EOA executor → DAO-owned Manager (holds veVELO NFTs)",
    actions: [{ label: "Contracts", href: "/contracts" }],
  },
  "/transaction-builder": {
    title: "Transaction Builder",
    description: "Preview targets, calldata, gas, and submit via EOA → Manager",
    actions: [],
  },
  "/superchain-setup": {
    title: "Superchain Setup",
    description: "WETH approval + setRecipient (one-time)",
    actions: [],
  },
  "/vote": {
    title: "Vote",
    description: "Call Voter. Vote for selected pools and weights",
    actions: [],
  },
  "/claim-rewards": {
    title: "Claim Voting Rewards",
    description: "Call Voter.claimBribes",
    actions: [{ label: "Refresh", variant: "outline" as const }],
  },
  "/claim-rebases": {
    title: "Claim & Lock Rebases",
    description: "Call RewardsDistributor.claim",
    actions: [{ label: "Refresh", variant: "outline" as const }],
  },
  "/transfer-sweep": {
    title: "Transfer / Sweep Rewards",
    description: "Move assets received by Manager to the EOA (manual fallback)",
    actions: [{ label: "Refresh", variant: "outline" as const }],
  },
  "/contracts": {
    title: "Contract Cheat Sheet",
    description: "Addresses & selectors (OP Mainnet)",
    actions: [],
  },
}

export function PageHeader() {
  const pathname = usePathname()
  const info = pageInfo[pathname as keyof typeof pageInfo] || pageInfo["/"]

  return (
    <div className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <h1 className="text-lg font-semibold">{info.title}</h1>
          <p className="text-sm text-muted-foreground">{info.description}</p>
        </div>
        {info.actions.length > 0 && (
          <div className="flex items-center gap-2">
            {info.actions.map((action, index) => (
              <Button key={index} variant={action.variant || "ghost"} size="sm">
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
