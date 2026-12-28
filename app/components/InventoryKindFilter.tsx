"use client";

import type { ItemKind } from "@/app/components/KindTabs";

/** Inventory's last filter: shows either the product table or the service table. */
export default function InventoryKindFilter({ value, onChange }: { value: ItemKind; onChange: (kind: ItemKind) => void }) {
  return (
    <label className="block">
      <span className="block text-[9px] font-black uppercase tracking-wider text-black mb-1.5">Filter</span>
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
