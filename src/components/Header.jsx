import {Button, Chip} from "@heroui/react";

import {CalendarIcon, MoonIcon, SunIcon} from "./icons.jsx";

export default function Header({day, theme, onToggleTheme}) {
  return (
    <header className="sticky top-0 z-50 border-b border-separator bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1180px] items-center gap-3 px-5 sm:px-7">
        <a href="/" className="flex items-center gap-2.5 text-foreground no-underline">
          <img
            alt=""
            className="size-8 object-contain dark:invert"
            height={32}
            src="/logo.png"
            width={32}
          />
          <span className="text-base font-bold tracking-tight">CozyAi</span>
        </a>

        <div className="ml-auto flex items-center gap-1.5">
          <Chip size="sm" variant="soft" title={`快照 ${day}`}>
            <CalendarIcon className="size-3.5" />
            <span className="tabular-nums">{day}</span>
          </Chip>
          <Button
            isIconOnly
            aria-label={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
            size="sm"
            variant="ghost"
            onPress={onToggleTheme}
          >
            {theme === "dark" ? <SunIcon className="size-4.5" /> : <MoonIcon className="size-4.5" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
