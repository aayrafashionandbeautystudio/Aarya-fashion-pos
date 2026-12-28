"use client";

import { Package, Scissors } from "lucide-react";

export type ItemKind = "products" | "services";

const TABS = [
  ["products", "Products", Package],
  ["services", "Services", Scissors],
] as const;

/** The Products / Services switch beside the billing catalogue's title and in Manage Categories. */
export default function KindTabs({ value, onChange }: { value: ItemKind; onChange: (kind: ItemKind) => void }) {
  return (
    <div role="tablist" className="inline-flex shrink-0 rounded-lg border border-[#7A1838] bg-white p-0.5">
      {TABS.map(([key, label, Icon]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`flex items-center justify-center gap-1 rounded-md px-2 sm:px-2.5 py-1 text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
            value === key ? "bg-[#7A1838] text-white" : "text-[#7A1838] hover:bg-[#7A1838]/10"
          }`}
        >
          <Icon className="hidden sm:block w-3 h-3" /> {label}
        </button>
      ))}
    </div>
  );
}
