// Contact details, hours and company info are editable in the admin
// (Website content → Site settings); defaults live in src/lib/content.ts.

export const NAV: [href: string, label: string][] = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/rentals", "Rentals"],
  ["/blog", "Journal"],
  ["/contact", "Contact"],
];

export const fmtDate = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
