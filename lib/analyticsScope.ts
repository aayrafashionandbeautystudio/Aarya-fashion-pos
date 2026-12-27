// lib/analyticsScope.ts
//
// Analytics views: All Bills, Product or Service.
//
// The view follows the type of each line on a bill, never GST. A bill with both products and
// services shows in both views with only that view's lines, and its bill-level amounts (discounts,
// GST, delivery, total) are divided by the value of the lines. The two parts always add up to the
// bill, so Product + Service = All Bills. Saved bills are not changed.

import type { OrderTotals } from './orderTotals';

export type AnalyticsScope = 'all' | 'product' | 'service';

/** A bill as seen from one view. `scopeFull` is the untouched bill, `scopeShare` this view's part of its value. */
export type Scoped<T> = T & { scopeFull?: T; scopeShare?: number };

type Line = { name?: string; snapshot_name?: string; item_type?: string; price?: number; snapshot_price?: number; qty?: number; quantity?: number };

// Settles float noise first, so both views round a half paisa the same way.
const r2 = (n: number) => Math.round(Number((n * 100).toFixed(6))) / 100;
const lineName = (it: Line) => String(it.name || it.snapshot_name || '');
const lineValue = (it: Line) => (Number(it.price ?? it.snapshot_price) || 0) * (Number(it.qty ?? it.quantity) || 0);

/** Lines saved before services existed have no type: they were all product sales. */
const kindOf = (it: Line): AnalyticsScope => (it.item_type === 'service' ? 'service' : 'product');

/** One view's part of an amount. Service takes what is left after Product, so no paisa is lost or counted twice. */
export function splitAmount(amount: number, share: number, scope: AnalyticsScope): number {
  if (scope === 'all' || share >= 1) return amount;
  return scope === 'product' ? r2(amount * share) : r2(amount - r2(amount * (1 - share)));
}

const MONEY_FIELDS = ['subtotal', 'discount', 'manualDiscount', 'couponDiscount', 'gstAmount', 'deliveryFee', 'grandTotal', 'grand_total', 'total'];

/** The bills that belong to a view, each with only that view's lines and its part of the money. */
export function scopeOrders<T extends { items?: unknown }>(orders: T[], scope: AnalyticsScope): Scoped<T>[] {
  if (scope === 'all') return orders;
  return orders.flatMap((order) => {
    // Very old bills kept GST as a line of its own; it is tax on the others, not a sale.
    const lines = ((order.items as Line[] | undefined) || []).filter((it) => !lineName(it).startsWith('GST ('));
    const mine = lines.filter((it) => kindOf(it) === scope);
    if (mine.length === 0) return [];
    const all = lines.reduce((sum, it) => sum + lineValue(it), 0);
    const share =
      mine.length === lines.length ? 1 : all > 0 ? mine.reduce((sum, it) => sum + lineValue(it), 0) / all : mine.length / lines.length;
    const amounts: Record<string, number> = {};
    const source = order as Record<string, unknown>;
    for (const key of MONEY_FIELDS) {
      if (source[key] != null) amounts[key] = splitAmount(Number(source[key]) || 0, share, scope);
    }
    return [{ ...order, ...amounts, items: mine, scopeFull: order, scopeShare: share }];
  });
}

/** A bill's calculated totals for one view. */
export function scopeTotals(t: OrderTotals, share: number, scope: AnalyticsScope): OrderTotals {
  if (scope === 'all' || share >= 1) return t;
  const part = (n: number) => splitAmount(n, share, scope);
  const [grandTotal, gstAmount, cgst, deliveryFee] = [part(t.grandTotal), part(t.gstAmount), part(t.cgst), part(t.deliveryFee)];
  return {
    ...t,
    subtotal: part(t.subtotal),
    manualDiscount: part(t.manualDiscount),
    couponDiscount: part(t.couponDiscount),
    discount: part(t.discount),
    gstAmount,
    cgst,
    sgst: r2(gstAmount - cgst),
    deliveryFee,
    taxableAmount: r2(grandTotal - gstAmount - deliveryFee),
    grandTotal,
  };
}
