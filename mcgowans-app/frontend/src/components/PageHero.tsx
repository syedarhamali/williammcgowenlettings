/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

/** Dark banner at the top of inner pages: breadcrumb, heading, intro and an optional dimmed photo. */
export function PageHero({ crumb, hero, children, style }: {
  crumb: string; hero: { title: string; text?: string; image?: string }; children?: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <div className="phero" style={style}>
      {hero.image && <img className="bg cover" src={hero.image} alt="" />}
      <div className="wrap">
        <div className="crumbs"><Link href="/">Home</Link> / <b>{crumb}</b></div>
        <h1>{hero.title}</h1>
        {hero.text && <p>{hero.text}</p>}
        {children}
      </div>
    </div>
  );
}
