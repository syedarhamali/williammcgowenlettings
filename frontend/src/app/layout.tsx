import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

// Montserrat everywhere, matching the shop sign (McGowans 800, LETTINGS 600, phone 700, website 600).
const montserrat = Montserrat({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], style: ["normal", "italic"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "McGowans — Lettings in North West London", template: "%s — McGowans" },
  description: "Rooms, flats and houses in NW10, NW2 and the surrounding areas — from a family-run agency with over 30 years of local experience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable} data-scroll-behavior="smooth">
      <body style={{ ["--serif" as string]: "var(--font-sans), system-ui, sans-serif", ["--sans" as string]: "var(--font-sans), system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
