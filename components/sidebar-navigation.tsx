"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navigationItems = [
  { href: "/", label: "Overview", description: "Dashboard & operations hub" },
  { href: "/superchain-setup", label: "Superchain Setup", description: "WETH approval & recipient setup" },
  { href: "/vote", label: "Vote Pools", description: "Vote on pools with veNFTs" },
  { href: "/claim-rewards", label: "Claim Rewards", description: "Claim voting rewards" },
  { href: "/claim-rebases", label: "Claim & Lock Rebases", description: "Claim & lock rebases" },
  { href: "/transfer-sweep", label: "Transfer / Sweep", description: "Move assets to EOA" },
  { href: "/contracts", label: "Contracts", description: "Contract addresses & selectors" },
  { href: "/transaction-builder", label: "Transaction Builder", description: "Build & submit transactions" },
]

export function SidebarNavigation() {
  const pathname = usePathname()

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
        <Button className="w-full" size="sm">
          Connect Wallet
        </Button>

        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-muted-foreground">Connected</span>
        </div>
        <p className="text-xs text-muted-foreground font-mono">0xE0A...ABCD</p>
      </div>
    </div>
  )
}
