"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount } from "wagmi"

const navigationItems = [
  { href: "/", label: "Overview", description: "Dashboard & operations hub" },
  { href: "/superchain-setup", label: "Superchain Setup", description: "WETH approval & recipient setup" },
  { href: "/vote", label: "Vote Pools", description: "Vote on pools with veNFTs" },
  { href: "/claim-rewards", label: "Claim Rewards", description: "Claim voting rewards" },
  { href: "/claim-rebases", label: "Claim & Lock Rebases", description: "Claim & lock rebases" },
  { href: "/transfer-sweep", label: "Transfer / Sweep", description: "Move assets to EOA" },
  { href: "/contracts", label: "Contracts", description: "Contract addresses & selectors" },
  /*{ href: "/transaction-builder", label: "Transaction Builder", description: "Build & submit transactions" },*/
]

export function SidebarNavigation() {
  const pathname = usePathname()
  const { address, isConnected } = useAccount()

  return (
    <div className="w-64 min-h-screen bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="text-xl font-bold">haiVELO Ops</h1>
        <p className="text-sm text-muted-foreground">veVELO Operations Hub</p>
      </div>

      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {navigationItems.map((item) => (
            <Link key={item.href} href={item.href} className="block">
              <Button
                variant={pathname === item.href ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start text-left h-auto p-3 font-normal",
                  pathname === item.href
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent",
                )}
              >
                <div>
                  <div className="font-medium">{item.label}</div>
                  <div className="text-xs opacity-70">{item.description}</div>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-border space-y-3">
        <div className="w-full">
          <ConnectButton
            accountStatus={{ smallScreen: "avatar", largeScreen: "address" }}
            chainStatus={{ smallScreen: "icon", largeScreen: "icon" }}
            showBalance={false}
          />
        </div>

        <div className="flex items-center gap-2 text-sm">
          <div className={cn("w-2 h-2 rounded-full", isConnected ? "bg-green-500" : "bg-muted")}></div>
          <span className="text-muted-foreground">{isConnected ? "Connected" : "Disconnected"}</span>
        </div>
        {isConnected && (
          <p className="text-xs text-muted-foreground font-mono">
            {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ""}
          </p>
        )}
      </div>
    </div>
  )
}
