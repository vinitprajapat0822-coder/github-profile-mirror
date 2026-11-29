"use client";

import type { ReactNode } from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

export interface TabItem {
  value: string;
  label: string;
  count?: number;
}

export function Tabs({
  items,
  value,
  onValueChange,
  heading,
  children,
}: {
  items: TabItem[];
  value: string;
  onValueChange: (value: string) => void;
  heading: ReactNode;
  children: ReactNode;
}) {
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={(nextValue) => onValueChange(String(nextValue))}
      className="space-y-6"
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {heading}
        <TabsPrimitive.List className="inline-flex w-fit rounded-full border border-white/10 bg-black/25 p-1">
          {items.map((item) => (
            <TabsPrimitive.Tab
              key={item.value}
              value={item.value}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-lime-300",
                "data-[active]:bg-white data-[active]:text-slate-950",
                "text-slate-400 hover:text-white",
              )}
            >
              {item.label}
              {typeof item.count === "number" ? <span className="ml-2 opacity-55">{item.count}</span> : null}
            </TabsPrimitive.Tab>
          ))}
        </TabsPrimitive.List>
      </div>
      {children}
    </TabsPrimitive.Root>
  );
}

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  return (
    <TabsPrimitive.Panel value={value} className="outline-none">
      {children}
    </TabsPrimitive.Panel>
  );
}
