import {Tabs} from "@heroui/react";

import {VendorIcon} from "./media.jsx";

export default function ProductBar({products, slug, onChange}) {
  return (
    <div className="border-b border-separator bg-surface/65 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1220px] items-center px-5 sm:px-8">
        <Tabs
          className="min-w-0 flex-1 py-2"
          selectedKey={slug}
          variant="secondary"
          onSelectionChange={(key) => onChange(String(key))}
        >
          <Tabs.ListContainer>
            <Tabs.List aria-label="选择 AI 产品">
              {products.map((p) => (
                <Tabs.Tab
                  key={p.slug}
                  className="h-8 gap-1.5 px-2.5 text-sm whitespace-nowrap"
                  id={p.slug}
                >
                  <VendorIcon className="size-4 rounded-[4px]" slug={p.slug} />
                  {p.name}
                  <Tabs.Indicator />
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>
        </Tabs>
      </div>
    </div>
  );
}
