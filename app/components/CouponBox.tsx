"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { fetchBillingCoupons } from "@/app/pos/actions";
import { couponProblem, type CouponRow } from "@/lib/couponRules";

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const details = (c: CouponRow) =>
  [
    Number(c.min_order_value) > 0 ? `Min order ${inr(Number(c.min_order_value))}` : "No minimum",
    c.expiry_date
      ? `Valid till ${new Date(`${String(c.expiry_date).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`
      : "No expiry",
  ].join(" · ");

/** Coupon code box; clicking it lists the shop's coupons right underneath. */
export default function CouponBox({
  value,
  onChange,
  onApply,
  busy,
  subtotal,
  customerPhone,
}: {
  value: string;
  onChange: (code: string) => void;
  onApply: (code: string) => void;
  busy: boolean;
  subtotal: number;
  customerPhone: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const show = async () => {
    if (open) return;
    setOpen(true);
    setLoading(true);
    try {
      const res = await fetchBillingCoupons();
      setCoupons(res.coupons);
      setError(res.error);
    } catch {
      setError("Could not load coupons. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const apply = (code: string) => {
    setOpen(false);
    onApply(code);
  };

  const q = value.trim().toUpperCase();
  const rows = coupons
    .filter((c) => c.code.toUpperCase().includes(q))
    .map((c) => ({ c, problem: couponProblem(c, subtotal, customerPhone) }))
    .sort((a, b) => Number(Boolean(a.problem)) - Number(Boolean(b.problem)));

  return (
    <div ref={boxRef} className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1 min-w-0">
          <input
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="coupon-list"
            value={value}
            onClick={show}
            onFocus={show}
            onChange={(e) => {
              onChange(e.target.value.toUpperCase());
              void show();
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "Enter" && value.trim()) apply(value);
            }}
            placeholder="Select or type a coupon"
            className="w-full font-bold tracking-wider bg-white border border-black/10 rounded-lg pl-3 pr-8 py-2 text-xs text-[#000000] placeholder:text-gray-400 placeholder:tracking-normal focus:outline-none focus:border-[#D4AF37]"
          />
          <ChevronDown className={`w-4 h-4 absolute right-2.5 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
        <button
          type="button"
          onClick={() => apply(value)}
          disabled={busy || !value.trim()}
          className="px-3.5 py-2 rounded-lg bg-[#7A1838] text-white text-xs font-bold uppercase tracking-wider hover:brightness-95 disabled:opacity-50 transition-all cursor-pointer"
        >
          {busy ? "..." : "Apply"}
        </button>
      </div>

      {open && (
        <div id="coupon-list" role="listbox" className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[#D4AF37]/50 bg-white shadow-[0_16px_40px_-12px_rgba(0,0,0,0.3)] divide-y divide-black/5">
          {loading ? (
            <p className="flex items-center justify-center gap-2 p-4 text-xs font-semibold text-black/60"><Loader2 className="w-4 h-4 animate-spin" /> Loading coupons</p>
          ) : error ? (
            <p className="p-4 text-center text-xs font-bold text-red-600">{error}</p>
          ) : rows.length === 0 ? (
            <p className="p-4 text-center text-xs font-semibold text-black/60">{q ? `No coupon matches "${q}".` : "No active coupons. Create one in the Coupons page."}</p>
          ) : (
            rows.map(({ c, problem }) => (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={false}
                aria-disabled={Boolean(problem)}
                disabled={Boolean(problem) || busy}
                onClick={() => apply(c.code)}
                className={`block w-full px-3.5 py-2.5 text-left transition-colors ${problem ? "bg-black/[0.03] cursor-not-allowed" : "hover:bg-[#FBF3DE] cursor-pointer"}`}
              >
                <span className={`flex justify-between gap-2 text-xs font-black ${problem ? "text-black/45" : "text-black"}`}>
                  <span className="truncate">{c.code}</span>
                  <span className={`shrink-0 ${problem ? "" : "text-[#7A1838]"}`}>{Number(c.percentage)}% off</span>
                </span>
                <span className={`block text-[10px] font-semibold ${problem ? "text-black/45" : "text-black/60"}`}>{details(c)}</span>
                {problem && <span className="block text-[10px] font-bold text-[#B91C1C]">{problem}</span>}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
