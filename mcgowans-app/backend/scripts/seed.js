// Seeds MongoDB with the admin account plus the listings from the original prototype.
// Safe to re-run: existing rows (matched by email / slug) are left alone.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB, User, Property, Post } from "../src/models.js";
import { put } from "@vercel/blob";
import { ROOT, UPLOAD_DIR, USE_BLOB } from "../src/paths.js";

/** Copy a seed photo to local uploads, or to Vercel Blob when BLOB_READ_WRITE_TOKEN is set. */
const img = async (f) => {
  const src = path.join(ROOT, "seed-images", f);
  if (USE_BLOB) {
    const { url } = await put(`seed/${f}`, fs.readFileSync(src), { access: "public", contentType: "image/jpeg", addRandomSuffix: false, allowOverwrite: true });
    return url;
  }
  const dest = path.join(UPLOAD_DIR, f);
  if (fs.existsSync(src) && !fs.existsSync(dest)) fs.copyFileSync(src, dest);
  return `/uploads/${f}`;
};

const PROPS = [
  {
    slug: "dawpool-road", title: "Dawpool Road, NW2", fullAddress: "Dawpool Road, Double Room, NW2 7LD",
    area: "NW2", type: "room", typeLabel: "Room (HMO house)", price: 1050, billsIncluded: true,
    status: "available", featured: true, beds: 5, baths: 3, parking: "Allocated",
    images: ["dawpool-1.jpg", "dawpool-2.jpg", "dawpool-3.jpg", "dawpool-4.jpg"],
    description: [
      "McGowan's are pleased to be able to offer this 1st floor room pairing. Available just a 10 minute walk from Neasden shopping centre — a great location and perfect for anyone looking for local accommodation.",
      "An HMO house means you will be sharing a kitchen and bathroom. Available for DSS, UC, students or private renting.",
      "The property has communal gardens and allocated parking and is available from £1,050 a month, including bills.",
    ],
    features: ["Bills included", "Shared kitchen & bathroom", "Communal gardens", "Allocated parking", "DSS, UC, students & private renters welcome", "10 min walk to Neasden shopping centre"],
    mapQuery: "Dawpool Road, London NW2 7LD",
  },
  {
    slug: "village-way", title: "Village Way, NW10", fullAddress: "Double Ground Floor Garden Room, Village Way, Welsh Harp, NW10",
    area: "NW10", type: "room", typeLabel: "Garden room", price: 1100, status: "available", featured: true,
    beds: 8, parking: "Off-street", images: ["village-1.jpg", "village-2.jpg", "village-3.jpg", "village-4.jpg"],
    description: [
      "McGowan's are pleased to offer this fully refurbished terraced house with rear garden and off-street parking.",
      "The property can be let furnished or unfurnished. It is a very fresh and vibrant home with full gas central heating and a generous through lounge, and is available immediately.",
    ],
    features: ["Fully refurbished", "Rear garden", "Off-street parking", "Gas central heating", "Furnished or unfurnished", "Available immediately"],
    mapQuery: "Village Way, London NW10",
  },
  {
    slug: "dollis-hill-avenue", title: "Dollis Hill Avenue, NW2", fullAddress: "Dollis Hill Avenue, NW2",
    area: "NW2", type: "flat", typeLabel: "Apartment", price: 1250, status: "available", featured: true,
    beds: 3, parking: "Allocated", images: ["dollis-1.jpg"],
    description: [
      "A 2nd floor, 3 bedroom newly converted apartment with an open-plan kitchen and lounge. Bright, with generous proportions and views of the Wembley Arch.",
      "The property has communal gardens and allocated parking.",
    ],
    features: ["Newly converted", "Open-plan kitchen & lounge", "Views of Wembley Arch", "Communal gardens", "Allocated parking"],
    mapQuery: "Dollis Hill Avenue, London NW2",
  },
  {
    slug: "chartley-avenue", title: "Chartley Avenue, NW2", fullAddress: "Chartley Avenue, NW2",
    area: "NW2", type: "room", typeLabel: "Loft room", price: 1000, priceLabel: "~£1,000", status: "available",
    beds: 2, images: ["chartley-1.jpg"],
    description: ["Loft room on Chartley Avenue, NW2. Full details coming soon — call us on 0208 450 0845 to find out more or to arrange a viewing."],
    features: [], mapQuery: "Chartley Avenue, London NW2",
  },
  {
    slug: "elm-way", title: "Elm Way, London", fullAddress: "Elm Way, London",
    area: "NW10", type: "flat", typeLabel: "Flat", price: 2650, status: "let", beds: 3, images: ["elm-1.jpg"],
    description: ["This property has now been let. Register your details with us and we'll let you know when similar homes become available."],
    features: [], mapQuery: "Elm Way, London NW10",
  },
  {
    slug: "westview-close", title: "Westview Close, NW10", fullAddress: "Westview Close, London, NW10",
    area: "NW10", type: "flat", typeLabel: "Flat", price: 1800, status: "let", beds: 1, images: ["westview-1.jpg"],
    description: ["This property has now been let. Register your details with us and we'll let you know when similar homes become available."],
    features: [], mapQuery: "Westview Close, London NW10",
  },
];

const POSTS = [
  {
    slug: "renting-a-room-in-an-hmo",
    title: "Renting a room in an HMO: what to expect",
    excerpt: "Shared houses are one of the most affordable ways to live in North West London. Here's how they work, what's included and what to ask at a viewing.",
    coverImage: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=75",
    tags: ["Tenants", "Guides"],
    content: `A **House in Multiple Occupation (HMO)** is a home shared by three or more people who aren't one household. You'll have your own room and share the kitchen and bathroom.

## What's usually included

- Bills — gas, electricity, water and broadband are often included in the rent
- Furnished bedroom
- Regular cleaning of communal areas in many of our homes

## What to ask at a viewing

1. Who else lives in the house, and how long have they been there?
2. Which bills are included, and is there a fair-use cap?
3. How are repairs reported? (Ours go straight to our in-house maintenance team.)

> Every McGowans HMO is licensed with the local council and managed by our own team.

Thinking about a room? [Browse what's available now](/rentals?type=room) or call us on 0208 450 0845.`,
  },
  {
    slug: "landlords-guide-to-letting-in-nw-london",
    title: "A landlord's guide to letting in North West London",
    excerpt: "From pricing your property to choosing between let-only and full management — thirty years of local lessons in one place.",
    coverImage: "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1600&q=75",
    tags: ["Landlords"],
    content: `Letting a property well starts long before the first viewing.

## Price for the street, not the postcode

Rents in NW10 and NW2 can vary a lot from one road to the next. We price using lets we've agreed nearby in the last few months.

## Let-only or fully managed?

With **full management** we handle rent collection, repairs (through our in-house maintenance team) and the 24-hour contact line, so you don't have to.

## Working with councils and housing associations

We have long-standing relationships with local councils and housing associations, which can mean steady, long-term tenancies.

[Talk to us about letting your property](/contact?type=landlord).`,
  },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || password.length < 10) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ chars) in backend/.env");
  await connectDB();

  if (!(await User.exists({ email }))) {
    await User.create({ email, name: "Admin", passwordHash: await bcrypt.hash(password, 12) });
    console.log(`Created admin user ${email}`);
  }

  for (const [i, p] of PROPS.entries()) {
    if (await Property.exists({ slug: p.slug })) continue;
    await Property.create({ ...p, published: true, sortOrder: i, images: await Promise.all(p.images.map(img)), description: p.description.join("\n\n") });
  }

  for (const [i, p] of POSTS.entries()) {
    if (await Post.exists({ slug: p.slug })) continue;
    await Post.create({ ...p, published: true, publishedAt: new Date(Date.now() - (i + 1) * 86400000 * 5) });
  }
  console.log("Seed complete.");
}

main()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
