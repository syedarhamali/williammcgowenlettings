import Link from "next/link";
import type { Metadata } from "next";
import { CompanyDetails, LegalPage, type Section } from "@/components/LegalPage";
import { LEGAL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the McGowans website.",
};

const sections: Section[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>These terms apply to your use of {LEGAL.website} (the &ldquo;website&rdquo;). By using the website you agree to them. If you don&apos;t agree, please don&apos;t use the website.</p>
        <p>The website is operated by:</p>
        <CompanyDetails />
      </>
    ),
  },
  {
    id: "listings",
    title: "Property listings",
    body: (
      <>
        <p>We work hard to keep listings accurate and up to date, but:</p>
        <ul>
          <li>all properties are offered <strong>subject to contract and availability</strong>, and may be let or withdrawn at any time;</li>
          <li>descriptions, measurements, photographs and maps are a general guide only and do not form part of any contract — please check anything important to you at a viewing;</li>
          <li>rents and other details may change before a tenancy agreement is signed;</li>
          <li>nothing on the website is an offer that can be accepted to form a contract. A tenancy only starts when a written tenancy agreement has been signed by all parties.</li>
        </ul>
      </>
    ),
  },
  {
    id: "fees",
    title: "Fees and deposits",
    body: (
      <p>The fees and deposits that may apply to tenants are set out on our <Link href="/tenant-fees">Tenant Fees</Link> page, in line with the Tenant Fees Act 2019. Landlord fees are provided on request.</p>
    ),
  },
  {
    id: "using",
    title: "Using the website",
    body: (
      <>
        <p>You may use the website for your own personal, non-commercial purposes, such as looking for a home or contacting us. You must not:</p>
        <ul>
          <li>use it for anything unlawful, or to send false or misleading enquiries;</li>
          <li>copy, scrape or republish listings or content in bulk without our written permission;</li>
          <li>try to gain unauthorised access to the website, its admin area or the systems behind it, or introduce viruses or harmful code.</li>
        </ul>
        <p>We may suspend or change any part of the website at any time, and don&apos;t guarantee it will always be available or free from errors.</p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: (
      <p>The website&apos;s content — including text, photographs, logos and design — belongs to us or our licensors and is protected by copyright and trade mark law. You may print or download extracts for your own personal use, but not for commercial use without our permission.</p>
    ),
  },
  {
    id: "links",
    title: "Links to other websites",
    body: (
      <p>The website may link to, or show content from, other websites such as Google Maps or Facebook. We don&apos;t control those websites and are not responsible for their content or how they use your information.</p>
    ),
  },
  {
    id: "liability",
    title: "Our liability",
    body: (
      <>
        <p>The information on the website is provided for general guidance only and is not professional advice. To the extent the law allows, we are not liable for any loss arising from your use of, or reliance on, the website.</p>
        <p>Nothing in these terms limits or excludes our liability for death or personal injury caused by our negligence, for fraud, or for anything else that cannot be limited or excluded under English law. Your statutory rights as a consumer are not affected.</p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "Your personal information",
    body: (
      <p>We use any personal information you give us as described in our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
    ),
  },
  {
    id: "complaints",
    title: "Complaints",
    body: (
      <p>If you have a complaint, please contact us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or on {SITE.phone} and we will follow our complaints procedure. If we can&apos;t resolve it, you may refer it to The Property Ombudsman, our redress scheme, free of charge.</p>
    ),
  },
  {
    id: "law",
    title: "Changes and governing law",
    body: (
      <p>We may update these terms from time to time; the date at the top of the page shows when they last changed. These terms are governed by the law of England and Wales, and the courts of England and Wales have jurisdiction over any dispute.</p>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms & Conditions"
      crumb="Terms & conditions"
      intro={<p>Please read these terms carefully. They explain how you may use our website and what you can rely on when viewing our property listings.</p>}
      sections={sections}
    />
  );
}
