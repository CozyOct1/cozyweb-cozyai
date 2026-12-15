import {Button, Popover} from "@heroui/react";

import {InfoIcon} from "./icons.jsx";

export default function Footer({count, day, rate}) {
  return (
    <footer className="mt-4 border-t border-separator">
      <div className="mx-auto flex w-full max-w-[1220px] items-center gap-2 px-5 py-6 text-xs text-muted sm:px-8">
        <span className="font-medium text-foreground">© 2026 CozyAi</span>
        <span className="font-mono tabular-nums">
          · {count} 款 · {day} · ¥{rate.toFixed(2)}/$
        </span>
        <Popover>
          <Button
            isIconOnly
            aria-label="数据说明"
            className="ms-auto size-8 min-w-8"
            size="sm"
            variant="ghost"
          >
            <InfoIcon className="size-4" />
          </Button>
          <Popover.Content className="max-w-64">
            <Popover.Dialog>
              <p className="text-sm leading-relaxed text-muted">
                App Store / Google Play 公开展示价，每日更新；汇率 1 USD ≈ ¥{rate.toFixed(2)}。
              </p>
            </Popover.Dialog>
          </Popover.Content>
        </Popover>
      </div>
    </footer>
  );
}
