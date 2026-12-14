import {Tabs} from "@heroui/react";

import {VendorIcon} from "./media.jsx";

export default function ProductBar({products, slug, onChange}) {
  return (
    <div className="border-b border-separator bg-surface/60">
      <div className="mx-auto flex w-full max-w-[1180px] items-center px-5 sm:px-7">
        <Tabs
          className="min-w-0 flex-1 py-1.5"
          selectedKey={slug}
          variant="secondary"
          onSelectionChange={(key) => onChange(String(key))}
        >
          <Tabs.ListContainer>
            <Tabs.List aria-label="选择 AI 产品">
              {products.map((p) => (
                <Tabs.Tab key={p.slug} className="gap-1.5 whitespace-nowrap" id={p.slug}>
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
