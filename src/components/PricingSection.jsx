import {
  Button,
  SearchField,
  Table,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Popover,
} from "@heroui/react";

import {localOf, money, priceOf} from "../lib/format.js";
import {compareLabel, DeltaChip, priceToneClass, RiskChip} from "./common.jsx";
import {
  CalendarIcon,
  InfoIcon,
  PlayIcon,
  ShieldCheckIcon,
  StoreIcon,
  TrendIcon,
} from "./icons.jsx";
import {Flag} from "./media.jsx";

const PAGE = 9;

function SortHeader({label, children, sortDirection}) {
  return (
    <Table.SortableColumnHeader sortDirection={sortDirection}>
      {children ?? label}
    </Table.SortableColumnHeader>
  );
}

function rowSortValue(row, column, tab) {
  if (column === "name") return row.name;
  if (column === "delta") return row.delta;
  if (column === "min") return row.min ?? null;
  if (tab === "appstore") return priceOf(row, column);
  return null;
}

function sortRows(rows, descriptor, tab) {
  if (!descriptor?.column) return rows;
  const dir = descriptor.direction === "descending" ? -1 : 1;
  return [...rows].sort((a, b) => {
    if (descriptor.column === "name") {
      return a.name.localeCompare(b.name, "zh-Hans-CN") * dir;
    }
    const av = rowSortValue(a, descriptor.column, tab);
    const bv = rowSortValue(b, descriptor.column, tab);
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    return (av - bv) * dir;
  });
}

function RowDetails({row, product, tab, snapshot}) {
  return (
    <Popover>
      <Button isIconOnly aria-label={`查看 ${row.name} 详情`} size="sm" variant="ghost">
        <InfoIcon className="size-4" />
      </Button>
      <Popover.Content className="max-w-72">
        <Popover.Dialog>
          <Popover.Heading>
            {row.name} · {row.code}
          </Popover.Heading>
          <div className="mt-3 space-y-2 text-sm">
            {tab === "appstore" ? (
              product.plans.map((plan) => (
                <div key={plan.key} className="flex items-center justify-between gap-4">
                  <span className="text-muted">{plan.label}</span>
                  <span className="font-medium tabular-nums">{localOf(row, plan.key)}/月</span>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">价格区间</span>
                <span className="font-medium tabular-nums">{row.local}</span>
              </div>
            )}
          </div>
          <dl className="mt-3 space-y-2 border-t border-separator pt-3 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-muted">税费</dt>
              <dd className="text-end">{row.tax}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-muted">账户风险</dt>
              <dd className="text-end">
                {row.risk === "medium"
                  ? "中 — 可能需要本地账单地址、IP 与礼品卡"
                  : "低 — 一般可直接订阅"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted">快照</dt>
              <dd className="tabular-nums">{snapshot}</dd>
            </div>
          </dl>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

function RowName({row}) {
  return (
    <span className="flex items-center gap-2">
      <Flag code={row.code} className="w-4" />
      <span className="font-medium">{row.name}</span>
      <span className="sr-only">{row.code}</span>
    </span>
  );
}

function MobileCards({
  product,
  rows,
  isApp,
  rate,
  currency,
  snapshot,
  hidden,
  showAll,
  onShowAll,
  q,
  usRow,
}) {
  const pctOf = (row, plan) => {
    const base = usRow ? priceOf(usRow, plan.key) : null;
    const value = priceOf(row, plan.key);
    if (!base || value == null) return null;
    return Math.round((value / base - 1) * 100);
  };
  const cellTitle = (row, plan) => {
    const cmp = compareLabel(pctOf(row, plan));
    return `本地标价 ${localOf(row, plan.key)}/月${cmp ? ` · ${cmp}` : ""}`;
  };

  return (
    <div className="md:hidden">
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.code} className="rounded-xl border border-border bg-surface p-3">
            <div className="flex items-center gap-2">
              <RowName row={row} />
              <span className="ms-auto">
                <DeltaChip delta={row.delta} />
              </span>
            </div>
            <div className="mt-2 space-y-1 border-t border-separator pt-2">
              {isApp ? (
                product.plans.map((plan) => (
                  <div key={plan.key} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-muted">{plan.label}</span>
                    <span
                      className={`font-semibold tabular-nums ${priceToneClass(pctOf(row, plan))}`}
                      title={cellTitle(row, plan)}
                    >
                      {money(priceOf(row, plan.key), rate, currency)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">区间</span>
                  <span
                    className={`font-semibold tabular-nums ${priceToneClass(row.delta)}`}
                    title={`本地标价 ${row.local}${compareLabel(row.delta) ? ` · ${compareLabel(row.delta)}` : ""}`}
                  >
                    {money(row.min, rate, currency)} – {money(row.max, rate, currency)}
                  </span>
                </div>
              )}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <RiskChip risk={row.risk} />
              <RowDetails product={product} row={row} snapshot={snapshot} tab={isApp ? "appstore" : "play"} />
            </div>
          </div>
        ))}
      </div>
      {hidden > 0 ? (
        <Button
          aria-label={`展开其余 ${hidden} 个地区`}
          className="mt-2"
          size="sm"
          variant="ghost"
          onPress={() => onShowAll(true)}
        >
          +{hidden}
        </Button>
      ) : showAll && !q && rows.length > PAGE ? (
        <Button
          aria-label="收起地区"
          className="mt-2"
          size="sm"
          variant="ghost"
          onPress={() => onShowAll(false)}
        >
          −
        </Button>
      ) : null}
    </div>
  );
}

export default function PricingSection({
  product,
  rate,
  currency,
  onCurrencyChange,
  tab,
  onTabChange,
  query,
  onQueryChange,
  showAll,
  onShowAll,
  sortDescriptor,
  onSortChange,
  appDay,
  playDay,
}) {
  const appRows = product.appstore || [];
  const playRows = product.play || [];
  const hasApp = appRows.length > 0;
  const hasPlay = playRows.length > 0;
  const isApp = tab === "appstore";

  const sourceRows = isApp ? appRows : playRows;
  const q = query.trim().toLowerCase();
  const filtered = q
    ? sourceRows.filter(
        (r) => r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q),
      )
    : sourceRows;
  const sorted = sortRows(filtered, sortDescriptor, tab);
  const visible = showAll || q ? sorted : sorted.slice(0, PAGE);
  const hidden = sorted.length - visible.length;

  const minWidth = isApp ? Math.max(680, 470 + product.plans.length * 150) : 680;
  const snapshot = isApp ? appDay : playDay;
  const usAppRow = appRows.find((r) => r.code === "US") || appRows[0];

  const appPct = (row, plan) => {
    const base = usAppRow ? priceOf(usAppRow, plan.key) : null;
    const value = priceOf(row, plan.key);
    if (!base || value == null) return null;
    return Math.round((value / base - 1) * 100);
  };
  const cellTitle = (row, plan) => {
    const cmp = compareLabel(appPct(row, plan));
    return `本地标价 ${localOf(row, plan.key)}/月${cmp ? ` · ${cmp}` : ""}`;
  };
  const playTitle = (row) => {
    const cmp = compareLabel(row.delta);
    return `本地标价 ${row.local}${cmp ? ` · ${cmp}` : ""}`;
  };

  return (
    <section className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-5 py-8 sm:px-7" id="pricing">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-bold tracking-tight">价格</h2>

        <div
          aria-label="价格对比美国：绿色低于，灰色相同，红色高于"
          className="ms-auto flex items-center gap-2 text-[11px] text-muted"
          role="note"
        >
          <span className="inline-flex items-center gap-1" title="低于美国">
            <span className="size-2 rounded-full bg-success" />
            低
          </span>
          <span className="inline-flex items-center gap-1" title="与美国相同">
            <span className="size-2 rounded-full bg-foreground/35" />
            同
          </span>
          <span className="inline-flex items-center gap-1" title="高于美国">
            <span className="size-2 rounded-full bg-danger" />
            高
          </span>
        </div>

        <ToggleButtonGroup
          aria-label="显示货币"
          disallowEmptySelection
          selectionMode="single"
          selectedKeys={[currency]}
          size="sm"
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (next) onCurrencyChange(String(next));
          }}
        >
          <ToggleButton aria-label="人民币" id="cny">
            ¥
          </ToggleButton>
          <ToggleButton aria-label="美元" id="usd">
            <ToggleButtonGroup.Separator />$
          </ToggleButton>
        </ToggleButtonGroup>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {hasApp || hasPlay ? (
          <Tabs
            selectedKey={tab}
            variant="secondary"
            onSelectionChange={(key) => {
              const next = String(key);
              if (next === "appstore" && !hasApp) return;
              if (next === "play" && !hasPlay) return;
              onTabChange(next);
            }}
          >
            <Tabs.ListContainer>
              <Tabs.List aria-label="选择商店">
                <Tabs.Tab className="gap-1.5 whitespace-nowrap" id="appstore" isDisabled={!hasApp}>
                  <StoreIcon className="size-3.5" />
                  App Store
                  <span className="text-xs text-muted tabular-nums">{appRows.length}</span>
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab className="gap-1.5 whitespace-nowrap" id="play" isDisabled={!hasPlay}>
                  <PlayIcon className="size-3.5" />
                  Play
                  <span className="text-xs text-muted tabular-nums">{playRows.length}</span>
                  <Tabs.Indicator />
                </Tabs.Tab>
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>
        ) : null}

        <SearchField
          aria-label="搜索国家或地区"
          className="w-full sm:ml-auto sm:w-56"
          value={query}
          onChange={onQueryChange}
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="搜索地区" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
      </div>

      {!hasApp && !hasPlay ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-8 text-center text-sm text-muted">
          暂无商店价格
        </div>
      ) : (
        <>
          <MobileCards
            currency={currency}
            hidden={hidden}
            isApp={isApp}
            onShowAll={onShowAll}
            product={product}
            q={q}
            rate={rate}
            rows={visible}
            showAll={showAll}
            snapshot={snapshot}
            usRow={usAppRow}
          />

          <div className="hidden md:block">
            <Table>
              <Table.ScrollContainer>
                <Table.Content
                  aria-label={`${product.name} 各地区价格`}
                  style={{minWidth}}
                  sortDescriptor={sortDescriptor}
                  onSortChange={onSortChange}
                >
                  <Table.Header>
                    <Table.Column allowsSorting id="name" isRowHeader width={150}>
                      {({sortDirection}) => <SortHeader label="地区" sortDirection={sortDirection} />}
                    </Table.Column>
                    {isApp ? (
                      product.plans.map((plan) => (
                        <Table.Column key={plan.key} allowsSorting id={plan.key} width={146}>
                          {({sortDirection}) => (
                            <SortHeader label={plan.label} sortDirection={sortDirection} />
                          )}
                        </Table.Column>
                      ))
                    ) : (
                      <Table.Column key="min" allowsSorting id="min" width={240}>
                        {({sortDirection}) => (
                          <SortHeader label="价格区间" sortDirection={sortDirection} />
                        )}
                      </Table.Column>
                    )}
                    <Table.Column allowsSorting id="delta" width={92}>
                      {({sortDirection}) => (
                        <SortHeader sortDirection={sortDirection}>
                          <span className="sr-only">对比美国</span>
                          <TrendIcon aria-hidden="true" className="size-4" />
                        </SortHeader>
                      )}
                    </Table.Column>
                    <Table.Column id="risk" width={56}>
                      <span className="inline-flex justify-center">
                        <ShieldCheckIcon className="size-4" />
                        <span className="sr-only">账户风险</span>
                      </span>
                    </Table.Column>
                    <Table.Column id="details" width={52}>
                      <span className="sr-only">详情</span>
                    </Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {visible.map((row) => (
                      <Table.Row key={row.code} id={row.code}>
                        <Table.Cell>
                          <RowName row={row} />
                        </Table.Cell>
                        {isApp ? (
                          product.plans.map((plan) => (
                            <Table.Cell key={plan.key}>
                              <span
                                className={`block font-semibold tabular-nums ${priceToneClass(appPct(row, plan))}`}
                                title={cellTitle(row, plan)}
                              >
                                {money(priceOf(row, plan.key), rate, currency)}
                              </span>
                            </Table.Cell>
                          ))
                        ) : (
                          <Table.Cell>
                            <span
                              className={`block font-semibold tabular-nums ${priceToneClass(row.delta)}`}
                              title={playTitle(row)}
                            >
                              {money(row.min, rate, currency)} – {money(row.max, rate, currency)}
                            </span>
                          </Table.Cell>
                        )}
                        <Table.Cell>
                          <DeltaChip delta={row.delta} />
                        </Table.Cell>
                        <Table.Cell>
                          <RiskChip risk={row.risk} />
                        </Table.Cell>
                        <Table.Cell>
                          <RowDetails product={product} row={row} snapshot={snapshot} tab={tab} />
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
              {hidden > 0 ? (
                <Table.Footer>
                  <Button
                    aria-label={`展开其余 ${hidden} 个地区`}
                    size="sm"
                    variant="ghost"
                    onPress={() => onShowAll(true)}
                  >
                    +{hidden}
                  </Button>
                </Table.Footer>
              ) : showAll && sorted.length > PAGE && !q ? (
                <Table.Footer>
                  <Button aria-label="收起地区" size="sm" variant="ghost" onPress={() => onShowAll(false)}>
                    −
                  </Button>
                </Table.Footer>
              ) : null}
            </Table>
          </div>
        </>
      )}

      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
        <CalendarIcon className="size-3.5" />
        <span className="tabular-nums">
          {isApp ? appRows.length : playRows.length} · {snapshot}
        </span>
        <span className="sr-only">个地区，快照日期</span>
      </p>
    </section>
  );
}
