export type Property = {
  id: string;
  slug: string;
  title: string;
  fullAddress: string;
  area: string;
  type: "room" | "flat" | "house";
  typeLabel: string;
  price: number;
  priceLabel: string | null;
  priceDisplay: string;
  billsIncluded: boolean;
  status: "available" | "let";
  published: boolean;
  featured: boolean;
  beds: number;
  baths: number | null;
  parking: string | null;
  images: string[];
  description: string;
  paragraphs: string[];
  features: string[];
  mapQuery: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  _count?: { enquiries: number };
};

export type PropertyDetail = Property & { similar: Property[] };

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  coverImage: string | null;
  author: string;
  tags: string[];
  published?: boolean;
  publishedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type PostDetail = Post & { content: string; more: Post[] };

export type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  kind: "contact" | "property";
  enquirerType: string | null;
  message: string;
  viewingDate: string | null;
  property: { title: string; slug: string } | null;
  status: "new" | "read" | "archived";
  createdAt: string;
};

export type Subscriber = { id: string; email: string; createdAt: string };
export type User = { id: string; email: string; name: string; createdAt?: string };
