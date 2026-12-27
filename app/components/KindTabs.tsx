"use client";

import { Package, Scissors } from "lucide-react";

export type ItemKind = "products" | "services";

const TABS = [
  ["products", "Products", Package],
  ["services", "Services", Scissors],
] as const;

/** The Products / Services switch used in Inventory, Manage Categories and the billing catalogue. */
export default function KindTabs({
  value,
  onChange,
  size = "md",
}: {
  value: ItemKind;
  onChange: (kind: ItemKind) => void;
  size?: "sm" | "md";
}) {
  return (
    <div role="tablist" className="flex w-full sm:inline-flex sm:w-auto rounded-2xl border-2 border-[#7A1838] bg-white p-1">
      {TABS.map(([key, label, Icon]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl font-black uppercase tracking-wider transition-colors cursor-pointer ${
            size === "md" ? "px-7 py-2.5 text-xs" : "px-5 py-1.5 text-[11px]"
          } ${value === key ? "bg-[#7A1838] text-white" : "text-[#7A1838] hover:bg-[#7A1838]/10"}`}
        >
          <Icon className="w-4 h-4" /> {label}
        </button>
      ))}
    </div>
  );
}
