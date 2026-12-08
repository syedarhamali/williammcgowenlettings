import { Footer, Header, Reveal, ToastProvider } from "@/components/Chrome";
import { getContent } from "@/lib/api";

// Pages read editable content from the database on every request, so edits in
// the admin show up immediately. Never build them as static HTML.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { site } = await getContent("site");
  return (
    <ToastProvider>
      <Header site={site} />
      <main>{children}</main>
      <Footer site={site} />
      <Reveal />
    </ToastProvider>
  );
}
