import {Chip} from "@heroui/react";

import {EqualIcon, ShieldAlertIcon, ShieldCheckIcon, TrendIcon} from "./icons.jsx";

export function DeltaChip({delta}) {
  if (delta == null) {
    return (
      <Chip aria-label="无对比数据" color="default" size="sm" title="无对比数据" variant="soft">
        —
      </Chip>
    );
  }

  if (delta === 0) {
    return (
      <Chip
        aria-label="与美国价格相同"
        color="default"
        size="sm"
        title="与美国价格相同"
        variant="secondary"
      >
        <EqualIcon className="size-3" />
        <span className="tabular-nums">0%</span>
        <span className="sr-only">与美国价格相同</span>
      </Chip>
    );
  }

  const cheaper = delta < 0;
  return (
    <Chip
      color={cheaper ? "success" : "danger"}
      size="sm"
      title={`比美国${cheaper ? "低" : "高"} ${Math.abs(delta)}%`}
      variant="soft"
    >
      <TrendIcon className="size-3" down={cheaper} />
      <span className="tabular-nums">{Math.abs(delta)}%</span>
      <span className="sr-only">{cheaper ? "低于美国标价" : "高于美国标价"}</span>
    </Chip>
  );
}

export function RiskChip({risk}) {
  const medium = risk === "medium";
  const label = medium ? "账户风险：中" : "账户风险：低";
  return (
    <Chip
      aria-label={label}
      color={medium ? "warning" : "success"}
      size="sm"
      title={label}
      variant="soft"
    >
      {medium ? (
        <ShieldAlertIcon className="size-3.5" />
      ) : (
        <ShieldCheckIcon className="size-3.5" />
      )}
      <span className="sr-only">{medium ? "中" : "低"}</span>
    </Chip>
  );
}

export function CodeBadge({code}) {
  return (
    <span className="inline-flex h-5 min-w-6 items-center justify-center rounded bg-surface-secondary px-1 text-[11px] font-semibold tracking-wide text-foreground tabular-nums">
      {code}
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
