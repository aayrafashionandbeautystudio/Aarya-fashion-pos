"use client";

import { Package, Scissors } from "lucide-react";

export type ItemKind = "products" | "services";

const TABS = [
  ["products", "Products", Package],
  ["services", "Services", Scissors],
] as const;

/** The Products / Services switch used in Manage Categories and, at size "xs", beside the billing catalogue's title. */
export default function KindTabs({
  value,
  onChange,
  size = "sm",
}: {
  value: ItemKind;
  onChange: (kind: ItemKind) => void;
  size?: "xs" | "sm";
}) {
  const compact = size === "xs";
  return (
    <div
      role="tablist"
      className={`border-[#7A1838] bg-white ${
        compact ? "inline-flex shrink-0 rounded-lg border p-0.5" : "flex w-full sm:inline-flex sm:w-auto rounded-2xl border-2 p-1"
      }`}
    >
      {TABS.map(([key, label, Icon]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`flex items-center justify-center font-black uppercase tracking-wider transition-colors cursor-pointer ${
            compact ? "gap-1 rounded-md px-2 sm:px-2.5 py-1 text-[10px]" : "flex-1 sm:flex-none gap-2 rounded-xl px-5 py-1.5 text-[11px]"
          } ${value === key ? "bg-[#7A1838] text-white" : "text-[#7A1838] hover:bg-[#7A1838]/10"}`}
        >
          <Icon className={compact ? "hidden sm:block w-3 h-3" : "w-4 h-4"} /> {label}
        </button>
      ))}
    </div>
  );
}
