export function formatAmount(amount: string | bigint, decimals: number = 18): string {
  const value = BigInt(amount);
  const divisor = BigInt(10) ** BigInt(decimals);
  const whole = value / divisor;
  const fraction = value % divisor;
  if (fraction === 0n) return whole.toString();
  const fractionStr = fraction.toString().padStart(decimals, '0');
  const trimmedFraction = fractionStr.replace(/0+$/, '');
  return `${whole}.${trimmedFraction}`;
}

export function groupBy<T extends Record<string, any>>(items: T[], key: keyof T): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const groupKey = String(item[key]);
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(item);
    return acc;
  }, {});
}

export function filterBy<T extends Record<string, any>>(items: T[], key: keyof T, value: any): T[] {
  return items.filter((item) => item[key] === value);
}

export function getTotalForToken<T extends { tokenAddress: string; amount: string | bigint }>(rewards: T[], tokenAddress: string): bigint {
  return rewards
    .filter((r) => r.tokenAddress.toLowerCase() === tokenAddress.toLowerCase())
    .reduce((sum, r) => sum + BigInt(r.amount), BigInt(0));
}

export function getUnique<T extends Record<string, any>>(items: T[], key: keyof T): Set<any> {
  return new Set(items.map((item) => item[key]));
}


