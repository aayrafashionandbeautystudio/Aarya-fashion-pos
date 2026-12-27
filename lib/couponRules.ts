import { shopToday } from './shopDate'

export type CouponRow = {
  id: number
  code: string
  percentage: number
  is_active: boolean
  expiry_date?: string | null
  usage_limit?: number | null
  usage_count?: number | null
  min_order_value?: number | null
  sent_only?: boolean | null
  sent_phones?: string[] | null
}

const rupees = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`

export const couponDiscountFor = (percentage: number, subtotal: number) =>
  Math.round((subtotal * Number(percentage) / 100) * 100) / 100

/** Why this coupon cannot be used on the bill, or null when it can. */
export function couponProblem(c: CouponRow, subtotal: number, customerPhone?: string): string | null {
  if (!c.is_active) return 'This coupon is switched off'

  // Valid through the whole expiry day, as shown on the coupon.
  if (c.expiry_date && String(c.expiry_date).slice(0, 10) < shopToday()) return 'This coupon has expired'

  const usageLimit = Number(c.usage_limit || 0)
  if (usageLimit > 0 && Number(c.usage_count || 0) >= usageLimit) return 'Coupon usage limit has been reached'

  if (c.sent_only) {
    const phone = (customerPhone || '').replace(/\D/g, '').slice(-10)
    if (!phone) return 'Enter the customer mobile number to use this coupon'
    if (!(Array.isArray(c.sent_phones) ? c.sent_phones : []).includes(phone)) {
      return 'This coupon was not sent to this mobile number'
    }
  }

  const min = Number(c.min_order_value || 0)
  if (subtotal < min) {
    return `Minimum order is ${rupees(min)}. Add ${rupees(Math.round((min - subtotal) * 100) / 100)} more to use this coupon`
  }
  return null
}
