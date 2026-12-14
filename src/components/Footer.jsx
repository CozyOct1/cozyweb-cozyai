import {Button, Popover} from "@heroui/react";

import {InfoIcon} from "./icons.jsx";

export default function Footer({count, day, rate}) {
  return (
    <footer className="border-t border-separator">
      <div className="mx-auto flex w-full max-w-[1180px] items-center gap-2 px-5 py-5 text-[11px] text-muted sm:px-7">
        <span>© 2026 CozyAi</span>
        <span className="tabular-nums">
          · {count} · {day} · ¥{rate.toFixed(2)}/$
        </span>
        <Popover>
          <Button
            isIconOnly
            aria-label="数据说明"
            className="ms-auto"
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
