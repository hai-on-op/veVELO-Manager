import { createPublicClient, http, PublicClient } from 'viem';
import type { ChainConfig, SdkClientOptions } from './types';

export function createClient(chainConfig: ChainConfig, options: SdkClientOptions = {}): PublicClient {
  const { timeout = 30000, retryCount = 3, retryDelay = 1000 } = options;

  return createPublicClient({
    chain: {
      id: chainConfig.chainId,
      name: chainConfig.name,
      network: chainConfig.name.toLowerCase(),
      nativeCurrency: {
        name: 'ETH',
        symbol: 'ETH',
        decimals: 18,
      },
      rpcUrls: {
        default: { http: [chainConfig.rpcUrl] },
        public: { http: [chainConfig.rpcUrl] },
      },
    },
    transport: http(chainConfig.rpcUrl, {
      timeout,
      retryCount,
      retryDelay,
    }),
  });
}

export function createClients(chainConfigs: ChainConfig[], options: SdkClientOptions = {}): Map<number, PublicClient> {
  const clients = new Map<number, PublicClient>();
  chainConfigs.forEach((config) => {
    clients.set(config.chainId, createClient(config, options));
  });
  return clients;
}


