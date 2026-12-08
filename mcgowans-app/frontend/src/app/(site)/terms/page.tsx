import type { Metadata } from "next";
import { getContent } from "@/lib/api";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms & Conditions", description: "The terms that apply when you use the McGowans website." };

export default async function Terms() {
  const { terms, site } = await getContent("terms", "site");
  return <LegalPage doc={terms.page} crumb="Terms & conditions" site={site} />;
}
