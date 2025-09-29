"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navigationItems = [
  { href: "/", label: "Overview", description: "Dashboard & operations hub" },
  { href: "/transaction-builder", label: "Transaction Builder", description: "Build & submit transactions" },
  { href: "/superchain-setup", label: "Superchain Setup", description: "WETH approval & recipient setup" },
  { href: "/vote", label: "Vote Pools", description: "Vote on pools with veNFTs" },
  { href: "/claim-rewards", label: "Claim Rewards", description: "Claim voting rewards" },
  { href: "/claim-rebases", label: "Claim & Lock Rebases", description: "Claim & lock rebases" },
  { href: "/transfer-sweep", label: "Transfer / Sweep", description: "Move assets to EOA" },
  { href: "/contracts", label: "Contracts", description: "Contract addresses & selectors" },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="flex items-center gap-1 overflow-x-auto pb-2">
      {navigationItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <Button
            variant={pathname === item.href ? "default" : "ghost"}
            size="sm"
            className={cn(
              "whitespace-nowrap text-sm font-medium transition-colors",
              pathname === item.href
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
          >
            {item.label}
          </Button>
        </Link>
      ))}
    </nav>
  )
}
