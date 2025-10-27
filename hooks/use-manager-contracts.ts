"use client"

import { useReadContract } from "wagmi"
import { useContractConfig } from "./use-contract-config"
import VeNFTManagerABI from "@/abis/VeNFTManager.json"

export function useManagerContracts() {
  const { config } = useContractConfig()
  const managerAddress = config.contracts.veNFTManager

  const { data: veNFT } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "VE_NFT",
    query: {
      enabled: !!managerAddress,
    },
  })

  const { data: voter } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "voter",
    query: {
      enabled: !!managerAddress,
    },
  })

  const { data: rewardsDistributor } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "rewardsDistributor",
    query: {
      enabled: !!managerAddress,
    },
  })

  const { data: rootVotingRewardsFactory } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "rootVotingRewardsFactory",
    query: {
      enabled: !!managerAddress,
    },
  })

  const { data: rootMessageBridge } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "rootMessageBridge",
    query: {
      enabled: !!managerAddress,
    },
  })

  const { data: weth } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "WETH",
    query: {
      enabled: !!managerAddress,
    },
  })

  const { data: secondaryManager } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "secondaryManager",
    query: {
      enabled: !!managerAddress,
    },
  })

  const { data: tertiaryManager } = useReadContract({
    address: managerAddress,
    abi: VeNFTManagerABI,
    functionName: "tertiaryManager",
    query: {
      enabled: !!managerAddress,
    },
  })

  return {
    veNFT: veNFT as string | undefined,
    voter: voter as string | undefined,
    rewardsDistributor: rewardsDistributor as string | undefined,
    rootVotingRewardsFactory: rootVotingRewardsFactory as string | undefined,
    rootMessageBridge: rootMessageBridge as string | undefined,
    weth: weth as string | undefined,
    secondaryManager: secondaryManager as string | undefined,
    tertiaryManager: tertiaryManager as string | undefined,
    managerAddress: managerAddress as string | undefined,
  }
}

