"use client"

import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { Navigation } from "./navigation"

const pageConfig = {
  "/": {
    title: "haiVELO Ops — Overview",
    description: "EOA executor → DAO-owned Manager (holds veVELO NFTs)",
  },
  "/transaction-builder": {
    title: "Transaction Builder",
    description: "Preview targets, calldata, gas, and submit via EOA → Manager",
  },
  "/superchain-setup": {
    title: "Superchain Setup",
    description: "WETH approval + setRecipient (one-time)",
  },
  "/vote": {
    title: "Vote",
    description: "Call Voter. Vote for selected pools and weights",
  },
  "/claim-rewards": {
    title: "Claim Voting Rewards",
    description: "Call Voter.claimBribes",
  },
  "/claim-rebases": {
    title: "Claim & Lock Rebases",
    description: "Call RewardsDistributor.claim",
  },
  "/transfer-sweep": {
    title: "Transfer / Sweep Rewards",
    description: "Move assets received by Manager to the EOA (manual fallback)",
  },
  "/contracts": {
    title: "Contract Cheat Sheet",
    description: "Addresses & selectors (OP Mainnet)",
  },
}

export function Header() {
  const pathname = usePathname()
  const config = pageConfig[pathname as keyof typeof pageConfig] || pageConfig["/"]

  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{config.title}</h1>
            <p className="text-sm text-muted-foreground">{config.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Epoch Ending:</p>
              <p className="text-sm font-medium">4 days 20 hours</p>
            </div>
            <Button variant="outline" size="sm">
              Contracts
            </Button>
            <ConnectButton accountStatus={{ smallScreen: "avatar", largeScreen: "full" }} chainStatus={{ smallScreen: "icon", largeScreen: "full" }} showBalance={false} />
          </div>
        </div>
        <Navigation />
      </div>
    </header>
  )
}
