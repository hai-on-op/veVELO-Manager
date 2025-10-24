"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { getChainPublicClient, getEnvPublicClient } from "@/lib/rpc-client";
import VeNFTRewardsSugarAbi from "@/abis/VeNFTRewardsSugar.json";
import { getRewardsSugarAddress, DEFAULT_SUGAR_CHAIN_ID } from "@/lib/sugar";

export interface RewardItem {
  venft_id: bigint;
  lp: `0x${string}`;
  amount: bigint;
  token: `0x${string}`;
  fee: `0x${string}`;
  bribe: `0x${string}`;
}

export function useRewards(
  limit: number | undefined,
  offset: number | undefined,
  venftId: bigint | undefined,
  opts?: { chainId?: number; sugarAddressOverride?: `0x${string}` }
) {
  const wagmiClient = usePublicClient();
  const chainId = opts?.chainId ?? DEFAULT_SUGAR_CHAIN_ID;
  const client = getChainPublicClient(chainId, wagmiClient);
  const sugarAddress = (opts?.sugarAddressOverride ??
    getRewardsSugarAddress(chainId)) as `0x${string}` | undefined;

  return useQuery<RewardItem[]>({
    queryKey: [
      "veRewardsList",
      chainId,
      sugarAddress,
      limit,
      offset,
      venftId?.toString(),
    ],
    enabled:
      !!client &&
      !!sugarAddress &&
      typeof venftId === "bigint" &&
      typeof limit === "number" &&
      typeof offset === "number",
    queryFn: async () => {
      if (
        !client ||
        !sugarAddress ||
        typeof venftId !== "bigint" ||
        typeof limit !== "number" ||
        typeof offset !== "number"
      )
        return [];

        try {
          console.log('fetching rewards', chainId, sugarAddress, venftId, limit, offset);
          const data = (await client.readContract({
            address: sugarAddress,
            abi: VeNFTRewardsSugarAbi as any,
            functionName: "rewards",
            args: [BigInt(limit), BigInt(offset), venftId],
          })) as any[];
    
          console.log('rewards', data);
        } catch (error) {
          console.log('error', error);
          return [];
        }

        console.log('fetching rewards', chainId, sugarAddress, venftId, limit, offset);
      const data = (await client.readContract({
        address: sugarAddress,
        abi: VeNFTRewardsSugarAbi as any,
        functionName: "rewards",
        args: [BigInt(limit), BigInt(offset), venftId],
      })) as any[];

      console.log('rewards', data);
      return (data ?? []).map((r) => ({
        venft_id: BigInt(r.venft_id),
        lp: r.lp,
        amount: BigInt(r.amount),
        token: r.token,
        fee: r.fee,
        bribe: r.bribe,
      }));
    },
    initialData: [],
    staleTime: 15_000,
  });
}

export function useRewardsByAddress(
  venftId: bigint | undefined,
  pool: `0x${string}` | undefined,
  opts?: { chainId?: number; sugarAddressOverride?: `0x${string}` }
) {
  const wagmiClient = usePublicClient();
  const chainId = opts?.chainId ?? DEFAULT_SUGAR_CHAIN_ID;
  const client = getChainPublicClient(chainId, wagmiClient);
  const sugarAddress = (opts?.sugarAddressOverride ??
    getRewardsSugarAddress(chainId)) as `0x${string}` | undefined;

  console.log("sugarADdress, ", sugarAddress);

  return useQuery<RewardItem[]>({
    queryKey: [
      "veRewardsByAddress",
      chainId,
      sugarAddress,
      venftId?.toString(),
      pool,
    ],
    enabled:
      !!client && !!sugarAddress && typeof venftId === "bigint" && !!pool,
    queryFn: async () => {
      if (!client || !sugarAddress || typeof venftId !== "bigint" || !pool)
        return [];
      const data = (await client.readContract({
        address: sugarAddress,
        abi: VeNFTRewardsSugarAbi as any,
        functionName: "rewardsByAddress",
        args: [venftId, pool],
      })) as any[];

      return (data ?? []).map((r) => ({
        venft_id: BigInt(r.venft_id),
        lp: r.lp,
        amount: BigInt(r.amount),
        token: r.token,
        fee: r.fee,
        bribe: r.bribe,
      }));
    },
    initialData: [],
    staleTime: 15_000,
  });
}

export function useForRoot(
  rootPool: `0x${string}` | undefined,
  opts?: { chainId?: number; sugarAddressOverride?: `0x${string}` }
) {
  const wagmiClient = usePublicClient();
  const chainId = opts?.chainId ?? DEFAULT_SUGAR_CHAIN_ID;
  const client = getChainPublicClient(chainId, wagmiClient);
  const sugarAddress = (opts?.sugarAddressOverride ??
    getRewardsSugarAddress(chainId)) as `0x${string}` | undefined;

  return useQuery<
    | { gauge: `0x${string}`; fee: `0x${string}`; bribe: `0x${string}` }
    | undefined
  >({
    queryKey: ["veRewardsForRoot", chainId, sugarAddress, rootPool],
    enabled: !!client && !!sugarAddress && !!rootPool,
    queryFn: async () => {
      if (!client || !sugarAddress || !rootPool) return undefined;
      const data = (await client.readContract({
        address: sugarAddress,
        abi: VeNFTRewardsSugarAbi as any,
        functionName: "forRoot",
        args: [rootPool],
      })) as `0x${string}`[];

      if (!Array.isArray(data) || data.length < 3) return undefined;
      return { gauge: data[0], fee: data[1], bribe: data[2] };
    },
    staleTime: 60_000,
  });
}
