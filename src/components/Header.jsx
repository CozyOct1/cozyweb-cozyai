import {Button} from "@heroui/react";

import {CalendarIcon, MoonIcon, SunIcon} from "./icons.jsx";

export default function Header({day, theme, onToggleTheme}) {
  return (
    <header className="sticky top-0 z-50 border-b border-separator/90 bg-background/82 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1220px] items-center gap-3 px-5 sm:px-8">
        <a className="group flex items-center gap-2.5 text-foreground no-underline" href="/">
          <img
            alt=""
            className="size-9 object-contain transition-transform duration-300 group-hover:-rotate-6 dark:invert"
            height={36}
            src="/logo.png"
            width={36}
          />
          <span className="flex items-baseline gap-2">
            <span className="text-[19px] leading-none font-extrabold tracking-[-0.045em]">
              CozyAi
            </span>
            <span className="hidden text-xs font-medium text-muted sm:inline">AI 订阅比价</span>
          </span>
        </a>

        <div className="ms-auto flex items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted tabular-nums"
            title={`快照 ${day}`}
          >
            <CalendarIcon className="size-3.5" />
            {day}
            <span className="sr-only">快照日期</span>
          </span>
          <Button
            isIconOnly
            aria-label={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
            className="ms-1.5 size-9 min-w-9"
            size="sm"
            variant="ghost"
            onPress={onToggleTheme}
          >
            {theme === "dark" ? (
              <SunIcon className="size-4.5" />
            ) : (
              <MoonIcon className="size-4.5" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
