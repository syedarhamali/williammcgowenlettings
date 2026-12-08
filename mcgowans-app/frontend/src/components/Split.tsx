/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { paras, safeHref } from "@/lib/content";

type SplitContent = { image?: string; kicker?: string; title?: string; text?: string; bullets?: { text: string }[]; buttonLabel?: string; buttonLink?: string };

/** Half photo / half text block used on the home and about pages. */
export function Split({ s, dark }: { s: SplitContent; dark?: boolean }) {
  return (
    <div className={`split ${dark ? "dark rev" : ""}`}>
      <div className="img">{s.image && <img className="cover" src={s.image} alt="" />}</div>
      <div className="txt rv">
        {s.kicker && <span className="kicker">{s.kicker}</span>}
        <h2>{s.title}</h2>
        {paras(s.text).map((p, i) => <p key={i}>{p}</p>)}
        {!!s.bullets?.length && <ul>{s.bullets.filter((b) => b.text).map((b, i) => <li key={i}>{b.text}</li>)}</ul>}
        {s.buttonLabel && <Link href={safeHref(s.buttonLink)} className="btn">{s.buttonLabel}</Link>}
      </div>
    </div>
  );
}
