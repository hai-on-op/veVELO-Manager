"use client"

import { ReactNode } from "react"
import { WagmiProvider, useAccount, useChainId, useSwitchChain } from "wagmi"
import { getDefaultConfig, RainbowKitProvider } from "@rainbow-me/rainbowkit"
import { optimism } from "wagmi/chains"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { targetChain } from "@/lib/chains"
import { useChainModal } from "@rainbow-me/rainbowkit"
import { useEffect, useRef } from "react"

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID

if (!projectId) {
  // Surface a clear runtime error to ensure configuration is provided
  // eslint-disable-next-line no-console
  console.warn(
    "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is not set. RainbowKit will not be able to connect."
  )
}

// Chain is chosen via lib/chains

const config = getDefaultConfig({
  appName: "haiVELO Ops",
  projectId: projectId ?? "",
  chains: [targetChain],
  ssr: true,
})

const queryClient = new QueryClient()

export function Web3Provider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={config}>
        <RainbowKitProvider
          initialChain={targetChain}
          locale="en"
        >
          <ChainGate>{children}</ChainGate>
        </RainbowKitProvider>
      </WagmiProvider>
    </QueryClientProvider>
  )
}

function ChainGate({ children }: { children: ReactNode }) {
  const { isConnected } = useAccount()
  const currentChainId = useChainId()
  const { switchChainAsync } = useSwitchChain()
  const { openChainModal } = useChainModal()
  const promptedRef = useRef(false)

  useEffect(() => {
    if (!isConnected) {
      promptedRef.current = false
      return
    }
    if (currentChainId && currentChainId !== targetChain.id && !promptedRef.current) {
      promptedRef.current = true
      // Prefer prompting the user to switch via RainbowKit modal
      if (openChainModal) {
        openChainModal()
      } else if (switchChainAsync) {
        // Fallback: try programmatic switch
        switchChainAsync({ chainId: targetChain.id }).catch(() => {
          // ignore - wallet will remain on the wrong network until user switches
        })
      }
    }
  }, [isConnected, currentChainId, openChainModal, switchChainAsync])

  return <>{children}</>
}


