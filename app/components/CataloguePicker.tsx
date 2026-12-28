"use client";

import React, { useMemo, useState } from "react";
import { Check, Pencil, Search, Trash2, X } from "lucide-react";
import KindTabs, { type ItemKind } from "@/app/components/KindTabs";

export type CatalogueEntry = {
  key: string;
  kind: ItemKind;
  name: string;
  desc?: string;
  nameTa?: string;
  category: string;
  price: number;
  barcode?: string;
  stock?: number;
  /** Product whose edit / delete buttons this row shows. */
  productId?: string;
  variantId?: string;
  serviceId?: string;
};

export type CataloguePick = { entry: CatalogueEntry; qty: number };

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const cleanQty = (raw: string) => Math.max(1, Math.floor(Number(raw)) || 1);

export default function CataloguePicker({
  entries,
  categories,
  onClose,
  onAdd,
  onEditProduct,
  onDeleteProduct,
  onCreateProduct,
}: {
  entries: CatalogueEntry[];
  categories: Record<ItemKind, string[]>;
  onClose: () => void;
  onAdd: (picks: CataloguePick[]) => void;
  onEditProduct: (productId: string) => void;
  onDeleteProduct: (productId: string, name: string) => void;
  onCreateProduct: (name: string) => void;
}) {
  const [kind, setKind] = useState<ItemKind>("products");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  // Quantities are text while typing; ticked rows stay ticked across search, category and tab changes.
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [ticked, setTicked] = useState<Record<string, boolean>>({});

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter(
      (e) =>
        e.kind === kind &&
        (category === "ALL" || e.category === category) &&
        [e.name, e.nameTa, e.barcode].some((f) => (f || "").toLowerCase().includes(q)),
    );
  }, [entries, kind, category, search]);

  const picks: CataloguePick[] = entries
    .filter((e) => ticked[e.key])
    .map((entry) => ({ entry, qty: cleanQty(quantities[entry.key] ?? "1") }));
  const pieces = picks.reduce((n, p) => n + p.qty, 0);
  const amount = picks.reduce((n, p) => n + p.qty * p.entry.price, 0);

  const setQty = (key: string, value: string) => {
    setQuantities((prev) => ({ ...prev, [key]: value }));
    setTicked((prev) => ({ ...prev, [key]: true }));
  };

  const switchKind = (next: ItemKind) => {
    setKind(next);
    setCategory("ALL");
  };

  const stepBtn =
    "w-8 h-8 flex items-center justify-center text-sm font-black text-black hover:bg-[#7A1838]/10 transition-colors cursor-pointer";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] flex items-center justify-center p-3 sm:p-4">
      <div
        role="dialog"
        aria-label="Catalogue"
        className="bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
      >
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-black/10">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <h3 className="text-base font-black text-black tracking-tight">Catalogue</h3>
              <KindTabs value={kind} onChange={switchKind} size="xs" />
            </div>
            <p className="mt-1 text-[10px] font-semibold text-black/50">Tick the items, set quantities, then add them to the bill</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalogue"
            className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl border border-black/10 bg-white text-black hover:bg-[#7A1838] hover:border-[#7A1838] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-black/5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-black/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                placeholder={kind === "products" ? "Search name or barcode..." : "Search service..."}
                className="w-full bg-white border border-black/10 focus:border-[#D4AF37] rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold focus:outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="sm:w-48 bg-white border border-black/10 focus:border-[#D4AF37] rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none cursor-pointer"
            >
              <option value="ALL">All categories</option>
              {categories[kind].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 divide-y divide-black/5 min-h-[180px]">
          {visible.length === 0 && (
            <div className="py-10 text-center text-xs font-semibold text-black/60">
              {search ? `No ${kind} match "${search}".` : `No ${kind} here yet.`}
              {kind === "products" && (
                <button
                  type="button"
                  onClick={() => onCreateProduct(search)}
                  className="mt-3 mx-auto block text-[10px] font-bold text-shop bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 px-3 py-1.5 rounded uppercase tracking-wider transition-colors cursor-pointer"
                >
                  + Add to Catalog
                </button>
              )}
              {kind === "services" && <p className="mt-1">Add services in Inventory, with Add Service.</p>}
            </div>
          )}
          {visible.map((e) => {
            const on = Boolean(ticked[e.key]);
            const raw = quantities[e.key] ?? "1";
            return (
              <div key={e.key} data-entry={e.name} className="flex items-center gap-2 sm:gap-3 py-2.5">
                <label className="flex flex-1 min-w-0 items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={on}
                    aria-label={`Select ${e.name}`}
                    onChange={() => setTicked((prev) => ({ ...prev, [e.key]: !prev[e.key] }))}
                  />
                  <span
                    className={`w-5 h-5 shrink-0 rounded-md border-2 flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-[#D4AF37] ${
                      on ? "bg-[#7A1838] border-[#7A1838] text-white" : "border-black/25 bg-white"
                    }`}
                  >
                    {on && <Check className="w-3.5 h-3.5" strokeWidth={4} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-black text-black break-words">{e.name}</span>
                    {(e.desc || e.nameTa) && (
                      <span className="block truncate text-[10px] font-semibold text-black/50">{[e.desc, e.nameTa].filter(Boolean).join(" · ")}</span>
                    )}
                    <span className="block text-[10px] font-bold text-shop">
                      {inr(e.price)}
                      {e.stock !== undefined && (
                        <span className={e.stock <= 0 ? "text-[#DC2626]" : "text-black/50"}>
                          {" · "}
                          {e.stock <= 0 ? "Out of stock" : `${e.stock} in stock`}
                        </span>
                      )}
                    </span>
                  </span>
                </label>
                {e.productId && (
                  <div className="flex shrink-0">
                    <button type="button" title="Edit item" onClick={() => onEditProduct(e.productId!)} className="p-1.5 text-black/50 hover:text-shop transition-colors cursor-pointer">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" title="Delete item" onClick={() => onDeleteProduct(e.productId!, e.name)} className="p-1.5 text-black/50 hover:text-[#DC2626] transition-colors cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <div className="flex shrink-0 items-center rounded-lg border border-black/15 overflow-hidden bg-white">
                  <button type="button" aria-label={`Less ${e.name}`} className={stepBtn} onClick={() => setQty(e.key, String(Math.max(1, cleanQty(raw) - 1)))}>−</button>
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={`Quantity of ${e.name}`}
                    value={raw}
                    onFocus={(ev) => ev.target.select()}
                    onChange={(ev) => setQty(e.key, ev.target.value.replace(/\D/g, "").slice(0, 5))}
                    onBlur={() => quantities[e.key] !== undefined && setQuantities((prev) => ({ ...prev, [e.key]: String(cleanQty(prev[e.key])) }))}
                    className="w-10 h-8 text-center text-xs font-black border-x border-black/15 focus:outline-none focus:bg-[#FBF3DE]"
                  />
                  <button type="button" aria-label={`More ${e.name}`} className={stepBtn} onClick={() => setQty(e.key, String(cleanQty(raw) + 1))}>+</button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#FBF3DE] border-t border-[#D4AF37]/30">
          <p className="text-xs font-black text-black">
            {picks.length === 0
              ? "Nothing selected"
              : `${picks.length} item${picks.length === 1 ? "" : "s"} · Qty ${pieces} · ${inr(amount)}`}
          </p>
          <button
            type="button"
            disabled={picks.length === 0}
            onClick={() => onAdd(picks)}
            className="shrink-0 rounded-xl bg-[#7A1838] hover:bg-[#5E0B2B] px-5 py-2.5 text-[11px] font-black uppercase tracking-wider text-white transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add to Bill
          </button>
        </div>
      </div>
    </div>
  );
}
