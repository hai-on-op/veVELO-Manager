"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useVeNFTSugarById } from "@/hooks/use-venft-sugar";
import { useRewardsWithPools } from "@/hooks/use-rewards-with-pools";
import { useRewardsWithPoolsQuery } from "@/hooks/use-rewards-with-pools-query";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAmount } from "@/sugar-sdk/utils/format";
import { useClaimRewards } from "@/hooks/use-claim-rewards";

type RewardEntry = {
  tokenId: string;
  bribeContracts: string;
  status: "claimed" | "unclaimed";
};

export default function RewardEntries({
  managerAddress,
  sugarAddress,
  managedTokenIds,
}: {
  managerAddress?: `0x${string}`;
  sugarAddress?: `0x${string}`;
  managedTokenIds?: readonly bigint[] | null;
}) {
  const [rewardEntries, setRewardEntries] = useState<RewardEntry[]>([]);

  // Keep reward entries in sync with the set of veNFTs held by the manager.
  useEffect(() => {
    if (!managedTokenIds) return;
    setRewardEntries((prev) => {
      const next: RewardEntry[] = managedTokenIds.map((id) => {
        const tokenIdStr = `#${id.toString()}`;
        const existing = prev.find((e) => e.tokenId === tokenIdStr);
        return (
          existing ?? {
            tokenId: tokenIdStr,
            bribeContracts: "",
            status: "unclaimed",
          }
        );
      });
      return next;
    });
  }, [managedTokenIds]);

  return (
    <>
      {rewardEntries.map((entry, index) => (
        <Card key={entry.tokenId}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CardTitle className="text-lg">veNFT tokenId</CardTitle>
                <Input
                  value={entry.tokenId}
                  onChange={(e) => {
                    const newEntries = [...rewardEntries];
                    newEntries[index].tokenId = e.target.value;
                    setRewardEntries(newEntries);
                  }}
                  className="w-24 font-mono text-sm"
                />
              </div>
              {/*<Badge
                variant={entry.status === "claimed" ? "secondary" : "default"}
              >
                {entry.status === "claimed" ? "Claimed" : "Unclaimed"}
              </Badge>*/}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Log sugar data for this veNFT */}
            <VeNFTSugarLogger
              sugarAddress={sugarAddress}
              tokenIdDisplay={entry.tokenId}
            />
            <RewardsData tokenIdDisplay={entry.tokenId} />

            <div className="flex items-center justify-between gap-3">
              <LoggerButton tokenIdDisplay={entry.tokenId} />
              <div className="flex justify-end">
                <ClaimButton managerAddress={managerAddress} tokenIdDisplay={entry.tokenId} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
}

function parseTokenIdToBigInt(value: string): bigint | undefined {
  const numeric = value.trim().replace(/[^0-9]/g, "");
  if (!numeric) return undefined;
  try {
    return BigInt(numeric);
  } catch {
    return undefined;
  }
}

function VeNFTSugarLogger({
  sugarAddress,
  tokenIdDisplay,
}: {
  sugarAddress?: `0x${string}`;
  tokenIdDisplay: string;
}) {
  const id = parseTokenIdToBigInt(tokenIdDisplay);
  const { data } = useVeNFTSugarById(sugarAddress, id);

  useEffect(() => {
    if (typeof id === "bigint" && data) {
      // eslint-disable-next-line no-console
      console.log("veNFT sugar data", `#${id.toString()}`, data);
    }
  }, [id, data]);

  return null;
}

function LoggerButton({ tokenIdDisplay }: { tokenIdDisplay: string }) {
  const id = parseTokenIdToBigInt(tokenIdDisplay);
  const { mutateAsync, isPending } = useRewardsWithPools();

  return (
    <Button
      variant="outline"
      disabled={typeof id !== "bigint" || isPending}
      onClick={async () => {
        if (typeof id !== "bigint") return;
        try {
          const result = await mutateAsync({ veNftId: id });

          console.log("result", result);

          // Structured console output matching the SDK example's spirit
          // eslint-disable-next-line no-console
          console.log(
            `\n🔍 Rewards with pool details for veNFT #${id.toString()}\n`
          );
          // eslint-disable-next-line no-console
          console.log(`Total Rewards: ${result.metadata.totalRewards}`);
          // eslint-disable-next-line no-console
          console.log("Chains with rewards:");
          result.chainResults
            .filter((c) => c.success && (c.totalRewards || 0) > 0)
            .forEach((chain) => {
              // eslint-disable-next-line no-console
              console.log(
                `\n  📍 ${chain.chainName}: ${chain.totalRewards} rewards`
              );
              if ((chain.rewards?.length || 0) > 0) {
                const reward = chain.rewards![0];
                if (reward.poolDetails) {
                  // eslint-disable-next-line no-console
                  console.log(`     Pool: ${reward.poolDetails.symbol}`);
                  // eslint-disable-next-line no-console
                  console.log(`     Type: ${reward.poolDetails.type}`);
                  // eslint-disable-next-line no-console
                  console.log(
                    `     Token0: ${reward.poolDetails.token0.address}`
                  );
                  // eslint-disable-next-line no-console
                  console.log(
                    `     Token1: ${reward.poolDetails.token1.address}`
                  );
                  // eslint-disable-next-line no-console
                  console.log(
                    `     Reserve0: ${reward.poolDetails.token0.reserve}`
                  );
                  // eslint-disable-next-line no-console
                  console.log(
                    `     Reserve1: ${reward.poolDetails.token1.reserve}`
                  );
                }
              }
            });

          // Simple aggregation examples
          const allRewardsFlat = result.chainResults
            .filter((c) => c.success)
            .flatMap((c) => c.rewards || [])
            .filter((r) => r.poolDetails);

          const countsByType = allRewardsFlat.reduce<Record<string, number>>(
            (acc, r) => {
              const t = r.poolDetails!.type;
              acc[t] = (acc[t] || 0) + 1;
              return acc;
            },
            {}
          );
          // eslint-disable-next-line no-console
          console.log("\nPool type counts:", countsByType);
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error("Failed to fetch rewards with pools:", err);
        }
      }}
    >
      {isPending ? "Loading..." : "Log token data"}
    </Button>
  );
}

function RewardsData({ tokenIdDisplay }: { tokenIdDisplay: string }) {
  const id = parseTokenIdToBigInt(tokenIdDisplay);
  const { data, isLoading, error } = useRewardsWithPoolsQuery(id);

  if (typeof id !== "bigint") {
    return (
      <div className="text-sm text-muted-foreground">Enter a valid veNFT id to view rewards.</div>
    );
  }
  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Loading rewards…</div>;
  }
  if (error) {
    return <div className="text-sm text-destructive">Failed to load rewards.</div>;
  }
  if (!data) return null;

  const rows = data.chainResults
    .filter((c) => c.success)
    .flatMap((c) => (c.rewards || []).map((r) => ({ chain: c.chainName, ...r })));

  const totalsByToken = rows.reduce<Record<string, bigint>>((acc, r) => {
    const key = r.tokenAddress.toLowerCase();
    const amt = BigInt(r.amount);
    acc[key] = (acc[key] || 0n) + amt;
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground">
        {data.metadata.totalRewards} rewards across {data.metadata.successfulChains} chains
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Chain</TableHead>
              <TableHead>Pool</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Reward Token</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => (
              <TableRow key={`${r.poolAddress}-${r.tokenAddress}-${i}`}>
                <TableCell>{r.chain}</TableCell>
                <TableCell className="font-mono text-xs">
                  {r.poolDetails?.symbol || r.poolAddress}
                </TableCell>
                <TableCell className="capitalize">{r.rewardType}</TableCell>
                <TableCell className="font-mono text-xs">{r.tokenAddress}</TableCell>
                <TableCell className="text-right font-mono text-xs">{r.amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableCaption>Rewards with pool details</TableCaption>
        </Table>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium">Totals by reward token</div>
        <div className="space-y-2">
          {Object.entries(totalsByToken).map(([token, total]) => (
            <div key={token} className="w-full flex items-center justify-between rounded-md border px-3 py-2">
              <span className="font-mono text-sm break-all pr-4">{token}</span>
              <span className="font-mono text-sm">{formatAmount(total, 18)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ClaimButton({ managerAddress, tokenIdDisplay }: { managerAddress?: `0x${string}`; tokenIdDisplay: string }) {
  const id = parseTokenIdToBigInt(tokenIdDisplay);
  const { data } = useRewardsWithPoolsQuery(id);
  const { mutateAsync, isPending } = useClaimRewards();
  const [justClaimed, setJustClaimed] = useState(false);

  const prepareClaim = () => {
    if (!data || typeof id !== "bigint") return { bribes: [] as `0x${string}`[], tokens: [] as `0x${string}`[][] };

    // Build claim arrays: for Optimism (10) use fee/bribe directly; for others use root mapping if present
    const bribes: `0x${string}`[] = [];
    const tokens: `0x${string}`[][] = [];

    data.chainResults
      .filter((c) => c.success && (c.rewards?.length || 0) > 0)
      .forEach((chain) => {
        const isOptimism = chain.chainId === 10;
        const groupedByRewardContract = new Map<string, Set<`0x${string}`>>();

        (chain.rewards || []).forEach((r) => {
          const pool = r.poolDetails;
          const feeContract = isOptimism ? r.feeAddress : pool?.rootRewards?.fee || r.feeAddress;
          const bribeContract = isOptimism ? r.bribeAddress : pool?.rootRewards?.bribe || r.bribeAddress;

          // Add fee reward token under fee contract
          if (feeContract && feeContract !== "0x0000000000000000000000000000000000000000") {
            const key = feeContract.toLowerCase();
            if (!groupedByRewardContract.has(key)) groupedByRewardContract.set(key, new Set());
            groupedByRewardContract.get(key)!.add(r.tokenAddress as `0x${string}`);
          }
          // Add bribe reward token under bribe contract
          if (bribeContract && bribeContract !== "0x0000000000000000000000000000000000000000") {
            const key = bribeContract.toLowerCase();
            if (!groupedByRewardContract.has(key)) groupedByRewardContract.set(key, new Set());
            groupedByRewardContract.get(key)!.add(r.tokenAddress as `0x${string}`);
          }
        });

        // Push into arrays in stable order
        Array.from(groupedByRewardContract.entries()).forEach(([contract, tokenSet]) => {
          bribes.push(contract as `0x${string}`);
          tokens.push(Array.from(tokenSet));
        });
      });

    return { bribes, tokens };
  };

  return (
    <Button
      variant={isPending ? "secondary" : justClaimed ? "secondary" : "default"}
      disabled={!managerAddress || typeof id !== "bigint" || isPending}
      onClick={async () => {
        if (!managerAddress || typeof id !== "bigint") return;
        const { bribes, tokens } = prepareClaim();
        // eslint-disable-next-line no-console
        console.log("Claim inputs:", { bribes, tokens, tokenId: id.toString() });
        try {
          await mutateAsync({ managerAddress, tokenId: id, bribeContracts: bribes, tokens });
          setJustClaimed(true);
          setTimeout(() => setJustClaimed(false), 2500);
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error("Claim error", e);
        }
      }}
    >
      {isPending ? "Claiming..." : justClaimed ? "Claimed!" : "Claim"}
    </Button>
  );
}
