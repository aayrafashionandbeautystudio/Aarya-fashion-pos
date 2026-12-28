"use client";

import React, { useState } from "react";
import { Pencil, Plus, Scissors, Search, Trash2 } from "lucide-react";
import type { Service, ServiceCategory } from "@/lib/types";

/** Inventory -> Services: the service list. Services have no stock, so nothing here mentions it. */
export default function ServicesPanel({
  services,
  categories,
  problem,
  filter,
  onAdd,
  onEdit,
  onDelete,
}: {
  services: Service[];
  categories: ServiceCategory[];
  /** Shown instead of the list when it could not be loaded. */
  problem: string | null;
  /** The Products / Services dropdown. Always shown, so there is a way back to products. */
  filter: React.ReactNode;
  onAdd: () => void;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");

  const q = search.trim().toLowerCase();
  const visible = services.filter(
    (s) => (category === "ALL" || s.category === category) && (s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)),
  );
  // Services keep the name of a category that was deleted later, so offer those too.
  const names = Array.from(new Set([...categories.map((c) => c.name), ...services.map((s) => s.category).filter(Boolean)]));

  const field = "w-full bg-white border border-black/10 rounded-xl py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]";
  const caption = "block text-[9px] font-black uppercase tracking-wider text-black mb-1.5";
  // Same five columns as the product filters, so the Filter dropdown keeps its place when switching.
  const controls = (
    <div className="mb-5 bg-white border border-black/10 rounded-2xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr] gap-4 lg:gap-3 xl:gap-4">
      <label className="block lg:col-span-2">
        <span className={caption}>Search Service</span>
        <div className="relative">
          <Search className="w-4 h-4 text-black/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="Service name..." className={`${field} font-semibold pl-9 pr-3`} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </label>
      <label className="block lg:col-span-2">
        <span className={caption}>Category</span>
        <select className={`${field} font-bold px-3 cursor-pointer`} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="ALL">All Service Categories</option>
          {names.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </label>
      {filter}
    </div>
  );

  if (problem) {
    return (
      <>
        {controls}
        <div role="alert" className="rounded-2xl border border-[#F59E0B]/40 bg-[#FEF3C7] p-5 text-sm font-bold text-amber-900">{problem}</div>
      </>
    );
  }

  if (services.length === 0) {
    return (
      <>
      {controls}
      <div className="bg-white border border-black/10 rounded-2xl p-12 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F6E3B4] via-[#D4AF37] to-[#A88426] flex items-center justify-center mx-auto mb-4 text-black">
          <Scissors className="w-7 h-7" />
        </div>
        <p className="text-base font-bold text-black">No services yet.</p>
        <p className="text-xs font-semibold text-black/60 mt-1 mb-4">Add your first service to bill it from the catalogue.</p>
        <button onClick={onAdd} className="text-[10px] font-black text-white bg-[#7A1838] hover:bg-[#5E0B2B] px-4 py-2.5 rounded-xl uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Add First Service
        </button>
      </div>
      </>
    );
  }

  const cell = "px-2 sm:px-4 py-2.5";
  const head = "px-2 sm:px-4 py-3 text-[11px] sm:whitespace-nowrap font-black text-black uppercase tracking-wider";

  return (
    <>
    {controls}
    <div className="w-full bg-white border border-black/10 rounded-2xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table aria-label="Services" className="w-full text-left border-collapse">
          <thead className="border-b border-black/10">
            <tr>
              <th className={`${head} sm:w-[34%]`}>Service</th>
              <th className={`${head} sm:w-[22%]`}>Category</th>
              <th className={`${head} sm:w-[22%] text-right sm:text-left`}>Selling Price</th>
              <th className={`${head} sm:w-[22%] text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {visible.map((s) => (
              <tr key={s.id} className="hover:bg-[#FAFAF7] transition-colors">
                <td className={`${cell} text-sm font-black text-black`}>{s.name}</td>
                <td className={cell}>
                  <span className="inline-block rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-[#8A6A1E]">{s.category || "None"}</span>
                </td>
                <td className={`${cell} text-right sm:text-left text-sm font-black text-[#7A1838] whitespace-nowrap`}>
                  ₹{s.selling_price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </td>
                <td className={cell}>
                  <div className="flex justify-end gap-1.5">
                    <button onClick={() => onEdit(s)} title="Edit service" aria-label={`Edit ${s.name}`} className="flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer bg-black/5 hover:bg-black/10 text-black">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDelete(s)} title="Delete service" aria-label={`Delete ${s.name}`} className="flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626]">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-xs font-semibold text-black/60">No services match.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
}
