import { CHAIN_CONFIGS } from './config/chains';
import { RewardsModule } from './modules/rewards';
import { PoolsModule } from './modules/pools';
import { VeNFTModule } from './modules/veNFT';
import { RelayModule } from './modules/relay';
import type { ChainConfig, ModuleInitConfig } from './types';

export class VelodromeSDK {
  public readonly chains: ChainConfig[];
  public readonly config: ModuleInitConfig;
  public readonly rewards: RewardsModule;
  public readonly pools: PoolsModule;
  public readonly veNFT: VeNFTModule;
  public readonly relay: RelayModule;

  constructor(options: { chains?: ChainConfig[]; rpcOverrides?: Record<number, string>; timeout?: number; retryCount?: number } = {}) {
    const { chains = CHAIN_CONFIGS, rpcOverrides = {}, timeout = 30000, retryCount = 3 } = options;
    this.chains = chains.map((chain) => ({ ...chain, rpcUrl: rpcOverrides[chain.chainId] || chain.rpcUrl }));
    this.config = { timeout, retryCount };
    this.rewards = new RewardsModule(this.chains, this.config);
    this.pools = new PoolsModule(this.chains, this.config);
    this.veNFT = new VeNFTModule(this.chains, this.config);
    this.relay = new RelayModule(this.chains, this.config);
  }

  getSupportedChains(): Array<{ chainId: number; name: string; rpcUrl: string }> {
    return this.chains.map((chain) => ({ chainId: chain.chainId, name: chain.name, rpcUrl: chain.rpcUrl }));
  }

  getChain(chainId: number): ChainConfig | null {
    return this.chains.find((chain) => chain.chainId === chainId) || null;
  }

  isChainSupported(chainId: number): boolean {
    return this.chains.some((chain) => chain.chainId === chainId);
  }
}

export function createSDK(options: ConstructorParameters<typeof VelodromeSDK>[0] = {}): VelodromeSDK {
  return new VelodromeSDK(options);
}

export { RewardsModule } from './modules/rewards';
export { PoolsModule } from './modules/pools';
export { VeNFTModule } from './modules/veNFT';
export { RelayModule } from './modules/relay';
export * from './utils/format';
export { CHAIN_CONFIGS } from './config/chains';
export default VelodromeSDK;


