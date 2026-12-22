import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { fixedPageMetadata } from "@/lib/seo";

export const metadata = fixedPageMetadata("/legal/privacy");

export default function PrivacyPolicy() {
  return (
    <LegalPage path="/legal/privacy" updated="April 6, 2025">
      <h2>Introduction</h2>
      <p>
        This Privacy Policy describes how your personal information is
        collected, used, and shared when you visit this website.
      </p>
      <h2>Personal Information We Collect</h2>
      <p>
        When you visit the website, we automatically collect certain information
        about your device, including information about your web browser, IP
        address, time zone, and some of the cookies that are installed on your
        device. Additionally, as you browse the site, we collect information
        about the individual web pages that you view, what websites or search
        terms referred you to the site, and information about how you interact
        with the site. We refer to this automatically-collected information as
        &quot;Device Information.&quot;
      </p>
      <p>We collect Device Information using the following technologies:</p>
      <ul>
        <li>
          &quot;Cookies&quot; are data files that are placed on your device or
          computer and often include an anonymous unique identifier. For more
          information about cookies, and how to disable cookies, visit
          http://www.allaboutcookies.org.
        </li>
        <li>
          &quot;Log files&quot; track actions occurring on the Site, and collect
          data including your IP address, browser type, Internet service
          provider, referring/exit pages, and date/time stamps.
        </li>
      </ul>
      <p>
        When we talk about &quot;Personal Information&quot; in this Privacy
        Policy, we are talking both about Device Information and Contact
        Information.
      </p>
      <h2>How Do We Use Your Personal Information?</h2>
      <p>
        We use the Device Information that we collect to help us screen for
        potential risk and fraud (in particular, your IP address), and more
        generally to improve and optimise our Site (for example, by generating
        privacy-preserving first-party article view counts using a daily
        salted hash rather than storing raw IP addresses, and optional analytics
        only when you allow cookies).
      </p>
      <p>
        We may share your Personal Information to comply with applicable laws
        and regulations, to respond to a subpoena, search warrant or other
        lawful request for information we receive, or to otherwise protect our
        rights.
      </p>
      <h2>Behavioral Advertising</h2>
      <p>
        We use your Personal Information to provide you with targeted
        advertisements or marketing communications we believe may be of interest
        to you. For more information about how targeted advertising works, you
        can visit the Network Advertising Initiative&apos;s educational page at
        http://www.networkadvertising.org/understanding-online-advertising.
      </p>
      <h2>Your Rights</h2>
      <p>
        If you are a European resident, you have the right to access personal
        information we hold about you and to ask that your personal information
        be corrected, updated, or deleted. If you would like to exercise this
        right, please contact us through the contact form on our website.
      </p>
      <p>
        Additionally, if you are a European resident, we note that we are
        processing your information in order to fulfill contracts we might have
        with you, or otherwise to pursue our legitimate business interests
        listed above. Please note that your information may be transferred
        outside of Europe, including to Canada and the United States.
      </p>
      <h2>Data Retention</h2>
      <p>
        When you submit your contact information through the site, we will
        maintain your information for our records unless and until you ask us to
        delete this information. For more details, please refer to our{" "}
        <Link prefetch={false} href="/legal/data-deletion">
          Data Deletion Policy
        </Link>
        .
      </p>
      <h2>Changes</h2>
      <p>
        We may update this privacy policy from time to time in order to reflect,
        for example, changes to our practices or for other operational, legal or
        regulatory reasons.
      </p>
      <h2>Contact Us</h2>
      <p>
        For more information about our privacy practices, if you have questions,
        or if you would like to make a complaint, please contact us using the
        contact form on this website or via email.
      </p>
    </LegalPage>
  );
}
