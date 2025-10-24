import type { ChainConfig } from '../types';

const ALCHEMY_KEY = process.env.NEXT_PUBLIC_ALCHEMY_KEY;

function alchemyRpc(chainId: number, fallback: string): string {
  if (!ALCHEMY_KEY) return fallback;
  switch (chainId) {
    case 10: // Optimism
      return `https://opt-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`;
    case 8453: // Base
      return `https://base-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`;
    case 252: // Fraxtal
      return `https://frax-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`;
    case 130: // Unichain
      return `https://unichain-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`;
    case 42220: // Celo
      return `https://celo-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`;
    case 1868: // Soneium
      return `https://soneium-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`;
    default:
      return fallback;
  }
}

export const CHAIN_CONFIGS: ChainConfig[] = [
  {
    chainId: 10,
    name: 'Optimism',
    rpcUrl: alchemyRpc(10, 'https://mainnet.optimism.io'),
    contracts: {
      lpSugar: '0x766133beae539ed33a7e27dfa3a840deaad88947',
      rewardsSugar: '0x62CCFB2496f49A80B0184AD720379B529E9152fB',
      veSugar: '0xFE0a44d356a9F52c9F1bE0ba0f0877d986438c9C',
      relaySugar: '0x5197Eb73253EF90E2089ad7308E572Ea6898c8D7',
    },
    isRootChain: true,
  },
  /*{
    chainId: 8453,
    name: 'Base',
    rpcUrl: alchemyRpc(8453, 'https://mainnet.base.org'),
    contracts: {
      lpSugar: '0x01cba9e44ad356bad5e2d616357b69cb406248ac',
      rewardsSugar: '0xD4aD2EeeB3314d54212A92f4cBBE684195dEfe3E',
      veSugar: '0x4d6A741cEE6A8cC5632B2d948C050303F6246D24',
      relaySugar: '0x3dd0849D66DBd63D06f11442502e200601c50790',
    },
    isRootChain: true,
  },*/
  {
    chainId: 34443,
    name: 'Mode',
    rpcUrl: 'https://mainnet.mode.network',
    contracts: {
      lpSugar: '0x87d729D7Cc6524604d694fc371d770F0d882E35b',
      rewardsSugar: '0xD5d3ABAcB8CF075636792658EE0be8B03AF517B8',
    },
    isRootChain: false,
  },
  {
    chainId: 1135,
    name: 'Lisk',
    rpcUrl: 'https://rpc.api.lisk.com',
    contracts: {
      lpSugar: '0x9fCd211cc23E24352C3A17d353C6b3ECbeb6fAc2',
      rewardsSugar: '0xB1d0DFFe6260982164B53EdAcD3ccd58B081889d',
    },
    isRootChain: false,
  },
  {
    chainId: 42220,
    name: 'Celo',
    rpcUrl: alchemyRpc(42220, 'https://forno.celo.org'),
    contracts: {
      lpSugar: '0x2002618dd63228670698200069e42f4422e82497',
      rewardsSugar: '0x2DCD9B33F0721000Dc1F8f84B804d4CFA23d7713',
    },
    isRootChain: false,
  },
  {
    chainId: 252,
    name: 'Fraxtal',
    rpcUrl: alchemyRpc(252, 'https://rpc.frax.com'),
    contracts: {
      lpSugar: '0x4ea3301ab7fbedb21e70a01e242212b5ad0af6fe',
      rewardsSugar: '0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b',
    },
    isRootChain: false,
  },
  {
    chainId: 57073,
    name: 'Ink',
    rpcUrl: 'https://rpc-gel.inkonchain.com',
    contracts: {
      lpSugar: '0x154c0F8331B0B4af1384A2dFa67AADCa5Fd92C20',
      rewardsSugar: '0xc100DC20aff9907E833a6aDEDDB52fC310554fF2',
    },
    isRootChain: false,
  },
  {
    chainId: 1750,
    name: 'Metal L2',
    rpcUrl: 'https://rpc.metall2.com',
    contracts: {
      lpSugar: '0x154c0F8331B0B4af1384A2dFa67AADCa5Fd92C20',
      rewardsSugar: '0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b',
    },
    isRootChain: false,
  },
  {
    chainId: 1868,
    name: 'Soneium',
    rpcUrl: alchemyRpc(1868, 'https://rpc.soneium.org'),
    contracts: {
      lpSugar: '0x107F6d607f780B7B4E5148FE973777a6c72448Ee',
      rewardsSugar: '0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b',
    },
    isRootChain: false,
  },
  {
    chainId: 5330,
    name: 'Superseed',
    rpcUrl: 'https://mainnet.superseed.xyz',
    contracts: {
      lpSugar: '0x2DCD9B33F0721000Dc1F8f84B804d4CFA23d7713',
      rewardsSugar: '0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b',
    },
    isRootChain: false,
  },
  {
    chainId: 1923,
    name: 'Swell',
    rpcUrl: 'https://rpc.ankr.com/swell',
    contracts: {
      lpSugar: '0x74f18F46d20750Cab0d3fE75Ca0395bdB8016fD1',
      rewardsSugar: '0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b',
    },
    isRootChain: false,
  },
  {
    chainId: 130,
    name: 'Unichain',
    rpcUrl: alchemyRpc(130, 'https://unichain.therpc.io'),
    contracts: {
      lpSugar: '0xcaa7d54453964773fe04b5ad32d06322fc9d9fe4',
      rewardsSugar: '0xbDD1d5A9d9566F575bC59cE33C8F77ACa5cF924b',
    },
    isRootChain: false,
  },
];

export function getChainConfig(chainId: number): ChainConfig | null {
  return CHAIN_CONFIGS.find((chain) => chain.chainId === chainId) || null;
}

export function getRootChains(): ChainConfig[] {
  return CHAIN_CONFIGS.filter((chain) => chain.isRootChain);
}

export function getLeafChains(): ChainConfig[] {
  return CHAIN_CONFIGS.filter((chain) => !chain.isRootChain);
}


