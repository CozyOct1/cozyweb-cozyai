import {FALLBACK_RATE} from "../lib/format.js";
import {LayersIcon, PlayIcon, StoreIcon, SwapIcon} from "./icons.jsx";
import {VendorIcon} from "./media.jsx";

export default function Hero({product, appCount, playCount, rate}) {
  const usdRate = (rate || FALLBACK_RATE).toFixed(2);

  return (
    <section className="mx-auto w-full max-w-[1220px] px-5 pt-6 pb-4 sm:px-8 sm:pt-10 sm:pb-6">
      <div className="reveal flex items-center gap-4 sm:gap-5">
        <VendorIcon
          className="size-14 rounded-2xl shadow-surface sm:size-[4.25rem] sm:rounded-[1.15rem]"
          slug={product.slug}
        />
        <h1 className="min-w-0 text-[clamp(2rem,5.2vw,3.4rem)] leading-[1.06] font-extrabold tracking-[-0.045em] text-foreground text-balance">
          {product.name}
          <span className="ms-3 align-baseline text-[0.46em] font-semibold tracking-[-0.02em] text-muted sm:ms-4">
            全球定价
          </span>
        </h1>
      </div>

      <dl
        className="reveal mt-4 grid grid-cols-2 gap-x-5 gap-y-2 border-t border-separator pt-3 text-xs text-muted sm:mt-5 sm:flex sm:flex-wrap sm:items-center sm:pt-3.5"
        style={{animationDelay: "60ms"}}
      >
        <div className="inline-flex items-center gap-1.5" title={`${appCount} 个 App Store 地区`}>
          <StoreIcon className="size-3.5" />
          <dt>App Store</dt>
          <dd className="font-mono font-medium text-foreground tabular-nums">{appCount}</dd>
        </div>
        <div className="inline-flex items-center gap-1.5" title={`${playCount} 个 Google Play 地区`}>
          <PlayIcon className="size-3.5" />
          <dt>Play</dt>
          <dd className="font-mono font-medium text-foreground tabular-nums">{playCount}</dd>
        </div>
        <div className="inline-flex items-center gap-1.5" title={`汇率 1 USD ≈ ¥${usdRate}`}>
          <SwapIcon className="size-3.5" />
          <dt>汇率</dt>
          <dd className="font-mono font-medium text-foreground tabular-nums">¥{usdRate}/$</dd>
        </div>
        <div className="inline-flex items-center gap-1.5" title={`${product.plans.length} 档套餐`}>
          <LayersIcon className="size-3.5" />
          <dt>套餐</dt>
          <dd className="font-mono font-medium text-foreground tabular-nums">{product.plans.length} 档</dd>
        </div>
      </dl>
    </section>
  );
}
