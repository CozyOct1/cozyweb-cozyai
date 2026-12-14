import {Card, Chip} from "@heroui/react";

import {CodeBadge} from "./common.jsx";
import {TrendIcon} from "./icons.jsx";

export default function Changes({product}) {
  const changes = product.changes || [];

  return (
    <section className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-5 py-8 sm:px-7" id="changes">
      <h2 className="mb-3 text-xl font-bold tracking-tight">调价</h2>

      {changes.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
          {changes.map((c) => (
            <Card key={`${c.code}-${c.plan}-${c.date}-${c.to}`} variant="secondary">
              <Card.Header className="flex flex-row items-center gap-2">
                <CodeBadge code={c.code} />
                <span className="text-sm font-medium">{c.name}</span>
                <time className="ms-auto text-[11px] text-muted tabular-nums" dateTime={c.date}>
                  {c.date}
                </time>
              </Card.Header>
              <Card.Content>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold tabular-nums">
                  <span className="whitespace-nowrap text-muted line-through decoration-1">
                    {c.from}
                  </span>
                  <svg
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-muted"
                    fill="none"
                    viewBox="0 0 20 20"
                  >
                    <path
                      d="M4 10h12M12 5l5 5-5 5"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.6"
                    />
                  </svg>
                  <span className="whitespace-nowrap">{c.to}</span>
                </div>
              </Card.Content>
              <Card.Footer>
                <Chip color={c.pct < 0 ? "success" : "danger"} size="sm" variant="soft">
                  <TrendIcon className="size-3" down={c.pct < 0} />
                  <span className="tabular-nums">{Math.abs(c.pct)}%</span>
                </Chip>
              </Card.Footer>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted">—</p>
      )}
    </section>
  );
}
