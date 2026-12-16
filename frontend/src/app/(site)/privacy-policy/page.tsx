import type { Metadata } from "next";
import { getContent } from "@/lib/api";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy", description: "How McGowans collects, uses and protects your personal information." };

export default async function PrivacyPolicy() {
  const { privacy, site } = await getContent("privacy", "site");
  return <LegalPage doc={privacy.page} crumb="Privacy policy" site={site} />;
}
