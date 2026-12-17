// Editable website content: what can be edited on each page (the schema the
// admin editor is built from) and the starting text/images (the defaults).
// Saved edits are stored in MongoDB per page key and merged over these
// defaults, so a page always renders even before anything has been edited.

/* ---------------- Field definitions ---------------- */
type Base = { key: string; label: string; hint?: string };
export type Field =
  | (Base & { type: "text" | "textarea" | "markdown" | "url" | "date" })
  | (Base & { type: "image" })
  | (Base & { type: "images"; max?: number })
  | (Base & { type: "file"; accept?: string })
  | (Base & { type: "hours" })
  | (Base & { type: "list"; fields: Field[]; itemLabel?: string; titleKey?: string; max?: number });

export type SectionDef = { key: string; title: string; hint?: string; fields: Field[] };
export type PageDef = { key: string; title: string; path: string | null; description: string; sections: SectionDef[] };

const t = (key: string, label: string, hint?: string): Field => ({ type: "text", key, label, hint });
const ta = (key: string, label: string, hint?: string): Field => ({ type: "textarea", key, label, hint });
const md = (key: string, label: string, hint?: string): Field => ({ type: "markdown", key, label, hint });
const img = (key: string, label: string, hint?: string): Field => ({ type: "image", key, label, hint });
const url = (key: string, label: string, hint?: string): Field => ({ type: "url", key, label, hint });

const hero = (hint?: string): SectionDef => ({
  key: "hero", title: "Page banner", hint,
  fields: [t("title", "Heading"), ta("text", "Intro text"), img("image", "Background photo", "Shown dimmed behind the heading.")],
});
const split = (key: string, title: string, withList = false, withButton = true): SectionDef => ({
  key, title,
  fields: [
    img("image", "Photo"), t("kicker", "Small label above heading"), t("title", "Heading"),
    ta("text", "Text", "Leave a blank line between paragraphs."),
    ...(withList ? [{ type: "list", key: "bullets", label: "Bullet points", itemLabel: "Point", titleKey: "text", fields: [t("text", "Point")] } as Field] : []),
    ...(withButton ? [t("buttonLabel", "Button label"), url("buttonLink", "Button link", "e.g. /about or /contact?type=landlord")] : []),
  ],
});

/* ---------------- Opening hours ---------------- */
export type DayHours = { closed: boolean; open: string; close: string };
export type Week = DayHours[]; // index 0 = Monday … 6 = Sunday
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekOf = (sat: DayHours): Week => [
  ...Array.from({ length: 5 }, () => ({ closed: false, open: "09:00", close: "17:00" })),
  sat,
  { closed: true, open: "", close: "" },
];

/* ---------------- Page definitions ---------------- */
export const PAGES: PageDef[] = [
  {
    key: "site", title: "Site settings", path: null,
    description: "Phone, email, address, opening hours, footer and partner logos — used across every page.",
    sections: [
      {
        key: "contact", title: "Contact details",
        fields: [
          t("phone", "Phone number"), t("email", "Email address"),
          t("addressShort", "Short address", "Shown in the top bar, e.g. 300 Neasden Lane · London NW10 0AD"),
          ta("addressFull", "Full postal address", "One line per row."),
          t("mapQuery", "Map search", "What Google Maps searches for on the contact page."),
          url("facebook", "Facebook page link"),
        ],
      },
      {
        key: "hours", title: "Opening hours",
        hint: "Used on the contact page, including the live \"Office open now\" badge.",
        fields: [
          { type: "hours", key: "week", label: "Current hours" },
          t("holidayNote", "Bank holidays", "e.g. Closed on bank holidays"),
        ],
      },
      {
        key: "upcomingHours", title: "Upcoming change to opening hours",
        hint: "Optional. Set a start date and the new hours: visitors see a notice until then, and the new hours switch on automatically on that date. Clear the date to turn it off.",
        fields: [
          { type: "date", key: "from", label: "New hours start on" },
          { type: "hours", key: "week", label: "New hours" },
          t("notice", "Notice text (optional)", "Leave empty to generate one, e.g. \"From 1 January 2027 we will be closed on Saturdays.\""),
        ],
      },
      {
        key: "footer", title: "Footer",
        fields: [
          ta("about", "Short description"),
          { type: "list", key: "services", label: "Services column", itemLabel: "Service", titleKey: "text", fields: [t("text", "Name")] },
          { type: "list", key: "partners", label: "Partner logos", itemLabel: "Partner", titleKey: "alt", hint: "Shown above the footer on every page. Each logo links to the partner's website.",
            fields: [img("image", "Logo"), t("alt", "Partner name"), url("url", "Website link", "e.g. https://www.tpos.co.uk")] },
        ],
      },
      {
        key: "company", title: "Company details",
        hint: "Shown on the Privacy Policy and Terms & Conditions pages.",
        fields: [
          t("name", "Registered company name"), t("tradingAs", "Trading name"), t("companyNumber", "Company number"),
          t("icoNumber", "ICO registration number"), t("website", "Website address"),
        ],
      },
    ],
  },
  {
    key: "home", title: "Home page", path: "/", description: "Slideshow, welcome text, services, how we work and the closing call to action.",
    sections: [
      {
        key: "hero", title: "Top slideshow",
        fields: [
          { type: "images", key: "slides", label: "Slideshow photos", max: 6, hint: "Wide landscape photos work best. They change every 6 seconds." },
          t("kicker", "Small label"), t("title", "Heading"), t("titleAccent", "Heading — highlighted ending", "Shown in yellow italics after the heading."),
          ta("text", "Intro text"), t("buttonLabel", "Button label"), url("buttonLink", "Button link"),
        ],
      },
      {
        key: "welcome", title: "Welcome",
        fields: [
          t("kicker", "Small label"), t("titleBefore", "Heading — start"), t("titleHighlight", "Heading — highlighted words"), t("titleAfter", "Heading — end"),
          ta("text", "Text"), t("signature", "Signature"),
          { type: "list", key: "figures", label: "Key figures", itemLabel: "Figure", titleKey: "label", max: 4,
            fields: [t("value", "Number", "e.g. 30 — counts up when shown. Text like 24/7 is shown as-is."), t("suffix", "After the number", "e.g. +"), t("label", "Label")] },
        ],
      },
      { key: "featured", title: "Available now", fields: [t("kicker", "Small label"), t("title", "Heading"), t("emptyText", "Text when nothing is available")] },
      split("split1", "Photo + text block 1", true),
      split("split2", "Photo + text block 2 (dark)"),
      {
        key: "services", title: "What we offer",
        fields: [t("kicker", "Small label"), t("title", "Heading"),
          { type: "list", key: "items", label: "Services", itemLabel: "Service", titleKey: "title", max: 3, hint: "Icons are fixed: tools, house, people.", fields: [t("title", "Title"), ta("text", "Text")] }],
      },
      {
        key: "journey", title: "How we work",
        fields: [t("kicker", "Small label"), t("title", "Heading"),
          { type: "list", key: "steps", label: "Steps", itemLabel: "Step", titleKey: "title", max: 6, fields: [t("title", "Title"), ta("text", "Text")] }],
      },
      {
        key: "group", title: "The McGowans group",
        fields: [t("kicker", "Small label"), t("title", "Heading"),
          { type: "list", key: "companies", label: "Companies", itemLabel: "Company", titleKey: "name", fields: [t("tag", "Small label", "e.g. ~40 properties"), t("name", "Name"), ta("text", "Description")] }],
      },
      { key: "journal", title: "Blog preview", fields: [t("kicker", "Small label"), t("title", "Heading")] },
      { key: "cta", title: "Closing call to action", fields: [t("kicker", "Small label"), t("title", "Heading"), t("buttonLabel", "Second button label"), url("buttonLink", "Second button link")] },
    ],
  },
  {
    key: "about", title: "About us", path: "/about", description: "Story, why choose us, team, reviews and newsletter sign-up.",
    sections: [
      hero(),
      split("story", "Our story", false, false),
      split("local", "Local expertise (dark)", false, false),
      {
        key: "why", title: "Why choose McGowans",
        fields: [t("kicker", "Small label"), t("title", "Heading"),
          { type: "list", key: "items", label: "Reasons", itemLabel: "Reason", titleKey: "title", fields: [t("title", "Title"), ta("text", "Text")] }],
      },
      {
        key: "team", title: "Our team",
        fields: [t("kicker", "Small label"), t("title", "Heading"),
          { type: "list", key: "members", label: "Team members", itemLabel: "Person", titleKey: "name", fields: [img("photo", "Photo", "Portrait photos work best."), t("name", "Name"), t("role", "Role")] }],
      },
      {
        key: "reviews", title: "Client reviews",
        hint: "Remove all reviews to hide this section.",
        fields: [t("kicker", "Small label"), t("title", "Heading"),
          { type: "list", key: "items", label: "Reviews", itemLabel: "Review", titleKey: "cite", fields: [ta("quote", "Review"), t("cite", "Name · type", "e.g. Sarah · Tenant")] }],
      },
      { key: "newsletter", title: "Newsletter sign-up", fields: [t("title", "Heading"), ta("text", "Text")] },
    ],
  },
  {
    key: "contact", title: "Contact", path: "/contact", description: "Banner and form heading. Phone, email, address and hours are in Site settings.",
    sections: [hero(), { key: "form", title: "Enquiry form", fields: [t("kicker", "Small label"), t("title", "Heading"), t("success", "Thank-you message")] }],
  },
  { key: "rentals", title: "Rentals", path: "/rentals", description: "Banner on the property listings page. Listings themselves are under Properties.", sections: [hero()] },
  { key: "blog", title: "Blog", path: "/blog", description: "Banner on the blog page. Posts themselves are under Blog.", sections: [hero()] },
  {
    key: "tenant-fees", title: "Tenant fees", path: "/tenant-fees", description: "Fees, deposits, certificates and downloadable documents.",
    sections: [
      hero(),
      {
        key: "intro", title: "Introduction",
        fields: [
          t("kicker", "Small label"), t("titleBefore", "Heading — start"), t("titleHighlight", "Heading — highlighted words"), t("titleAfter", "Heading — end"),
          ta("text", "Text", "Leave a blank line between paragraphs."), t("fine", "Small print"),
          { type: "list", key: "glance", label: "Headline figures", itemLabel: "Figure", titleKey: "label", max: 4, fields: [t("value", "Value", "e.g. £0 or 5 wks"), t("label", "Label")] },
        ],
      },
      {
        key: "before", title: "Before you move in",
        fields: [t("kicker", "Small label"), t("title", "Heading"), ta("text", "Text"),
          { type: "list", key: "fees", label: "Fees", itemLabel: "Fee", titleKey: "name", fields: [t("name", "Name"), t("amount", "Amount"), ta("detail", "Details")] }],
      },
      {
        key: "during", title: "During your tenancy",
        fields: [t("kicker", "Small label"), t("title", "Heading"), ta("text", "Text"),
          { type: "list", key: "fees", label: "Fees", itemLabel: "Fee", titleKey: "name", fields: [t("name", "Name"), t("amount", "Amount"), ta("detail", "Details")] },
          t("noteTitle", "Note heading"), ta("noteText", "Note text")],
      },
      {
        key: "docs", title: "Certificates & procedures",
        fields: [t("kicker", "Small label"), t("title", "Heading"),
          { type: "list", key: "items", label: "Documents", itemLabel: "Document", titleKey: "title",
            fields: [t("title", "Title"), ta("text", "Description"), { type: "file", key: "file", label: "PDF", accept: "application/pdf", hint: "Upload a PDF to show a Download button. Without one, visitors can request a copy by email." }] }],
      },
      { key: "cta", title: "Closing call to action", fields: [t("kicker", "Small label"), t("title", "Heading")] },
    ],
  },
  {
    key: "privacy", title: "Privacy policy", path: "/privacy-policy", description: "The privacy notice, section by section.",
    sections: [{
      key: "page", title: "Privacy policy",
      fields: [t("title", "Page heading"), t("updated", "Last updated", "e.g. 2 December 2026"), ta("intro", "Introduction"),
        { type: "list", key: "sections", label: "Sections", itemLabel: "Section", titleKey: "title",
          fields: [t("title", "Heading"), md("body", "Text", "Formatting: **bold**, - bullet points, [link text](https://…).")] }],
    }],
  },
  {
    key: "terms", title: "Terms & conditions", path: "/terms", description: "Website terms, section by section.",
    sections: [{
      key: "page", title: "Terms & conditions",
      fields: [t("title", "Page heading"), t("updated", "Last updated"), ta("intro", "Introduction"),
        { type: "list", key: "sections", label: "Sections", itemLabel: "Section", titleKey: "title",
          fields: [t("title", "Heading"), md("body", "Text", "Formatting: **bold**, - bullet points, [link text](https://…).")] }],
    }],
  },
];

export const pageDef = (key: string) => PAGES.find((p) => p.key === key);

/* ---------------- Default content (today's wording) ---------------- */
const U = (n: string) => `/img/london/${n}.webp`;
const company = "{{company}}"; // replaced with the company details from Site settings

export const DEFAULTS = {
  site: {
    contact: {
      phone: "0208 450 0845",
      email: "info@williammcgowanlettings.com",
      addressShort: "300 Neasden Lane · London NW10 0AD",
      addressFull: "William McGowan Lettings Limited\n300 Neasden Lane\nNeasden, London NW10 0AD\nUnited Kingdom",
      mapQuery: "300 Neasden Lane, London NW10 0AD",
      facebook: "https://www.facebook.com/profile.php?id=61590482489536",
    },
    hours: { week: weekOf({ closed: false, open: "10:00", close: "13:00" }), holidayNote: "Closed on bank holidays" },
    upcomingHours: { from: "2027-01-01", week: weekOf({ closed: true, open: "", close: "" }), notice: "" },
    footer: {
      about: "Real estate specialists in properties around North West London.",
      services: ["JWM HMO Properties Limited", "WMJH Ltd", "O'Dea Properties", "William McGowan Property Investments LLP", "McGowan Lettings"].map((text) => ({ text })),
      partners: [
        { image: "/img/partners/property-ombudsman.webp", alt: "The Property Ombudsman", url: "https://www.tpos.co.uk" },
        { image: "/img/partners/tsi-approved-code.webp", alt: "Trading Standards Approved Code", url: "https://www.tradingstandards.uk" },
        { image: "/img/partners/property-redress-scheme.webp", alt: "Property Redress Scheme", url: "https://www.theprs.co.uk" },
        { image: "/img/partners/ico.webp", alt: "Information Commissioner's Office", url: "https://ico.org.uk" },
        { image: "/img/partners/london-landlord-accreditation.webp", alt: "London Landlord Accreditation Scheme", url: "https://www.londonlandlords.org.uk" },
        { image: "/img/partners/ukala.webp", alt: "UKALA — The UK Association of Letting Agents", url: "https://www.ukala.org.uk" },
        { image: "/img/partners/nrla.webp", alt: "NRLA — National Residential Landlords Association", url: "https://www.nrla.org.uk" },
      ],
    },
    company: { name: "William McGowan Lettings Limited", tradingAs: "McGowans", companyNumber: "", icoNumber: "ZB715020", website: "williammcgowanlettings.com" },
  },

  home: {
    hero: {
      slides: [U("regent-street"), U("city-skyline"), U("greenwich")],
      kicker: "Property services across North West London",
      title: "Helping you find a home", titleAccent: "with purpose",
      text: "Rooms, flats and houses in NW10, NW2 and the surrounding areas — from a family-run agency with over 30 years of local experience.",
      buttonLabel: "View rentals", buttonLink: "/rentals",
    },
    welcome: {
      kicker: "Family-run since the 1990s",
      titleBefore: "A letting agency that treats", titleHighlight: "every resident", titleAfter: "like a guest",
      text: "We are a family-run letting agency serving North West London for over 30 years. We manage our own portfolio as well as properties for other landlords — rooms, flats and houses in NW10, NW2 and surrounding areas — with an in-house maintenance team and a 24-hour contact number.",
      signature: "— The McGowan family",
      figures: [
        { value: "30", suffix: "+", label: "Years in NW London" },
        { value: "70", suffix: "+", label: "Years combined experience" },
        { value: "24/7", suffix: "", label: "Contact number" },
        { value: "5", suffix: "", label: "Group companies" },
      ],
    },
    featured: { kicker: "Exclusive property selection", title: "Available now", emptyText: "New homes are added regularly — call us to hear about upcoming availability." },
    split1: {
      image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1400&q=80",
      kicker: "Why choose McGowans", title: "Every home, carefully selected",
      text: "Quality rental homes that offer comfort, convenience and excellent value — each chosen to meet the standards our residents expect.",
      bullets: ["Local expertise across NW10 & NW2", "Carefully selected properties", "Personal, honest service", "Fast & efficient lettings", "Trusted by landlords & tenants"].map((text) => ({ text })),
      buttonLabel: "More about us", buttonLink: "/about",
    },
    split2: {
      image: "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1400&q=80",
      kicker: "For landlords", title: "Your property, in caring hands",
      text: "We support landlords in achieving the best returns from their investments, with an in-house maintenance team behind every tenancy and close links to councils and housing associations.",
      buttonLabel: "Talk to us about letting", buttonLink: "/contact?type=landlord",
    },
    services: {
      kicker: "What we offer", title: "Everything taken care of",
      items: [
        { title: "In-house maintenance", text: "Our own team and a 24-hour number, so repairs are handled quickly." },
        { title: "Residential", text: "From studios and rooms to family homes across North West London." },
        { title: "Local housing", text: "Working with local councils and housing associations." },
      ],
    },
    journey: {
      kicker: "How we work", title: "From first enquiry to move-in",
      steps: [
        { title: "Enquire", text: "Call, email or send a form — we respond within 24 hours." },
        { title: "View", text: "Arrange a viewing at a time that suits you." },
        { title: "Reserve", text: "Straightforward referencing and clear paperwork." },
        { title: "Move in", text: "Keys in hand, with our 24-hour number for support." },
      ],
    },
    group: {
      kicker: "Our portfolio", title: "The McGowans group",
      companies: [
        { tag: "~40 properties", name: "JWM HMO Properties Limited", text: "Multiple-occupancy homes let to social housing and private rental applicants." },
        { tag: "~10 dwellings", name: "WMJH Ltd", text: "Leasehold and freehold tenanted dwellings, with ongoing acquisition plans." },
        { tag: "Managed", name: "O'Dea Properties", text: "A cluster of dwellings owned by Jillian McGowan and managed by our lettings team." },
        { tag: "Mixed use", name: "William McGowan Property Investments LLP", text: "Combined residential and commercial premises, from retail to hospitality units." },
      ],
    },
    journal: { kicker: "The McGowans blog", title: "News & guides" },
    cta: { kicker: "Get in touch", title: "Looking for a home, or a team to manage yours?", buttonLabel: "Send an enquiry", buttonLink: "/contact" },
  },

  about: {
    hero: { title: "Real estate specialists", text: "A family-run property services company, rooted in North West London.", image: U("trafalgar-square") },
    story: {
      image: U("mcgowans-shopfront"), kicker: "Our story", title: "Three decades in the neighbourhood",
      text: "William McGowan Lettings Ltd is a well-established, family-run property services company based in North West London. Founded 29 years ago by our Director and Owner, William McGowan, the business has built a reputation for professionalism, integrity and exceptional local expertise.",
    },
    local: {
      image: U("neasden-station"), kicker: "Local expertise", title: "We live where we work",
      text: "Our sales, lettings and property management team all live within the communities we serve, and have been managing properties — both from our own portfolio and on behalf of other landlords — for over 30 years.\n\nWith a combined industry experience of more than 70 years, we offer unrivalled knowledge of North West London, helping clients make informed property decisions with confidence.",
    },
    why: {
      kicker: "Why choose McGowans", title: "Finding the right home is about more than just a property",
      items: [
        { title: "Local expertise", text: "Extensive knowledge of the North West London rental market — for tenants and landlords alike." },
        { title: "Carefully selected properties", text: "Quality homes offering comfort, convenience and excellent value." },
        { title: "Personal service", text: "Honest advice, clear communication and support throughout." },
        { title: "Fast & efficient lettings", text: "An experienced team ensuring a smooth, stress-free experience." },
        { title: "Trusted by landlords & tenants", text: "Lasting relationships built on professionalism and transparency." },
      ],
    },
    team: {
      kicker: "Our team", title: "Meet the people behind McGowans",
      members: [
        { photo: "", name: "William McGowan", role: "Director & Owner" },
        { photo: "", name: "Team member", role: "Lettings" },
        { photo: "", name: "Team member", role: "Property management" },
        { photo: "", name: "Team member", role: "Maintenance" },
      ],
    },
    reviews: {
      kicker: "Client stories", title: "What our residents say",
      items: [
        { quote: "Real client review goes here — ideally from a long-standing tenant.", cite: "Client name · Tenant" },
        { quote: "Real client review goes here — ideally from a landlord you manage for.", cite: "Client name · Landlord" },
        { quote: "Real client review goes here — e.g. from a council or housing association partner.", cite: "Client name · Partner" },
      ],
    },
    newsletter: { title: "Stay informed on new properties", text: "Be the first to hear when new rooms, flats and houses become available." },
  },

  contact: {
    hero: { title: "Get in touch", text: "Whether you're looking for a home or a team to look after yours, we'd love to hear from you.", image: U("mcgowans-shopfront") },
    form: { kicker: "Let's connect", title: "Send us a message", success: "Thank you! Your message has been sent — we respond within 24 hours." },
  },
  rentals: { hero: { title: "Rental properties", text: "Discover quality rental properties across North West London, carefully selected to suit a variety of lifestyles and requirements.", image: U("regent-street-crowds") } },
  blog: { hero: { title: "The McGowans blog", text: "News, guides and local insight for tenants and landlords across North West London.", image: U("trafalgar-fountain") } },

  "tenant-fees": {
    hero: { title: "Tenant fees", text: "Clear, upfront costs with no admin fees — everything you could be asked to pay when renting through McGowans.", image: U("british-museum") },
    intro: {
      kicker: "Permitted payments", titleBefore: "No", titleHighlight: "admin fees", titleAfter: ". No surprises.",
      text: "Under the Tenant Fees Act 2019, letting agents and landlords in England can only charge tenants for a short list of permitted payments. We don't charge for viewings, referencing, credit checks, tenancy agreements, inventories or check-out.",
      fine: "Applies to assured shorthold tenancies, licences to occupy and student lettings in England. All fees include VAT.",
      glance: [{ value: "£0", label: "Admin & referencing" }, { value: "1 wk", label: "Holding deposit" }, { value: "5 wks", label: "Tenancy deposit" }, { value: "£50", label: "Tenancy changes" }],
    },
    before: {
      kicker: "Step one", title: "Before you move in", text: "What you pay to secure a home and start your tenancy.",
      fees: [
        { name: "Holding deposit", amount: "1 week's rent", detail: "Reserves the property while referencing and paperwork are completed. With your agreement it goes towards your first month's rent. It may be kept if you give false or misleading information, fail Right to Rent checks, withdraw, or don't take reasonable steps to sign the tenancy agreement within 15 calendar days (or another deadline we agree in writing)." },
        { name: "Tenancy deposit", amount: "5 weeks' rent", detail: "Six weeks' rent where the total annual rent is £50,000 or more. Your deposit is protected in a government-approved tenancy deposit scheme within 30 days of receipt, and we send you the prescribed information." },
        { name: "Rent", amount: "As advertised", detail: "Usually one month's rent in advance, paid before you move in." },
      ],
    },
    during: {
      kicker: "Step two", title: "During your tenancy", text: "Charges that only apply in specific situations, or that you pay directly to suppliers.",
      fees: [
        { name: "Unpaid rent", amount: "3% above Bank of England base rate", detail: "Interest charged on rent that is more than 14 days overdue, calculated from the date it was due until it is paid." },
        { name: "Lost keys or security devices", amount: "Reasonable costs", detail: "Where you lose keys, fobs or other security devices, you pay the reasonable cost of replacing them — or of a locksmith and new locks where that's needed. We always show you the invoice." },
        { name: "Changing your tenancy agreement", amount: "£50 (inc. VAT)", detail: "When you ask to change the agreement — for example to add a pet clause or change a sharer — or the reasonable costs incurred if higher." },
        { name: "Leaving early", amount: "Landlord's loss", detail: "If you ask to end your tenancy early and the landlord agrees, you pay the landlord's reasonable costs and any rent until a new tenant moves in — never more than the rent you would have paid for the rest of the tenancy." },
        { name: "Bills and household charges", amount: "Paid to suppliers", detail: "Utilities (gas, electricity, water), council tax, TV licence, broadband, phone and other communication services — unless the advert says bills are included." },
      ],
      noteTitle: "Company lets and other tenancies",
      noteText: "Different fees can apply to company lets and tenancies outside the Tenant Fees Act. Please ask us for the fee schedule before you apply.",
    },
    docs: {
      kicker: "Terms, certificates & procedures", title: "You're protected",
      items: [
        { title: "The Property Ombudsman", text: "We are members of The Property Ombudsman redress scheme (membership number D9383). If we can't resolve a complaint, you can refer it to them free of charge.", file: "/docs/property-ombudsman-certificate.pdf" },
        { title: "Client Money Protection", text: "Money we hold on behalf of tenants and landlords is covered by the UKALA Total Loss Client Money Protection scheme (UKALA number 177267).", file: "/docs/client-money-protection-certificate.pdf" },
        { title: "Complaints procedure", text: "Our written procedure explains how to raise a complaint and the timescales we work to.", file: "" },
        { title: "NRLA membership", text: "We are members of the National Residential Landlords Association.", file: "" },
        { title: "ICO registration", text: "We are registered with the Information Commissioner's Office for handling your personal data (registration reference ZB715020).", file: "/docs/ico-registration-certificate.pdf" },
      ],
    },
    cta: { kicker: "Questions about costs?", title: "We're happy to talk you through it" },
  },

  privacy: {
    page: {
      title: "Privacy Policy", updated: "2 December 2026",
      intro: "McGowans respects your privacy. This policy explains what personal information we collect through our website and when you contact us, how we use it, and the choices you have.",
      sections: [
        { title: "Who we are", body: `This website is run by the company below, which is the "controller" of your personal information under UK data protection law (the UK GDPR and the Data Protection Act 2018).\n\n${company}` },
        { title: "Information we collect", body: "We only collect information you choose to give us, plus the minimum technical data needed to run the website.\n\n- **Enquiries and viewing requests:** your name, email address, phone number (if given), whether you are a tenant, landlord or other enquirer, your message, your preferred viewing date and the property you asked about.\n- **New-property alerts:** your email address, if you subscribe.\n- **When you call, email or visit us:** the details you give us so we can help with your enquiry.\n- **Technical data:** like any website, our hosting provider receives your IP address and browser details when pages load. We use this only to deliver the site and keep it secure.\n\nIf you go on to rent or let a property through us, we will collect further information at that stage (for example for referencing and Right to Rent checks) and explain how we use it at the time." },
        { title: "How we use your information", body: "We use your information to:\n\n- reply to your enquiry and arrange viewings — *because you have asked us to (steps before entering into a contract)*;\n- send you new-property alerts — *with your consent, which you can withdraw at any time*;\n- keep records of enquiries, handle complaints and meet our legal and regulatory obligations — *legal obligation and our legitimate interests*;\n- keep the website secure and working properly, including checking form submissions for spam — *our legitimate interests*.\n\nWe do not sell your information, and we do not use it for automated decision-making or profiling." },
        { title: "Who we share it with", body: "We share personal information only where needed:\n\n- **Landlords** of a property you enquire about, so they can consider your interest.\n- **Service providers** who run our website and systems on our behalf, under contract and only on our instructions — currently Vercel (website hosting and image storage) and MongoDB Atlas (database).\n- **Professional advisers, regulators, The Property Ombudsman** or law enforcement, where the law requires or allows it." },
        { title: "International transfers", body: "Some of our service providers store or process data outside the UK, including in the United States and the European Economic Area. Where this happens we rely on UK adequacy regulations or appropriate safeguards such as the UK International Data Transfer Addendum, so your information keeps an equivalent level of protection." },
        { title: "How long we keep it", body: "- **Enquiries** that don't lead to a tenancy: up to 2 years from your last contact with us.\n- **New-property alerts:** until you unsubscribe.\n- **Tenancy and landlord records:** for as long as the law requires — usually 6 years after the tenancy or relationship ends." },
        { title: "Cookies and third-party content", body: "We don't use advertising or analytics cookies. The only cookie this website sets is a strictly necessary sign-in cookie (`mg_session`) used by our staff when they log in to manage the site. Visitors browsing the site don't receive it.\n\nSome pages include content from other services:\n\n- **Google Maps** on property and contact pages. When a map loads, Google may set its own cookies and receive your IP address — see [Google's privacy policy](https://policies.google.com/privacy).\n- **Google reCAPTCHA** protects our enquiry, newsletter and staff sign-in forms from spam. It only loads once you start filling in a form; Google then receives information about your device and browser and may set cookies — see [Google's privacy policy](https://policies.google.com/privacy) and [terms](https://policies.google.com/terms).\n- **Unsplash** serves some of the photography on our pages and receives your IP address when those images load.\n- **Facebook** is only linked to; nothing from Facebook loads unless you click through." },
        { title: "Your rights", body: "You have the right to:\n\n- ask for a copy of the personal information we hold about you;\n- ask us to correct or delete it;\n- object to, or ask us to restrict, how we use it;\n- withdraw consent at any time, for example to stop new-property alerts;\n- ask us to transfer information you gave us to another organisation.\n\nTo use any of these rights, email or call us using the details at the side of this page. We will respond within one month. There is normally no charge." },
        { title: "Keeping your information safe", body: "Your information is sent to us over an encrypted (HTTPS) connection and stored with providers that use industry-standard security. Access to enquiries is limited to our staff through password-protected accounts." },
        { title: "Complaints", body: "If you're unhappy with how we have handled your information, please contact us first so we can put it right. You can also complain to the Information Commissioner's Office (ICO) at [ico.org.uk](https://ico.org.uk/make-a-complaint/) or on 0303 123 1113." },
        { title: "Changes to this policy", body: "We may update this policy from time to time. The date at the top of the page shows when it last changed. See also our [Terms & Conditions](/terms)." },
      ],
    },
  },

  terms: {
    page: {
      title: "Terms & Conditions", updated: "2 December 2026",
      intro: "Please read these terms carefully. They explain how you may use our website and what you can rely on when viewing our property listings.",
      sections: [
        { title: "About these terms", body: `These terms apply to your use of our website (the "website"). By using the website you agree to them. If you don't agree, please don't use the website.\n\nThe website is operated by:\n\n${company}` },
        { title: "Property listings", body: "We work hard to keep listings accurate and up to date, but:\n\n- all properties are offered **subject to contract and availability**, and may be let or withdrawn at any time;\n- descriptions, measurements, photographs and maps are a general guide only and do not form part of any contract — please check anything important to you at a viewing;\n- rents and other details may change before a tenancy agreement is signed;\n- nothing on the website is an offer that can be accepted to form a contract. A tenancy only starts when a written tenancy agreement has been signed by all parties." },
        { title: "Fees and deposits", body: "The fees and deposits that may apply to tenants are set out on our [Tenant Fees](/tenant-fees) page, in line with the Tenant Fees Act 2019. Landlord fees are provided on request." },
        { title: "Using the website", body: "You may use the website for your own personal, non-commercial purposes, such as looking for a home or contacting us. You must not:\n\n- use it for anything unlawful, or to send false or misleading enquiries;\n- copy, scrape or republish listings or content in bulk without our written permission;\n- try to gain unauthorised access to the website, its admin area or the systems behind it, or introduce viruses or harmful code.\n\nWe may suspend or change any part of the website at any time, and don't guarantee it will always be available or free from errors." },
        { title: "Intellectual property", body: "The website's content — including text, photographs, logos and design — belongs to us or our licensors and is protected by copyright and trade mark law. You may print or download extracts for your own personal use, but not for commercial use without our permission." },
        { title: "Links to other websites", body: "The website may link to, or show content from, other websites such as Google Maps or Facebook. We don't control those websites and are not responsible for their content or how they use your information." },
        { title: "Our liability", body: "The information on the website is provided for general guidance only and is not professional advice. To the extent the law allows, we are not liable for any loss arising from your use of, or reliance on, the website.\n\nNothing in these terms limits or excludes our liability for death or personal injury caused by our negligence, for fraud, or for anything else that cannot be limited or excluded under English law. Your statutory rights as a consumer are not affected." },
        { title: "Your personal information", body: "We use any personal information you give us as described in our [Privacy Policy](/privacy-policy)." },
        { title: "Complaints", body: "If you have a complaint, please contact us by email or phone and we will follow our complaints procedure. If we can't resolve it, you may refer it to The Property Ombudsman, our redress scheme, free of charge." },
        { title: "Changes and governing law", body: "We may update these terms from time to time; the date at the top of the page shows when they last changed. These terms are governed by the law of England and Wales, and the courts of England and Wales have jurisdiction over any dispute." },
      ],
    },
  },
};

export type ContentKey = keyof typeof DEFAULTS;
export type ContentOf<K extends ContentKey> = (typeof DEFAULTS)[K];
export type SiteContent = ContentOf<"site">;

/* ---------------- Merging & helpers ---------------- */
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Saved values win; anything missing falls back to the default. Arrays are replaced whole. */
export function mergeContent<T>(defaults: T, saved: unknown): T {
  if (!isObj(defaults) || !isObj(saved)) return (saved === undefined || saved === null ? defaults : saved) as T;
  const out: Record<string, unknown> = { ...defaults };
  for (const [k, v] of Object.entries(saved)) out[k] = k in defaults ? mergeContent((defaults as Record<string, unknown>)[k], v) : v;
  return out as T;
}

/** Paragraphs from a textarea value (blank line = new paragraph). */
export const paras = (s: string | undefined) => (s || "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);

/** Only allow safe link targets in editable buttons. */
export const safeHref = (h: string | undefined, fallback = "/") =>
  h && /^(\/|https?:\/\/|mailto:|tel:|#)/i.test(h.trim()) ? h.trim() : fallback;

export const telOf = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "");
