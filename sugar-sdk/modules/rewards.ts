import { createClient } from '../client';
import { REWARDS_SUGAR_ABI, LP_SUGAR_ABI, POOL_FEES_ABI } from '../config/abis';
import { getRootChains } from '../config/chains';
import type {
  Address,
  ChainConfig,
  ModuleInitConfig,
  RewardItem,
  RewardsAggregate,
  ChainResult,
  PoolDetails,
} from '../types';

const DEFAULT_LIMIT = 1000;
const DEFAULT_MAX_OFFSET = 5000;

export class RewardsModule {
  private readonly chains: ChainConfig[];
  private readonly config: ModuleInitConfig;

  constructor(chains: ChainConfig[], config: ModuleInitConfig) {
    this.chains = chains;
    this.config = config;
  }

  async getRewardsForVeNFT(
    veNftId: number,
    options: { limit?: number; maxOffset?: number; includePoolDetails?: boolean } = {}
  ): Promise<RewardsAggregate> {
    const {
      limit = DEFAULT_LIMIT,
      maxOffset = DEFAULT_MAX_OFFSET,
      includePoolDetails = false,
    } = options;

    const results = await Promise.all(
      this.chains.map((chain) => this._queryChainRewards(veNftId, chain, limit, maxOffset))
    );

    if (includePoolDetails) {
      await this._enrichWithPoolDetails(results);
    }

    return this._aggregateResults(veNftId, results);
  }

  async getRewardsForVeNFTOnChain(
    veNftId: number,
    chainId: number,
    options: { limit?: number; maxOffset?: number; includePoolDetails?: boolean } = {}
  ): Promise<ChainResult<RewardItem>> {
    const {
      limit = DEFAULT_LIMIT,
      maxOffset = DEFAULT_MAX_OFFSET,
      includePoolDetails = false,
    } = options;

    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) {
      throw new Error(`Chain ${chainId} not found in configuration`);
    }
    if (!chain.contracts.rewardsSugar) {
      throw new Error(`RewardsSugar not deployed on chain ${chain.name}`);
    }

    const result = await this._queryChainRewards(veNftId, chain, limit, maxOffset);

    if (includePoolDetails && result.success) {
      await this._enrichWithPoolDetails([result]);
    }

    return result;
  }

  async getRewardsByPool(veNftId: number, poolAddress: Address, chainId: number): Promise<RewardItem[]> {
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) {
      throw new Error(`Chain ${chainId} not found in configuration`);
    }
    if (!chain.contracts.rewardsSugar) {
      throw new Error(`RewardsSugar not deployed on chain ${chain.name}`);
    }

    const client = createClient(chain, this.config);
    try {
      const rewards = await client.readContract({
        address: chain.contracts.rewardsSugar,
        abi: REWARDS_SUGAR_ABI as any,
        functionName: 'rewardsByAddress',
        args: [BigInt(veNftId), poolAddress],
      }) as any[];
      return rewards.map((reward) => this._formatReward(reward));
    } catch (error: any) {
      throw new Error(`Failed to query pool rewards: ${error.message}`);
    }
  }

  async getLatestEpochs(chainId: number, options: { limit?: number; offset?: number } = {}): Promise<any[]> {
    const { limit = DEFAULT_LIMIT, offset = 0 } = options;
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) {
      throw new Error(`Chain ${chainId} not found in configuration`);
    }
    if (!chain.contracts.rewardsSugar) {
      throw new Error(`RewardsSugar not deployed on chain ${chain.name}`);
    }

    const client = createClient(chain, this.config);
    try {
      const epochs = await client.readContract({
        address: chain.contracts.rewardsSugar,
        abi: REWARDS_SUGAR_ABI as any,
        functionName: 'epochsLatest',
        args: [BigInt(limit), BigInt(offset)],
      }) as any[];
      return epochs;
    } catch (error: any) {
      throw new Error(`Failed to query epochs: ${error.message}`);
    }
  }

  private async _queryChainRewards(
    veNftId: number,
    chain: ChainConfig,
    limit: number,
    maxOffset: number
  ): Promise<ChainResult<RewardItem>> {
    if (!chain.contracts.rewardsSugar) {
      return {
        chainId: chain.chainId,
        chainName: chain.name,
        success: false,
        error: 'RewardsSugar not deployed on this chain',
        totalRewards: 0,
        rewards: [],
      };
    }

    const client = createClient(chain, this.config);
    const allRewards: any[] = [];

    try {
      for (let offset = 0; offset <= maxOffset; offset += limit) {
        const rewards = await client.readContract({
          address: chain.contracts.rewardsSugar,
          abi: REWARDS_SUGAR_ABI as any,
          functionName: 'rewards',
          args: [BigInt(limit), BigInt(offset), BigInt(veNftId)],
        }) as any[];
        if (rewards.length === 0) break;
        allRewards.push(...rewards);
        if (rewards.length < limit) break;
      }

      return {
        chainId: chain.chainId,
        chainName: chain.name,
        success: true,
        totalRewards: allRewards.length,
        rewards: allRewards.map((r) => this._formatReward(r)),
      };
    } catch (error: any) {
      return {
        chainId: chain.chainId,
        chainName: chain.name,
        success: false,
        error: error.message,
        totalRewards: 0,
        rewards: [],
      };
    }
  }

  private _formatReward(reward: any): RewardItem {
    return {
      venftId: reward.venft_id.toString(),
      poolAddress: reward.lp as Address,
      amount: reward.amount.toString(),
      tokenAddress: reward.token as Address,
      feeAddress: reward.fee as Address,
      bribeAddress: reward.bribe as Address,
      rewardType: reward.fee !== '0x0000000000000000000000000000000000000000' ? 'fee' : 'bribe',
    };
  }

  private _aggregateResults(veNftId: number, results: ChainResult<RewardItem>[]): RewardsAggregate {
    const successfulChains = results.filter((r) => r.success);
    const failedChains = results.filter((r) => !r.success);
    const totalRewards = results.reduce((sum, r) => sum + (r.totalRewards || 0), 0);

    const rewardsByPool: Record<string, any> = {};
    results.forEach((chainResult) => {
      (chainResult.rewards || []).forEach((reward) => {
        const key = `${chainResult.chainId}-${reward.poolAddress}`;
        if (!rewardsByPool[key]) {
          rewardsByPool[key] = {
            chainId: chainResult.chainId,
            chainName: chainResult.chainName,
            poolAddress: reward.poolAddress,
            poolDetails: reward.poolDetails || null,
            rewards: [] as RewardItem[],
          };
        }
        rewardsByPool[key].rewards.push(reward);
      });
    });

    const rewardsByToken: Record<string, { chainId: number; chainName: string; tokenAddress: Address; totalAmount: bigint; count: number }> = {};
    results.forEach((chainResult) => {
      (chainResult.rewards || []).forEach((reward) => {
        const key = `${chainResult.chainId}-${reward.tokenAddress}`;
        if (!rewardsByToken[key]) {
          rewardsByToken[key] = {
            chainId: chainResult.chainId,
            chainName: chainResult.chainName,
            tokenAddress: reward.tokenAddress,
            totalAmount: BigInt(0),
            count: 0,
          };
        }
        rewardsByToken[key].totalAmount += BigInt(reward.amount);
        rewardsByToken[key].count += 1;
      });
    });

    Object.values(rewardsByToken).forEach((token) => {
      // convert inplace later when returning
    });

    return {
      metadata: {
        veNftId: veNftId.toString(),
        queriedAt: new Date().toISOString(),
        totalChains: results.length,
        successfulChains: successfulChains.length,
        failedChains: failedChains.length,
        totalRewards,
        uniquePools: Object.keys(rewardsByPool).length,
        uniqueTokens: Object.keys(rewardsByToken).length,
      },
      chainResults: results,
      aggregations: {
        byPool: Object.values(rewardsByPool),
        byToken: Object.values(rewardsByToken).map((t) => ({
          chainId: t.chainId,
          chainName: t.chainName,
          tokenAddress: t.tokenAddress,
          totalAmount: t.totalAmount.toString(),
          count: t.count,
        })),
      },
    };
  }

  private async _enrichWithPoolDetails(chainResults: ChainResult<RewardItem>[]): Promise<void> {
    const poolsByChain = new Map<number, { chain: ChainConfig; pools: Set<Address>; result: ChainResult<RewardItem> }>();

    chainResults.forEach((result) => {
      if (!result.success || !result.rewards || result.rewards.length === 0) return;
      const chain = this.chains.find((c) => c.chainId === result.chainId);
      if (!chain || !chain.contracts.lpSugar) return;
      if (!poolsByChain.has(result.chainId)) {
        poolsByChain.set(result.chainId, { chain, pools: new Set<Address>(), result });
      }
      result.rewards.forEach((reward) => {
        poolsByChain.get(result.chainId)!.pools.add(reward.poolAddress);
      });
    });

    const poolDetailsPromises = Array.from(poolsByChain.values()).map(async ({ chain, pools, result }) => {
      const poolDetailsMap = new Map<string, PoolDetails>();
      const detailsArr = await Promise.all(
        Array.from(pools).map(async (poolAddress) => {
          try {
            const details = await this._fetchPoolDetails(chain, poolAddress);
            return { poolAddress, details };
          } catch (error: any) {
            console.warn(`Failed to fetch pool details for ${poolAddress} on ${chain.name}: ${error.message}`);
            return { poolAddress, details: null } as const;
          }
        })
      );
      detailsArr.forEach(({ poolAddress, details }) => {
        if (details) poolDetailsMap.set(poolAddress.toLowerCase(), details);
      });
      (result.rewards || []).forEach((reward) => {
        const details = poolDetailsMap.get(reward.poolAddress.toLowerCase());
        if (details) reward.poolDetails = details;
      });
    });

    await Promise.all(poolDetailsPromises);
  }

  private async _fetchPoolDetails(chain: ChainConfig, poolAddress: Address): Promise<PoolDetails> {
    const client = createClient(chain, this.config);
    const pool: any = await client.readContract({
      address: chain.contracts.lpSugar!,
      abi: LP_SUGAR_ABI as any,
      functionName: 'byAddress',
      args: [poolAddress],
    });
    const poolDetails = this._formatPoolDetails(pool);
    if (poolDetails.root && poolDetails.root !== '0x0000000000000000000000000000000000000000' && !chain.isRootChain) {
      try {
        const rootRewardsInfo = await this._fetchRootRewardsInfo(poolDetails.root);
        poolDetails.rootRewards = rootRewardsInfo;
      } catch (error: any) {
        console.warn(`Failed to fetch root rewards info for ${poolDetails.root}: ${error.message}`);
        poolDetails.rootRewards = null;
      }
    }
    return poolDetails;
  }

  private async _fetchRootRewardsInfo(rootPoolAddress: Address): Promise<NonNullable<PoolDetails['rootRewards']>> {
    const rootChains = getRootChains();
    const rootChain = rootChains.find((c) => c.contracts.rewardsSugar && this.chains.some((chain) => chain.chainId === c.chainId));
    if (!rootChain) throw new Error('No root chain with RewardsSugar contract found');
    const configuredRootChain = this.chains.find((c) => c.chainId === rootChain.chainId);
    if (!configuredRootChain) throw new Error(`Root chain ${rootChain.name} not found in configuration`);
    const client = createClient(configuredRootChain, this.config);
    const [rootGauge, rootFee, rootBribe] = (await client.readContract({
      address: configuredRootChain.contracts.rewardsSugar!,
      abi: REWARDS_SUGAR_ABI as any,
      functionName: 'forRoot',
      args: [rootPoolAddress],
    })) as [Address, Address, Address];
    const feeTokens = await this._fetchRewardsContractTokens(client, rootFee);
    const bribeTokens = await this._fetchRewardsContractTokens(client, rootBribe);
    return { gauge: rootGauge, fee: rootFee, feeTokens, bribe: rootBribe, bribeTokens };
  }

  private async _fetchRewardsContractTokens(client: any, contractAddress: Address): Promise<{ token0: Address; token1: Address }> {
    if (!contractAddress || contractAddress === '0x0000000000000000000000000000000000000000') {
      return { token0: '0x0000000000000000000000000000000000000000', token1: '0x0000000000000000000000000000000000000000' } as const;
    }
    try {
      const [token0, token1] = await Promise.all([
        client.readContract({ address: contractAddress, abi: POOL_FEES_ABI as any, functionName: 'token0' }),
        client.readContract({ address: contractAddress, abi: POOL_FEES_ABI as any, functionName: 'token1' }),
      ]);
      return { token0, token1 } as { token0: Address; token1: Address };
    } catch (error: any) {
      console.warn(`Failed to fetch tokens from rewards contract ${contractAddress}: ${error.message}`);
      return { token0: '0x0000000000000000000000000000000000000000', token1: '0x0000000000000000000000000000000000000000' } as const;
    }
  }

  private _formatPoolDetails(pool: any): PoolDetails {
    let poolType: PoolDetails['type'] = 'unknown';
    if (pool.type === 0 || pool.type === 0n) poolType = 'stable';
    else if (pool.type === -1 || pool.type === -1n) poolType = 'volatile';
    else poolType = 'concentrated';

    return {
      address: pool.lp,
      symbol: pool.symbol,
      decimals: pool.decimals,
      liquidity: pool.liquidity.toString(),
      type: poolType,
      typeValue: pool.type.toString(),
      tick: pool.tick ? pool.tick.toString() : '0',
      sqrtRatio: pool.sqrt_ratio ? pool.sqrt_ratio.toString() : '0',
      token0: {
        address: pool.token0,
        reserve: pool.reserve0.toString(),
        staked: pool.staked0.toString(),
        fees: pool.token0_fees ? pool.token0_fees.toString() : '0',
      },
      token1: {
        address: pool.token1,
        reserve: pool.reserve1.toString(),
        staked: pool.staked1.toString(),
        fees: pool.token1_fees ? pool.token1_fees.toString() : '0',
      },
      gauge: {
        address: pool.gauge,
        liquidity: pool.gauge_liquidity.toString(),
        alive: pool.gauge_alive,
      },
      fee: pool.fee,
      bribe: pool.bribe,
      factory: pool.factory,
      emissions: pool.emissions.toString(),
      emissionsToken: pool.emissions_token,
      poolFee: pool.pool_fee ? pool.pool_fee.toString() : '0',
      unstakedFee: pool.unstaked_fee ? pool.unstaked_fee.toString() : '0',
      nfpm: pool.nfpm || '0x0000000000000000000000000000000000000000',
      alm: pool.alm || '0x0000000000000000000000000000000000000000',
      root: pool.root || '0x0000000000000000000000000000000000000000',
    };
  }
}


