export type Address = `0x${string}`;

export interface SdkClientOptions {
  timeout?: number;
  retryCount?: number;
  retryDelay?: number;
}

export interface ChainContracts {
  lpSugar?: Address;
  rewardsSugar?: Address;
  veSugar?: Address;
  relaySugar?: Address;
}

export interface ChainConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  contracts: ChainContracts;
  isRootChain: boolean;
}

export interface ModuleInitConfig extends SdkClientOptions {}

export interface RewardItem {
  venftId: string;
  poolAddress: Address;
  amount: string;
  tokenAddress: Address;
  feeAddress: Address;
  bribeAddress: Address;
  rewardType: 'fee' | 'bribe';
  poolDetails?: PoolDetails;
}

export interface ChainResult<T> {
  chainId: number;
  chainName: string;
  success: boolean;
  error?: string;
  totalRewards?: number;
  rewards?: T[];
  pools?: T[];
  relays?: T[];
  veNFTs?: T[];
}

export interface RewardsByPoolAggregation {
  chainId: number;
  chainName: string;
  poolAddress: Address;
  poolDetails: PoolDetails | null;
  rewards: RewardItem[];
}

export interface RewardsByTokenAggregation {
  chainId: number;
  chainName: string;
  tokenAddress: Address;
  totalAmount: string;
  count: number;
}

export interface RewardsAggregate {
  metadata: {
    veNftId: string;
    queriedAt: string;
    totalChains: number;
    successfulChains: number;
    failedChains: number;
    totalRewards: number;
    uniquePools: number;
    uniqueTokens: number;
  };
  chainResults: ChainResult<RewardItem>[];
  aggregations: {
    byPool: RewardsByPoolAggregation[];
    byToken: RewardsByTokenAggregation[];
  };
}

export interface PoolBasic {
  chainId: number;
  chainName: string;
  address: Address;
  symbol: string;
  decimals: number;
  stable: boolean;
  totalSupply: string;
  token0: { address: Address; reserve: string; claimable: string };
  token1: { address: Address; reserve: string; claimable: string };
  gauge: { address: Address; totalSupply: string; alive: boolean };
  fee: Address;
  bribe: Address;
  factory: Address;
  emissions: string;
  emissionsToken: Address;
}

export interface PoolsAggregate {
  metadata: {
    queriedAt: string;
    totalChains: number;
    successfulChains: number;
    totalPools: number;
  };
  chainResults: ChainResult<PoolBasic>[];
}

export interface VeNFTItem {
  chainId: number;
  chainName: string;
  id: string;
  account: Address;
  decimals: number;
  amount: string;
  votingAmount: string;
  rebaseAmount: string;
  expiresAt: string;
  votedAt: string;
  votes: unknown;
  token: Address;
  permanent: boolean;
}

export interface VeNFTsAggregate {
  metadata: {
    queriedAt: string;
    totalChains: number;
    successfulChains: number;
    totalVeNFTs: number;
  };
  chainResults: ChainResult<VeNFTItem>[];
}

export interface RelayItem {
  chainId: number;
  chainName: string;
  venftId: string;
  decimals: number;
  amount: string;
  votingAmount: string;
  votedAt: string;
  votes: unknown;
  token: Address;
  relay: Address;
  inactive: boolean;
}

export interface RelaysAggregate {
  metadata: {
    queriedAt: string;
    totalChains: number;
    successfulChains: number;
    totalRelays: number;
  };
  chainResults: ChainResult<RelayItem>[];
}

export interface PoolDetails {
  address: Address;
  symbol: string;
  decimals: number;
  liquidity: string;
  type: 'stable' | 'volatile' | 'concentrated' | 'unknown';
  typeValue: string;
  tick: string;
  sqrtRatio: string;
  token0: { address: Address; reserve: string; staked: string; fees: string };
  token1: { address: Address; reserve: string; staked: string; fees: string };
  gauge: { address: Address; liquidity: string; alive: boolean };
  fee: Address;
  bribe: Address;
  factory: Address;
  emissions: string;
  emissionsToken: Address;
  poolFee: string;
  unstakedFee: string;
  nfpm: Address;
  alm: Address;
  root: Address;
  rootRewards?: {
    gauge: Address;
    fee: Address;
    feeTokens: { token0: Address; token1: Address };
    bribe: Address;
    bribeTokens: { token0: Address; token1: Address };
  } | null;
}

