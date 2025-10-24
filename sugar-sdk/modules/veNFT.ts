import { createClient } from '../client';
import { VE_SUGAR_ABI } from '../config/abis';
import { getRootChains } from '../config/chains';
import type { ChainConfig, ModuleInitConfig, VeNFTItem, ChainResult } from '../types';

const DEFAULT_LIMIT = 1000;

export class VeNFTModule {
  private readonly chains: ChainConfig[];
  private readonly config: ModuleInitConfig;

  constructor(chains: ChainConfig[], config: ModuleInitConfig) {
    this.chains = chains;
    this.config = config;
  }

  async getAllVeNFTs(chainId: number, options: { limit?: number; offset?: number } = {}): Promise<VeNFTItem[]> {
    const { limit = DEFAULT_LIMIT, offset = 0 } = options;
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) throw new Error(`Chain ${chainId} not found in configuration`);
    if (!chain.contracts.veSugar) throw new Error(`VeSugar not deployed on chain ${chain.name}. Only root chains have veNFTs.`);
    const client = createClient(chain, this.config);
    try {
      const veNFTs = await client.readContract({
        address: chain.contracts.veSugar,
        abi: VE_SUGAR_ABI as any,
        functionName: 'all',
        args: [BigInt(limit), BigInt(offset)],
      }) as any[];
      return veNFTs.map((nft) => this._formatVeNFT(nft, chain));
    } catch (error: any) {
      throw new Error(`Failed to query veNFTs: ${error.message}`);
    }
  }

  async getAllVeNFTsAcrossChains(options: { limit?: number; offset?: number } = {}): Promise<{ metadata: { queriedAt: string; totalChains: number; successfulChains: number; totalVeNFTs: number }; chainResults: ChainResult<VeNFTItem>[] }> {
    const { limit = DEFAULT_LIMIT, offset = 0 } = options;
    const rootChains = getRootChains();
    const results = await Promise.all(
      rootChains.map(async (chain) => {
        if (!chain.contracts.veSugar) {
          return { chainId: chain.chainId, chainName: chain.name, success: false, error: 'VeSugar not deployed', veNFTs: [] as VeNFTItem[] };
        }
        try {
          const veNFTs = await this.getAllVeNFTs(chain.chainId, { limit, offset });
          return { chainId: chain.chainId, chainName: chain.name, success: true, veNFTs } as ChainResult<VeNFTItem>;
        } catch (error: any) {
          return { chainId: chain.chainId, chainName: chain.name, success: false, error: error.message, veNFTs: [] as VeNFTItem[] };
        }
      })
    );
    const totalVeNFTs = results.reduce((sum, r) => sum + ((r.veNFTs || []).length), 0);
    const successfulChains = results.filter((r) => r.success).length;
    return { metadata: { queriedAt: new Date().toISOString(), totalChains: results.length, successfulChains, totalVeNFTs }, chainResults: results };
  }

  async getVeNFTById(chainId: number, veNftId: number): Promise<VeNFTItem> {
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) throw new Error(`Chain ${chainId} not found in configuration`);
    if (!chain.contracts.veSugar) throw new Error(`VeSugar not deployed on chain ${chain.name}`);
    const client = createClient(chain, this.config);
    try {
      const veNFT: any = await client.readContract({
        address: chain.contracts.veSugar,
        abi: VE_SUGAR_ABI as any,
        functionName: 'byId',
        args: [BigInt(veNftId)],
      });
      return this._formatVeNFT(veNFT, chain);
    } catch (error: any) {
      throw new Error(`Failed to query veNFT: ${error.message}`);
    }
  }

  async getVeNFTsByAccount(chainId: number, account: string): Promise<VeNFTItem[]> {
    const chain = this.chains.find((c) => c.chainId === chainId);
    if (!chain) throw new Error(`Chain ${chainId} not found in configuration`);
    if (!chain.contracts.veSugar) throw new Error(`VeSugar not deployed on chain ${chain.name}`);
    const client = createClient(chain, this.config);
    try {
      const veNFTs = await client.readContract({
        address: chain.contracts.veSugar,
        abi: VE_SUGAR_ABI as any,
        functionName: 'byAccount',
        args: [account],
      }) as any[];
      return veNFTs.map((nft) => this._formatVeNFT(nft, chain));
    } catch (error: any) {
      throw new Error(`Failed to query veNFTs by account: ${error.message}`);
    }
  }

  private _formatVeNFT(nft: any, chain: ChainConfig): VeNFTItem {
    return {
      chainId: chain.chainId,
      chainName: chain.name,
      id: nft.id.toString(),
      account: nft.account,
      decimals: nft.decimals,
      amount: nft.amount.toString(),
      votingAmount: nft.voting_amount.toString(),
      rebaseAmount: nft.rebase_amount.toString(),
      expiresAt: nft.expires_at.toString(),
      votedAt: nft.voted_at.toString(),
      votes: nft.votes,
      token: nft.token,
      permanent: nft.permanent,
    };
    }
}


