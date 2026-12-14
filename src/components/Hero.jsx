import {Chip} from "@heroui/react";

import {FALLBACK_RATE} from "../lib/format.js";
import {GlobeIcon, LayersIcon, PlayIcon, StoreIcon, SwapIcon} from "./icons.jsx";
import {VendorIcon} from "./media.jsx";

export default function Hero({product, appCount, playCount, rate}) {
  return (
    <section className="mx-auto w-full max-w-[1180px] px-5 pt-9 pb-7 sm:px-7 sm:pt-12">
      <div className="flex items-center gap-3">
        <VendorIcon className="size-9 rounded-lg sm:size-10" slug={product.slug} />
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {product.name} 全球定价
        </h1>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <Chip size="sm" variant="soft" title={`${appCount} 个 App Store 地区`}>
          <StoreIcon className="size-3.5 text-muted" />
          <span className="font-semibold tabular-nums text-foreground">{appCount}</span>
          <span className="sr-only">个 App Store 地区</span>
        </Chip>
        <Chip size="sm" variant="soft" title={`${playCount} 个 Google Play 地区`}>
          <PlayIcon className="size-3.5 text-muted" />
          <span className="font-semibold tabular-nums text-foreground">{playCount}</span>
          <span className="sr-only">个 Google Play 地区</span>
        </Chip>
        <Chip
          size="sm"
          variant="soft"
          title={`汇率 1 USD ≈ ¥${(rate || FALLBACK_RATE).toFixed(2)}`}
        >
          <SwapIcon className="size-3.5 text-muted" />
          <span className="font-semibold tabular-nums text-foreground">
            {(rate || FALLBACK_RATE).toFixed(2)}
          </span>
          <span className="sr-only">人民币兑美元汇率</span>
        </Chip>
        <Chip size="sm" variant="soft" title={`${product.plans.length} 档套餐`}>
          <LayersIcon className="size-3.5 text-muted" />
          <span className="font-semibold tabular-nums text-foreground">
            {product.plans.length}
          </span>
          <span className="sr-only">档套餐</span>
        </Chip>
        {!(appCount || playCount) ? (
          <Chip size="sm" variant="soft">
            <GlobeIcon className="size-3.5 text-muted" />
            <span className="sr-only">暂未接入商店价格</span>
            <span aria-hidden="true">—</span>
          </Chip>
        ) : null}
      </div>
    </section>
  );
}
