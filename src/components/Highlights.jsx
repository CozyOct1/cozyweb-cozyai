import {Card} from "@heroui/react";

import {cheapestRow, localOf, money, priceOf} from "../lib/format.js";
import {compareLabel, DeltaChip, priceToneClass} from "./common.jsx";
import {Flag} from "./media.jsx";
import {GlobeIcon} from "./icons.jsx";

export default function Highlights({product, rate, currency}) {
  const rows = product.appstore || [];
  const us = rows.find((r) => r.code === "US") || rows[0];

  const cards = rows.length
    ? product.plans
        .map((plan) => {
          const best = cheapestRow(rows, plan.key);
          if (!best) return null;
          const base = us ? priceOf(us, plan.key) : null;
          const pct = base ? Math.round((priceOf(best, plan.key) / base - 1) * 100) : null;
          return {plan, best, pct};
        })
        .filter(Boolean)
    : [];

  return (
    <section className="mx-auto w-full max-w-[1180px] px-5 pb-4 sm:px-7">
      {cards.length ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
          {cards.map(({plan, best, pct}, index) => (
            <Card key={plan.key} variant={index === 0 ? "default" : "secondary"}>
              <Card.Header className="flex flex-row items-center justify-between gap-2">
                <span className="text-sm font-medium text-muted">{plan.label}</span>
                <DeltaChip delta={pct} />
              </Card.Header>
              <Card.Content>
                <p
                  className={`text-[1.6rem] leading-tight font-bold tracking-tight tabular-nums ${priceToneClass(pct)}`}
                  title={`本地标价 ${localOf(best, plan.key)}/月${compareLabel(pct) ? ` · ${compareLabel(pct)}` : ""}`}
                >
                  {money(priceOf(best, plan.key), rate, currency)}
                  <span className="ms-1 text-xs font-medium text-muted">/月</span>
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                  <Flag code={best.code} className="w-4" />
                  <span className="font-medium text-foreground">{best.name}</span>
                </div>
              </Card.Content>
            </Card>
          ))}
        </div>
      ) : (
        <Card variant="secondary">
          <Card.Content className="flex flex-row items-center gap-2 text-sm text-muted">
            <GlobeIcon className="size-4" />
            <span>暂无商店价格</span>
          </Card.Content>
        </Card>
      )}
    </section>
  );
}
