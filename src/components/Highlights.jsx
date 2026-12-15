import {cheapestRow, localOf, money, priceOf} from "../lib/format.js";
import {compareLabel, DeltaMark, priceToneClass} from "./common.jsx";
import {Flag} from "./media.jsx";

export default function Highlights({product, rate, currency, tab}) {
  if (tab === "play") return null;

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

  if (!cards.length) return null;

  return (
    <section
      aria-label="App Store 各档最低价"
      className="mx-auto w-full max-w-[1220px] px-5 pb-5 sm:px-8 sm:pb-7"
    >
      <div
        className="reveal overflow-hidden rounded-2xl bg-separator shadow-surface"
        style={{animationDelay: "120ms"}}
      >
        <div className="flex items-center justify-between border-b border-separator bg-surface px-4 py-2 font-mono text-[11px] tracking-[0.04em] text-muted sm:px-5">
          <span>App Store · 各档最低价</span>
          <span>较美国</span>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))] gap-px sm:grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]">
          {cards.map(({plan, best, pct}) => (
            <article key={plan.key} className="bg-surface p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[11px] tracking-[0.04em] text-muted">
                  {plan.label}
                </span>
                <DeltaMark delta={pct} />
              </div>
              <p
                className={`mt-2.5 font-mono text-[1.4rem] leading-none font-semibold tracking-[-0.055em] tabular-nums sm:mt-3 sm:text-[1.9rem] ${priceToneClass(pct)}`}
                title={`本地标价 ${localOf(best, plan.key)}/月${compareLabel(pct) ? ` · ${compareLabel(pct)}` : ""}`}
              >
                {money(priceOf(best, plan.key), rate, currency)}
                <span className="ms-1 font-sans text-xs font-medium tracking-normal text-muted">
                  /月
                </span>
              </p>
              <div className="mt-2.5 flex items-center gap-2 text-xs sm:mt-3.5">
                <Flag code={best.code} className="w-4" />
                <span className="truncate font-medium text-foreground">{best.name}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
