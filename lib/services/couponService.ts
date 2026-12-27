import { isSupabaseConfigured, supabase } from '../supabase'
import { couponDiscountFor, couponProblem, type CouponRow } from '../couponRules'

export type AppliedCoupon = {
  code: string
  percentage: number
  discount: number
  minOrder: number
}

export async function validateCoupon(
  rawCode: string,
  subtotal: number,
  customerPhone?: string,
): Promise<{ data: AppliedCoupon | null; error: string | null }> {
  const code = rawCode.trim().toUpperCase()

  if (!isSupabaseConfigured) {
    return { data: null, error: 'Coupon validation requires a live database connection' }
  }

  try {
    const { data, error: dbErr } = await supabase.from('coupons').select('*').ilike('code', code)
    if (dbErr) return { data: null, error: 'Failed to validate coupon. Try again.' }

    // ilike treats "_" as "any letter", so keep only the exact code.
    const coupon = (data as CouponRow[] | null)?.find((c) => c.code.trim().toUpperCase() === code)
    if (!coupon) return { data: null, error: 'Invalid coupon code' }

    const problem = couponProblem(coupon, subtotal, customerPhone)
    if (problem) return { data: null, error: problem }

    const percentage = Number(coupon.percentage)
    return {
      data: {
        code: String(coupon.code),
        percentage,
        discount: couponDiscountFor(percentage, subtotal),
        minOrder: Number(coupon.min_order_value || 0),
      },
      error: null,
    }
  } catch {
    return { data: null, error: 'Failed to validate coupon. Try again.' }
  }
}
