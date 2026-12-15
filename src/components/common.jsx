import {EqualIcon, ShieldAlertIcon, ShieldCheckIcon, TrendIcon} from "./icons.jsx";

export function DeltaMark({delta, className = ""}) {
  if (delta == null) {
    return (
      <span
        aria-label="无对比数据"
        className={`font-mono text-xs text-muted ${className}`}
        title="无对比数据"
      >
        —
      </span>
    );
  }

  if (delta === 0) {
    return (
      <span
        aria-label="与美国价格相同"
        className={`price-same inline-flex items-center gap-1 font-mono text-xs tabular-nums ${className}`}
        title="与美国价格相同"
      >
        <EqualIcon className="size-3" />
        0%
      </span>
    );
  }

  const cheaper = delta < 0;
  return (
    <span
      aria-label={`比美国${cheaper ? "低" : "高"} ${Math.abs(delta)}%`}
      className={`${cheaper ? "price-less" : "price-more"} inline-flex items-center gap-1 font-mono text-xs tabular-nums ${className}`}
      title={`比美国${cheaper ? "低" : "高"} ${Math.abs(delta)}%`}
    >
      <TrendIcon className="size-3" down={cheaper} />
      {Math.abs(delta)}%
    </span>
  );
}

export function RiskIcon({risk, className = "size-4"}) {
  const medium = risk === "medium";
  const label = medium ? "账户风险：中" : "账户风险：低";
  return (
    <span
      aria-label={label}
      className={medium ? "risk-medium inline-flex" : "risk-low inline-flex"}
      role="img"
      title={label}
    >
      {medium ? <ShieldAlertIcon className={className} /> : <ShieldCheckIcon className={className} />}
    </span>
  );
}

export function compareLabel(pct) {
  if (pct == null) return null;
  if (pct === 0) return "与美国相同";
  return `比美国${pct < 0 ? "低" : "高"} ${Math.abs(pct)}%`;
}

export function priceToneClass(pct) {
  if (pct == null) return "";
  if (pct === 0) return "price-same";
  return pct < 0 ? "price-less" : "price-more";
}
