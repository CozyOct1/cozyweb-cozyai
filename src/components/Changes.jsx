import {DeltaMark} from "./common.jsx";
import {Flag} from "./media.jsx";

export default function Changes({product}) {
  const changes = product.changes || [];

  return (
    <section className="mx-auto w-full max-w-[1220px] scroll-mt-20 px-5 py-8 sm:px-8" id="changes">
      <div className="mb-4 flex items-baseline gap-2.5">
        <h2 className="text-2xl leading-none font-extrabold tracking-[-0.035em]">调价</h2>
        {changes.length ? (
          <span className="font-mono text-xs text-muted tabular-nums">{changes.length}</span>
        ) : null}
      </div>

      {changes.length ? (
        <ul className="overflow-hidden divide-y divide-separator rounded-2xl bg-surface shadow-surface">
          {changes.map((c) => (
            <li
              key={`${c.code}-${c.plan}-${c.date}-${c.to}`}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_auto] sm:items-center sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Flag code={c.code} className="w-4.5" />
                <div className="min-w-0">
                  <div className="truncate text-sm">{c.name}</div>
                  <time
                    className="block font-mono text-[11px] text-muted tabular-nums"
                    dateTime={c.date}
                  >
                    {c.date}
                  </time>
                </div>
              </div>
              <div className="col-span-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[13.5px] tabular-nums sm:col-span-1 sm:col-start-2 sm:row-start-1">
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
              <div className="col-start-2 row-start-1 sm:col-start-3">
                <DeltaMark delta={c.pct} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">—</p>
      )}
    </section>
  );
}
