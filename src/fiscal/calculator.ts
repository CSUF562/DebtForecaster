export function toCents(input: string): bigint {
  if (!/^\d{1,24}(\.\d{1,2})?$/.test(input)) throw new Error("Enter a nonnegative dollar amount with at most two decimal places.");
  const [whole, fraction = ""] = input.split(".");
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
}
export function formatCents(value: bigint): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  return (negative ? "-" : "") + "$" + (absolute / 100n).toLocaleString("en-US") + "." + (absolute % 100n).toString().padStart(2, "0");
}
export function calculateDebt(publicDebt: string, intragov: string, prior?: string) {
  const total = toCents(publicDebt) + toCents(intragov);
  return { total: formatCents(total), change: prior ? formatCents(total - toCents(prior)) : null };
}
