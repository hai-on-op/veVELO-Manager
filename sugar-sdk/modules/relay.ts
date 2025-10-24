import { createClient } from '../client';
import { RELAY_SUGAR_ABI } from '../config/abis';
import { getRootChains } from '../config/chains';
import type { ChainConfig, ModuleInitConfig, RelayItem, ChainResult } from '../types';

const DEFAULT_LIMIT = 1000;

export class RelayModule {
  private readonly chains: ChainConfig[];
  private readonly config: ModuleInitConfig;

  constructor(chains: ChainConfig[], config: ModuleInitConfig) {
    this.chains = chains;
    this.config = config;
  }

  async getAllRelays(chainId: number, options: { limit?: number; offset?: number } = {}): Promise<RelayItem[]> {
    const { limit = DEFAULT_LIMIT, offset = 0 } = options;
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) throw new Error(`Chain ${chainId} not found in configuration`);
    if (!chain.contracts.relaySugar) throw new Error(`RelaySugar not deployed on chain ${chain.name}. Only root chains have relays.`);

    const client = createClient(chain, this.config);
    try {
      const relays = await client.readContract({
        address: chain.contracts.relaySugar,
        abi: RELAY_SUGAR_ABI as any,
        functionName: 'all',
        args: [BigInt(limit), BigInt(offset)],
      }) as any[];
      return relays.map((relay) => this._formatRelay(relay, chain));
    } catch (error: any) {
      throw new Error(`Failed to query relays: ${error.message}`);
    }
  }

  async getAllRelaysAcrossChains(options: { limit?: number; offset?: number } = {}): Promise<{ metadata: { queriedAt: string; totalChains: number; successfulChains: number; totalRelays: number }; chainResults: ChainResult<RelayItem>[] }> {
    const { limit = DEFAULT_LIMIT, offset = 0 } = options;
    const rootChains = getRootChains();
    const results = await Promise.all(
      rootChains.map(async (chain) => {
        if (!chain.contracts.relaySugar) {
          return { chainId: chain.chainId, chainName: chain.name, success: false, error: 'RelaySugar not deployed', relays: [] as RelayItem[] };
        }
        try {
          const relays = await this.getAllRelays(chain.chainId, { limit, offset });
          return { chainId: chain.chainId, chainName: chain.name, success: true, relays } as ChainResult<RelayItem>;
        } catch (error: any) {
          return { chainId: chain.chainId, chainName: chain.name, success: false, error: error.message, relays: [] as RelayItem[] };
        }
      })
    );
    const totalRelays = results.reduce((sum, r) => sum + ((r.relays || []).length), 0);
    const successfulChains = results.filter((r) => r.success).length;
    return { metadata: { queriedAt: new Date().toISOString(), totalChains: results.length, successfulChains, totalRelays }, chainResults: results };
  }

  private _formatRelay(relay: any, chain: ChainConfig): RelayItem {
    return {
      chainId: chain.chainId,
      chainName: chain.name,
      venftId: relay.venft_id.toString(),
      decimals: relay.decimals,
      amount: relay.amount.toString(),
      votingAmount: relay.voting_amount.toString(),
      votedAt: relay.voted_at.toString(),
      votes: relay.votes,
      token: relay.token,
      relay: relay.relay,
      inactive: relay.inactive,
    };
  }
}


