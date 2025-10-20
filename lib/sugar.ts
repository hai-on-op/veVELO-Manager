import type { Address } from "viem"

export interface SugarAddresses {
  rewards?: Address
  lp?: Address
  ve?: Address
  relay?: Address
}

export const DEFAULT_SUGAR_CHAIN_ID = 10

export const SUGAR_ADDRESSES: Record<number, SugarAddresses> = {
  10: {
    rewards: "0x62CCFB2496f49A80B0184AD720379B529E9152fB",
    lp: "0x766133beae539ed33a7e27dfa3a840deaad88947",
    ve: "0xFE0a44d356a9F52c9F1bE0ba0f0877d986438c9C",
    relay: "0x5197Eb73253EF90E2089ad7308E572Ea6898c8D7",
  },
  42220: {
    rewards: "0x2DCD9B33F0721000Dc1F8f84B804d4CFA23d7713",
    lp: "0x2002618dd63228670698200069e42f4422e82497",
  },
  252: {
    rewards: "0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b",
    lp: "0x4ea3301ab7fbedb21e70a01e242212b5ad0af6fe",
  },
  57073: {
    rewards: "0xc100DC20aff9907E833a6aDEDDB52fC310554fF2",
    lp: "0x154c0F8331B0B4af1384A2dFa67AADCa5Fd92C20",
  },
  1135: {
    rewards: "0xB1d0DFFe6260982164B53EdAcD3ccd58B081889d",
    lp: "0x9fCd211cc23E24352C3A17d353C6b3ECbeb6fAc2",
  },
  1750: {
    rewards: "0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b",
    lp: "0x154c0F8331B0B4af1384A2dFa67AADCa5Fd92C20",
  },
  34443: {
    rewards: "0xD5d3ABAcB8CF075636792658EE0be8B03AF517B8",
    lp: "0x87d729D7Cc6524604d694fc371d770F0d882E35b",
  },
  1868: {
    rewards: "0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b",
    lp: "0x107F6d607f780B7B4E5148FE973777a6c72448Ee",
  },
  5330: {
    rewards: "0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b",
    lp: "0x2DCD9B33F0721000Dc1F8f84B804d4CFA23d7713",
  },
  1923: {
    rewards: "0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b",
    lp: "0x74f18F46d20750Cab0d3fE75Ca0395bdB8016fD1",
  },
  130: {
    rewards: "0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b",
    lp: "0xcaa7d54453964773fe04b5ad32d06322fc9d9fe4",
  },
}

export function getRewardsSugarAddress(chainId: number = DEFAULT_SUGAR_CHAIN_ID): Address | undefined {
  return SUGAR_ADDRESSES[chainId]?.rewards
}


