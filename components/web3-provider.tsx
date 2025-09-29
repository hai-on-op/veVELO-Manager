"use client"

import { ReactNode } from "react"
import { WagmiProvider } from "wagmi"
import { getDefaultConfig, RainbowKitProvider } from "@rainbow-me/rainbowkit"
import { optimism } from "wagmi/chains"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID

if (!projectId) {
  // Surface a clear runtime error to ensure configuration is provided
  // eslint-disable-next-line no-console
  console.warn(
    "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not set. RainbowKit will not be able to connect."
  )
}

const config = getDefaultConfig({
  appName: "haiVELO Ops",
  projectId: projectId ?? "",
  chains: [optimism],
  ssr: true,
})

const queryClient = new QueryClient()

export function Web3Provider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={config}>
        <RainbowKitProvider>{children}</RainbowKitProvider>
      </WagmiProvider>
    </QueryClientProvider>
  )
}


