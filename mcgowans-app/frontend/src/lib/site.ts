export const SITE = {
  name: "McGowans",
  phone: "0208 450 0845",
  tel: "tel:02084500845",
  email: "info@williammcgowanlettings.com",
  facebook: "https://www.facebook.com/profile.php?id=61590482489536",
  address: "300 Neasden Lane · London NW10 0AD",
};

/** Company details shown on the legal pages. Leave a value empty ("") to hide that line. */
export const LEGAL = {
  company: "William McGowan Lettings Ltd",
  tradingAs: "McGowans",
  address: "300 Neasden Lane, Neasden, London NW10 0AD",
  companyNumber: "", // e.g. "01234567" — registered in England and Wales
  icoNumber: "", // ICO data protection registration number
  website: "williammcgowanlettings.com",
  updated: "2 December 2026",
};

export const NAV: [href: string, label: string][] = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/rentals", "Rentals"],
  ["/blog", "Journal"],
  ["/contact", "Contact"],
];

export const fmtDate = (d: string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
