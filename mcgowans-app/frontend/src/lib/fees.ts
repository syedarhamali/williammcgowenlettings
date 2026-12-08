// Deposit maths for the Tenant Fees Act 2019 (England) caps. The fee wording
// itself is editable in the admin (Website content → Tenant fees).

/** Weekly rent from a monthly figure: (monthly × 12) ÷ 52, as the Act requires. */
export const weeklyRent = (monthly: number) => (monthly * 12) / 52;

/** Holding deposit: max 1 week's rent. Rounded down so the cap is never exceeded. */
export const holdingDeposit = (monthly: number) => Math.floor(weeklyRent(monthly));

/** Tenancy deposit: max 5 weeks' rent (6 weeks if annual rent is £50,000 or more). */
export const tenancyDeposit = (monthly: number) =>
  Math.floor(weeklyRent(monthly) * (monthly * 12 >= 50000 ? 6 : 5));

export const gbp = (n: number) => "£" + n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
