export const SITE = {
  name: "McGowans",
  phone: "0208 450 0845",
  tel: "tel:02084500845",
  email: "info@williammcgowanlettings.com",
  facebook: "https://www.facebook.com/profile.php?id=61590482489536",
  address: "300 Neasden Lane · London NW10 0AD",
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
