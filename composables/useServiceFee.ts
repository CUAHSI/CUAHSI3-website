// Hire CUAHSI pricing (Jordan, 24 December 2026): every rate is our cost (fully burdened salary: salary, fringe
// benefits and overhead, the same for everyone) plus a service fee. Members get a discount on the service fee
// only, not on our cost. The fee and the discount are set here only: the Hire CUAHSI page, its $100 example
// and the membership page all follow, except the Hire CUAHSI page's <noscript> line, which must stay static text and
// types the member discount (20%) by hand: change it there too. The listed hourly rates in pages/hire-cuahsi/index.vue already
// include SERVICE_FEE (Jordan, 24 December 2026); if the fee changes, those rates change too.
export const SERVICE_FEE = 0.30
export const MEMBER_FEE_DISCOUNT = 0.20

// The member's fee: 30% less 20% of it is 24%
export const MEMBER_SERVICE_FEE = SERVICE_FEE * (1 - MEMBER_FEE_DISCOUNT)

// A listed (nonmember) hourly rate, which includes SERVICE_FEE, as a member pays it, to the dollar
export function memberRate(listedRate: number) {
  return Math.round(listedRate * (1 + MEMBER_SERVICE_FEE) / (1 + SERVICE_FEE))
}

// 0.3 -> "30%", 0.245 -> "24.5%" (one decimal only when the number is not whole)
export function percent(share: number) {
  const p = Math.round(share * 1000) / 10
  return `${Number.isInteger(p) ? p.toFixed(0) : p.toFixed(1)}%`
}
