import Link from "next/link";
import type { Metadata } from "next";
import { CompanyDetails, LegalPage, type Section } from "@/components/LegalPage";
import { LEGAL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How McGowans collects, uses and protects your personal information.",
};

const sections: Section[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>This website is run by the company below, which is the &ldquo;controller&rdquo; of your personal information under UK data protection law (the UK GDPR and the Data Protection Act 2018).</p>
        <CompanyDetails />
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "Information we collect",
    body: (
      <>
        <p>We only collect information you choose to give us, plus the minimum technical data needed to run the website.</p>
        <ul>
          <li><strong>Enquiries and viewing requests:</strong> your name, email address, phone number (if given), whether you are a tenant, landlord or other enquirer, your message, your preferred viewing date and the property you asked about.</li>
          <li><strong>New-property alerts:</strong> your email address, if you subscribe.</li>
          <li><strong>When you call, email or visit us:</strong> the details you give us so we can help with your enquiry.</li>
          <li><strong>Technical data:</strong> like any website, our hosting provider receives your IP address and browser details when pages load. We use this only to deliver the site and keep it secure.</li>
        </ul>
        <p>If you go on to rent or let a property through us, we will collect further information at that stage (for example for referencing and Right to Rent checks) and explain how we use it at the time.</p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use your information",
    body: (
      <>
        <p>We use your information to:</p>
        <ul>
          <li>reply to your enquiry and arrange viewings — <em>because you have asked us to (steps before entering into a contract)</em>;</li>
          <li>send you new-property alerts — <em>with your consent, which you can withdraw at any time</em>;</li>
          <li>keep records of enquiries, handle complaints and meet our legal and regulatory obligations — <em>legal obligation and our legitimate interests</em>;</li>
          <li>keep the website secure and working properly — <em>our legitimate interests</em>.</li>
        </ul>
        <p>We do not sell your information, and we do not use it for automated decision-making or profiling.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>We share personal information only where needed:</p>
        <ul>
          <li><strong>Landlords</strong> of a property you enquire about, so they can consider your interest.</li>
          <li><strong>Service providers</strong> who run our website and systems on our behalf, under contract and only on our instructions — currently Vercel (website hosting and image storage) and MongoDB Atlas (database).</li>
          <li><strong>Professional advisers, regulators, The Property Ombudsman</strong> or law enforcement, where the law requires or allows it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>Some of our service providers store or process data outside the UK, including in the United States and the European Economic Area. Where this happens we rely on UK adequacy regulations or appropriate safeguards such as the UK International Data Transfer Addendum, so your information keeps an equivalent level of protection.</p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <ul>
        <li><strong>Enquiries</strong> that don&apos;t lead to a tenancy: up to 2 years from your last contact with us.</li>
        <li><strong>New-property alerts:</strong> until you unsubscribe.</li>
        <li><strong>Tenancy and landlord records:</strong> for as long as the law requires — usually 6 years after the tenancy or relationship ends.</li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and third-party content",
    body: (
      <>
        <p>We don&apos;t use advertising or analytics cookies. The only cookie this website sets is a strictly necessary sign-in cookie (<code>mg_session</code>) used by our staff when they log in to manage the site. Visitors browsing the site don&apos;t receive it.</p>
        <p>Some pages include content from other services:</p>
        <ul>
          <li><strong>Google Maps</strong> on property and contact pages. When a map loads, Google may set its own cookies and receive your IP address — see <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google&apos;s privacy policy</a>.</li>
          <li><strong>Unsplash</strong> serves some of the photography on our pages and receives your IP address when those images load.</li>
          <li><strong>Facebook</strong> is only linked to; nothing from Facebook loads unless you click through.</li>
        </ul>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>You have the right to:</p>
        <ul>
          <li>ask for a copy of the personal information we hold about you;</li>
          <li>ask us to correct or delete it;</li>
          <li>object to, or ask us to restrict, how we use it;</li>
          <li>withdraw consent at any time, for example to stop new-property alerts;</li>
          <li>ask us to transfer information you gave us to another organisation.</li>
        </ul>
        <p>To use any of these rights, email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or call {SITE.phone}. We will respond within one month. There is normally no charge.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "Keeping your information safe",
    body: (
      <p>Your information is sent to us over an encrypted (HTTPS) connection and stored with providers that use industry-standard security. Access to enquiries is limited to our staff through password-protected accounts.</p>
    ),
  },
  {
    id: "complaints",
    title: "Complaints",
    body: (
      <p>If you&apos;re unhappy with how we have handled your information, please contact us first so we can put it right. You can also complain to the Information Commissioner&apos;s Office (ICO) at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener">ico.org.uk</a> or on 0303 123 1113.</p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>We may update this policy from time to time. The date at the top of the page shows when it last changed. See also our <Link href="/terms">Terms &amp; Conditions</Link>.</p>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      crumb="Privacy policy"
      intro={<p>{LEGAL.tradingAs} respects your privacy. This policy explains what personal information we collect through {LEGAL.website} and when you contact us, how we use it, and the choices you have.</p>}
      sections={sections}
    />
  );
}
