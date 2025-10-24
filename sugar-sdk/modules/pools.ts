import { createClient } from '../client';
import { LP_SUGAR_ABI } from '../config/abis';
import type { ChainConfig, ModuleInitConfig, PoolBasic, ChainResult } from '../types';

const DEFAULT_LIMIT = 1000;

export class PoolsModule {
  private readonly chains: ChainConfig[];
  private readonly config: ModuleInitConfig;

  constructor(chains: ChainConfig[], config: ModuleInitConfig) {
    this.chains = chains;
    this.config = config;
  }

  async getAllPools(chainId: number, options: { limit?: number; offset?: number } = {}): Promise<PoolBasic[]> {
    const { limit = DEFAULT_LIMIT, offset = 0 } = options;
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) throw new Error(`Chain ${chainId} not found in configuration`);
    if (!chain.contracts.lpSugar) throw new Error(`LpSugar not deployed on chain ${chain.name}`);

    const client = createClient(chain, this.config);
    try {
      const pools = await client.readContract({
        address: chain.contracts.lpSugar,
        abi: LP_SUGAR_ABI as any,
        functionName: 'all',
        args: [BigInt(limit), BigInt(offset)],
      }) as any[];
      return pools.map((pool) => this._formatPool(pool, chain));
    } catch (error: any) {
      throw new Error(`Failed to query pools: ${error.message}`);
    }
  }

  async getAllPoolsAcrossChains(options: { limit?: number; offset?: number } = {}): Promise<{ metadata: { queriedAt: string; totalChains: number; successfulChains: number; totalPools: number }; chainResults: ChainResult<PoolBasic>[] }> {
    const { limit = DEFAULT_LIMIT, offset = 0 } = options;
    const results = await Promise.all(
      this.chains.map(async (chain) => {
        if (!chain.contracts.lpSugar) {
          return { chainId: chain.chainId, chainName: chain.name, success: false, error: 'LpSugar not deployed', pools: [] as PoolBasic[] };
        }
        try {
          const pools = await this.getAllPools(chain.chainId, { limit, offset });
          return { chainId: chain.chainId, chainName: chain.name, success: true, pools } as ChainResult<PoolBasic>;
        } catch (error: any) {
          return { chainId: chain.chainId, chainName: chain.name, success: false, error: error.message, pools: [] as PoolBasic[] };
        }
      })
    );
    const totalPools = results.reduce((sum, r) => sum + ((r.pools || []).length), 0);
    const successfulChains = results.filter((r) => r.success).length;
    return { metadata: { queriedAt: new Date().toISOString(), totalChains: results.length, successfulChains, totalPools }, chainResults: results };
  }

  async getPoolByIndex(chainId: number, index: number): Promise<PoolBasic> {
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) throw new Error(`Chain ${chainId} not found in configuration`);
    if (!chain.contracts.lpSugar) throw new Error(`LpSugar not deployed on chain ${chain.name}`);
    const client = createClient(chain, this.config);
    try {
      const pool: any = await client.readContract({
        address: chain.contracts.lpSugar,
        abi: LP_SUGAR_ABI as any,
        functionName: 'byIndex',
        args: [BigInt(index)],
      });
      return this._formatPool(pool, chain);
    } catch (error: any) {
      throw new Error(`Failed to query pool: ${error.message}`);
    }
  }

  private _formatPool(pool: any, chain: ChainConfig): PoolBasic {
    return {
      chainId: chain.chainId,
      chainName: chain.name,
      address: pool.lp,
      symbol: pool.symbol,
      decimals: pool.decimals,
      stable: pool.stable,
      totalSupply: pool.total_supply.toString(),
      token0: { address: pool.token0, reserve: pool.reserve0.toString(), claimable: pool.claimable0.toString() },
      token1: { address: pool.token1, reserve: pool.reserve1.toString(), claimable: pool.claimable1.toString() },
      gauge: { address: pool.gauge, totalSupply: pool.gauge_total_supply.toString(), alive: pool.gauge_alive },
      fee: pool.fee,
      bribe: pool.bribe,
      factory: pool.factory,
      emissions: pool.emissions.toString(),
      emissionsToken: pool.emissions_token,
    };
  }
}


