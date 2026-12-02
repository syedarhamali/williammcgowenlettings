// Tenant fees, deposits and compliance documents — the single place to update.
// Amounts follow the Tenant Fees Act 2019 (England) caps for assured shorthold
// tenancies. Check with your compliance adviser before changing them.

/** Weekly rent from a monthly figure: (monthly × 12) ÷ 52, as the Act requires. */
export const weeklyRent = (monthly: number) => (monthly * 12) / 52;

/** Holding deposit: max 1 week's rent. Rounded down so the cap is never exceeded. */
export const holdingDeposit = (monthly: number) => Math.floor(weeklyRent(monthly));

/** Tenancy deposit: max 5 weeks' rent (6 weeks if annual rent is £50,000 or more). */
export const tenancyDeposit = (monthly: number) =>
  Math.floor(weeklyRent(monthly) * (monthly * 12 >= 50000 ? 6 : 5));

export const gbp = (n: number) => "£" + n.toLocaleString("en-GB", { maximumFractionDigits: 0 });

export type Fee = { name: string; amount: string; detail: string };

export const BEFORE_YOU_MOVE_IN: Fee[] = [
  {
    name: "Holding deposit",
    amount: "1 week's rent",
    detail:
      "Reserves the property while referencing and paperwork are completed. With your agreement it goes towards your first month's rent. " +
      "It may be kept if you give false or misleading information, fail Right to Rent checks, withdraw, or don't take reasonable steps to sign the tenancy agreement within 15 calendar days (or another deadline we agree in writing).",
  },
  {
    name: "Tenancy deposit",
    amount: "5 weeks' rent",
    detail:
      "Six weeks' rent where the total annual rent is £50,000 or more. Your deposit is protected in a government-approved tenancy deposit scheme within 30 days of receipt, and we send you the prescribed information.",
  },
  {
    name: "Rent",
    amount: "As advertised",
    detail: "Usually one month's rent in advance, paid before you move in.",
  },
];

export const DURING_YOUR_TENANCY: Fee[] = [
  {
    name: "Unpaid rent",
    amount: "3% above Bank of England base rate",
    detail: "Interest charged on rent that is more than 14 days overdue, calculated from the date it was due until it is paid.",
  },
  {
    name: "Lost keys or security devices",
    amount: "Reasonable costs",
    detail:
      "Where you lose keys, fobs or other security devices, you pay the reasonable cost of replacing them — or of a locksmith and new locks where that's needed. We always show you the invoice.",
  },
  {
    name: "Changing your tenancy agreement",
    amount: "£50 (inc. VAT)",
    detail:
      "When you ask to change the agreement — for example to add a pet clause or change a sharer — or the reasonable costs incurred if higher.",
  },
  {
    name: "Leaving early",
    amount: "Landlord's loss",
    detail:
      "If you ask to end your tenancy early and the landlord agrees, you pay the landlord's reasonable costs and any rent until a new tenant moves in — never more than the rent you would have paid for the rest of the tenancy.",
  },
  {
    name: "Bills and household charges",
    amount: "Paid to suppliers",
    detail:
      "Utilities (gas, electricity, water), council tax, TV licence, broadband, phone and other communication services — unless the advert says bills are included.",
  },
];

/** Compliance documents. Add an `href` (e.g. "/docs/cmp-certificate.pdf" in public/docs) to make a tile downloadable. */
export type Doc = { title: string; text: string; href?: string };
export const DOCUMENTS: Doc[] = [
  { title: "The Property Ombudsman", text: "We are members of The Property Ombudsman redress scheme. If we can't resolve a complaint, you can refer it to them free of charge." },
  { title: "Client Money Protection", text: "Money we hold on behalf of tenants and landlords is protected by a Client Money Protection scheme." },
  { title: "Complaints procedure", text: "Our written procedure explains how to raise a complaint and the timescales we work to." },
  { title: "NRLA membership", text: "We are members of the National Residential Landlords Association." },
  { title: "ICO registration", text: "We are registered with the Information Commissioner's Office for handling your personal data." },
];
