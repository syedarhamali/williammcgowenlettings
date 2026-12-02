/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getProperties } from "@/lib/api";
import { PropCard } from "@/components/Cards";
import { RentalFilters } from "@/components/Widgets";

export const metadata: Metadata = { title: "Rental Properties" };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Rentals({ searchParams }: { searchParams: SP }) {
  const raw = await searchParams;
  const q = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const list = await getProperties({ area: q.area, type: q.type, beds: q.beds, status: q.status, max: q.max, sort: q.sort });

  return (
    <>
      <div className="phero">
        <img className="bg cover" src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=2000&q=70" alt="" />
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link> / <b>Rental properties</b></div>
          <h1>Rental properties</h1>
          <p>Discover quality rental properties across North West London, carefully selected to suit a variety of lifestyles and requirements.</p>
        </div>
      </div>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Suspense><RentalFilters /></Suspense>
          <div className="count">
            <span><b>{list.length}</b> {list.length === 1 ? "property" : "properties"} found</span>
            <span>{q.max ? `Max £${(+q.max).toLocaleString("en-GB")} pcm` : ""}</span>
          </div>
          <div className="grid3">{list.map((p) => <PropCard key={p.id} p={p} />)}</div>
          <div className={`empty ${list.length ? "" : "show"}`}>
            <h3>No properties match your search</h3>
            <p>Try widening your filters, or ask us to let you know when something suitable comes up.</p>
            <Link className="btn" href="/rentals">Clear filters</Link> <Link href="/contact" className="btn solid">Register interest</Link>
          </div>
        </div>
      </section>
    </>
  );
}
