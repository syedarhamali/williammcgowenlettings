import { Footer, Header, Reveal, ToastProvider } from "@/components/Chrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <Header />
      <main>{children}</main>
      <Footer />
      <Reveal />
    </ToastProvider>
  );
}
