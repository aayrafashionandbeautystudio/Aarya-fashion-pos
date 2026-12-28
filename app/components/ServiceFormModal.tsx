"use client";

import React, { useState } from "react";
import { Loader2, Scissors, X } from "lucide-react";
import { saveService } from "@/app/pos/actions";
import type { Service, ServiceCategory } from "@/lib/types";

/** Manage Categories and Add Service open at the same size. The height is that of a full category list. */
export const INVENTORY_MODAL_SIZE = "w-full max-w-md h-[564px] max-h-[calc(100dvh-2rem)] flex flex-col";

const label = "block text-[10px] font-black uppercase tracking-wider text-black mb-1";
const input =
  "w-full bg-white border border-black/10 focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/15 rounded-lg px-3 h-9 text-[13px] font-semibold text-black placeholder:text-black/35 focus:outline-none transition-colors";

export default function ServiceFormModal({
  service,
  categories,
  onClose,
  onSaved,
  onManageCategories,
}: {
  /** null adds a new service. */
  service: Service | null;
  categories: ServiceCategory[];
  onClose: () => void;
  onSaved: () => void;
  onManageCategories: () => void;
}) {
  const [name, setName] = useState(service?.name || "");
  const [categoryId, setCategoryId] = useState(
    service?.category_id && categories.some((c) => c.id === service.category_id) ? service.category_id : "",
  );
  const [price, setPrice] = useState(service ? String(service.selling_price) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!name.trim()) return setError("Service name is required.");
    if (!categoryId) return setError("Choose a service category.");
    if (!(Number(price) > 0)) return setError("Enter a selling price greater than 0.");
    setSaving(true);
    setError("");
    try {
      const res = await saveService(service?.id ?? null, { name, category_id: categoryId, selling_price: Number(price) });
      if (res.error) setError(res.error);
      else onSaved();
    } catch {
      setError("Could not save the service. Check the connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <form
        onSubmit={submit}
        noValidate
        aria-label={service ? "Edit Service" : "Add Service"}
        className={`bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] border border-black/10 ${INVENTORY_MODAL_SIZE} overflow-hidden animate-in zoom-in-95 duration-200`}
      >
        <div className="flex items-center justify-between p-5 border-b border-black/10">
          <h3 className="flex items-center gap-2 text-base font-black text-black tracking-tight">
            <Scissors className="w-5 h-5 text-shop" /> {service ? "Edit Service" : "Add Service"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl border border-black/10 bg-white text-black hover:bg-[#7A1838] hover:border-[#7A1838] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          <div className="mx-auto w-full max-w-[300px] min-h-full flex flex-col justify-center gap-5">
          <div>
            <label htmlFor="service-name" className={label}>Service Name</label>
            <input id="service-name" autoFocus className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Hair styling" />
          </div>
          <div>
            <label htmlFor="service-category" className={label}>Category</label>
            <select id="service-category" className={`${input} cursor-pointer`} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Select a service category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {categories.length === 0 && (
              <p className="mt-1.5 text-[11px] font-semibold text-black/60">
                No service categories yet.{" "}
                <button type="button" onClick={onManageCategories} className="font-black text-[#7A1838] hover:underline cursor-pointer">Add one</button>
              </p>
            )}
          </div>
          <div>
            <label htmlFor="service-price" className={label}>Selling Price (₹)</label>
            <input
              id="service-price"
              type="number"
              min="0"
              step="0.01"
              className={input}
              value={price}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
            />
          </div>
          {error && <p role="alert" className="text-xs font-bold text-red-600">{error}</p>}
          </div>
        </div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t border-black/10">
          <button type="button" onClick={onClose} className="rounded-lg border border-black/10 px-3.5 h-8 text-[11px] font-black uppercase tracking-wider text-black hover:bg-black/5 transition-colors cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg border border-transparent bg-[#7A1838] hover:bg-[#5E0B2B] px-3.5 h-8 text-[11px] font-black uppercase tracking-wider text-white transition-colors cursor-pointer disabled:opacity-60">
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {service ? "Save Changes" : "Add Service"}
          </button>
        </div>
      </form>
    </div>
  );
}
