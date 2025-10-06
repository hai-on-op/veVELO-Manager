"use client"

import { useState, useEffect } from "react"

export interface AppContracts {
  veNFTManager?: `0x${string}`
}

export interface ContractConfig {
  voter: string
  rewardsDistributor: string
  rootVotingRewardsFactory: string
  rootMessageBridge: string
  network: string
  contracts: AppContracts
}

const DEFAULT_CONFIG: ContractConfig = {
  voter: "0x41C914ee0c7E1A5edCD0295623e6dC557B5aBf3C",
  rewardsDistributor: "0x9D4736EC60715e71aFe72973f7885DCBC21EA99b",
  rootVotingRewardsFactory: "0x7dc9fd82f91B36f16A89f4Fb2F",
  rootMessageBridge: "0x278761576f45472bdd721eaca1937ce159c011",
  network: "OP Mainnet",
  contracts: {
    veNFTManager: (process.env.NEXT_PUBLIC_VE_MANAGER as `0x${string}` | undefined) ?? undefined,
  },
}

const STORAGE_KEY = "haivelo-contract-config"

export function useContractConfig() {
  const [config, setConfig] = useState<ContractConfig>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : DEFAULT_CONFIG
    }
    return DEFAULT_CONFIG
  })

  const [isSetupMode, setIsSetupMode] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    }
  }, [config])

  const updateConfig = (updates: Partial<ContractConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }))
  }

  const resetConfig = () => {
    setConfig(DEFAULT_CONFIG)
  }

  const enterSetupMode = () => setIsSetupMode(true)
  const exitSetupMode = () => setIsSetupMode(false)

  return {
    config,
    updateConfig,
    resetConfig,
    isSetupMode,
    enterSetupMode,
    exitSetupMode,
    isDefault: JSON.stringify(config) === JSON.stringify(DEFAULT_CONFIG),
  }
}
