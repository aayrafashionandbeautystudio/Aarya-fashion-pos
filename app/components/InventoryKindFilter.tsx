"use client";

import type { ItemKind } from "@/app/components/KindTabs";

// Shared by the product and service filters, so the boxes match in both views.
export const FILTER_BAR =
  "bg-white border border-black/10 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr] gap-4 lg:gap-3 xl:gap-4";
export const FILTER_CAPTION = "block text-[9px] font-black uppercase tracking-wider text-black mb-1.5";
export const FILTER_SEARCH =
  "w-full bg-white border border-black/10 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#D4AF37]";
export const FILTER_SELECT =
  "w-full bg-white border border-black/10 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#D4AF37] cursor-pointer";

/** Inventory's last filter: shows either the product table or the service table. */
export default function InventoryKindFilter({ value, onChange }: { value: ItemKind; onChange: (kind: ItemKind) => void }) {
  return (
    <label className="block lg:col-start-5">
      <span className={FILTER_CAPTION}>Filter</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as ItemKind)}
        className="w-full bg-[#FBF3DE] border border-[#7A1838] rounded-xl px-3 py-2.5 text-xs font-black text-[#7A1838] focus:outline-none focus:border-[#D4AF37] cursor-pointer"
      >
        <option value="products">Products</option>
        <option value="services">Services</option>
      </select>
    </label>
  );
}
