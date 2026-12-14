export const FALLBACK_RATE = 6.7;

export const fmtNum = (n) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function fmtDay(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d
    .toLocaleDateString("zh-CN", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/\//g, "-");
}

export function money(cny, rate, currency) {
  if (cny == null) return "—";
  if (currency === "usd") return "$" + fmtNum(cny / (rate || FALLBACK_RATE));
  return "¥" + fmtNum(cny);
}

export const priceOf = (row, key) => row.prices?.[key]?.cny ?? null;

export const localOf = (row, key) => row.prices?.[key]?.local ?? "—";

export function cheapestRow(rows, key) {
  let best = null;
  for (const row of rows) {
    const value = priceOf(row, key);
    if (value == null) continue;
    if (!best || value < priceOf(best, key)) best = row;
  }
  return best;
}
