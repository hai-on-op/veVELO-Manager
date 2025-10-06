import VeNFTManager from "@/abis/VeNFTManager.json"

export const contracts = {
  VeNFTManager: {
    address: process.env.NEXT_PUBLIC_VE_MANAGER as `0x${string}` | undefined,
    abi: VeNFTManager,
  },
}

export function requireEnvAddress(name: string, value: string | undefined): asserts value is `0x${string}` {
  if (!value) {
    // eslint-disable-next-line no-console
    console.warn(`${name} is not set. Some contract features may not work.`)
  }
}

requireEnvAddress("NEXT_PUBLIC_VE_MANAGER", process.env.NEXT_PUBLIC_VE_MANAGER)


