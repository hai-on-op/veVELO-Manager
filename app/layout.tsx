import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { SidebarNavigation } from "@/components/sidebar-navigation"
import { PageHeader } from "@/components/page-header"
import "./globals.css"
import "@rainbow-me/rainbowkit/styles.css"
import { Web3Provider } from "@/components/web3-provider"

export const metadata: Metadata = {
  title: "haiVELO Ops — veVELO Operations Hub",
  description: "EOA executor → DAO-owned Manager (holds veVELO NFTs)",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Web3Provider>
          <div className="flex min-h-screen">
            <SidebarNavigation />
            <div className="flex-1 flex flex-col">
              <PageHeader />
              <main className="flex-1 mt-6">
                <Suspense fallback={null}>{children}</Suspense>
              </main>
            </div>
          </div>
          <Analytics />
        </Web3Provider>
      </body>
    </html>
  )
}
