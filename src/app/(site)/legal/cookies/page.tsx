import Link from "next/link";
import { CookieSettingsButton } from "@/components/site/consent/settings-button";
import { LegalPage } from "@/components/site/legal-page";
import { fixedPageMetadata } from "@/lib/seo";

export const metadata = fixedPageMetadata("/legal/cookies");

export default function CookiePolicy() {
  return (
    <LegalPage path="/legal/cookies" updated="December 20, 2026">
      <h2>What Are Cookies?</h2>
      <p>
        Cookies are small text files that are placed on your computer or mobile
        device when you visit a website. They are widely used to make websites
        work, or work more efficiently, as well as to provide information to the
        owners of the site. This policy explains how and why we use cookies on
        our website.
      </p>
      <h2>Authentication &amp; Security Cookies</h2>
      <p>
        These cookies are essential for secure user authentication and
        protection against security threats.
      </p>
      <h3>__Host-authjs.*</h3>
      <p className="meta text-muted">Essential</p>
      <p>
        <strong>Purpose:</strong> Protects against Cross-Site Request Forgery
        (CSRF) attacks and manages authentication state
      </p>
      <p>
        <strong>Duration:</strong> Session cookies are deleted when browser
        closes
      </p>
      <p>
        <strong>Security:</strong> HttpOnly, Secure, SameSite=Lax with
        additional Host prefix security
      </p>
      <h3>__Secure-authjs.*</h3>
      <p className="meta text-muted">Essential</p>
      <p>
        <strong>Purpose:</strong> Manages authentication sessions, callback
        URLs, and user login state
      </p>
      <p>
        <strong>Duration:</strong> Session and persistent cookies with varying
        lifespans based on functionality
      </p>
      <p>
        <strong>Security:</strong> HttpOnly, Secure, SameSite=Lax with Secure
        prefix
      </p>
      <h2>Analytics and Marketing Cookies</h2>
      <p>
        These are optional. We load Google Tag Manager only after you allow at
        least one optional group, and nothing from Google loads before that. If
        your browser sends the Global Privacy Control signal, we treat it as a
        no and do not ask.
      </p>
      <h3>_ga, _ga_*</h3>
      <p className="meta text-muted">Analytics, optional</p>
      <p>
        <strong>Purpose:</strong> Google Analytics: which pages are read, how
        visitors arrive, and which buttons, demos and parts of the 3D world get
        used. Never the messages you send me.
      </p>
      <p>
        <strong>Duration:</strong> Up to 2 years. We remove them when you turn
        analytics off.
      </p>
      <p>
        <strong>Provider:</strong> Google
      </p>
      <h3>_gcl_*</h3>
      <p className="meta text-muted">Advertising, optional</p>
      <p>
        <strong>Purpose:</strong> Measures visits that come from ads
      </p>
      <p>
        <strong>Duration:</strong> Up to 90 days
      </p>
      <p>
        <strong>Provider:</strong> Google
      </p>
      <h2>Visit Counts Without Cookies</h2>
      <p>
        Cloudflare, which delivers this site, also counts page views and
        measures how fast pages load. Its script, Cloudflare Web Analytics, runs
        on every visit, whatever you choose above. Cloudflare says it uses no
        cookies or local storage for this and does not track people across
        sites.
      </p>
      <h2>Security &amp; Protection Cookies</h2>
      <p>
        These cookies provide additional security layers and protection against
        malicious activities.
      </p>
      <h3>cf_clearance</h3>
      <p className="meta text-muted">Security</p>
      <p>
        <strong>Purpose:</strong> Cloudflare security - proves you passed a
        security challenge and helps protect against bot attacks
      </p>
      <p>
        <strong>Duration:</strong> Up to 1 year for security verification
      </p>
      <p>
        <strong>Provider:</strong> Cloudflare
      </p>
      <h2>Local Storage Data</h2>
      <p>
        In addition to cookies, we store a few functional preferences locally in
        your browser. None of these are used for advertising or cross-site
        tracking.
      </p>
      <h3>theme</h3>
      <p className="meta text-muted">Preference</p>
      <p>
        <strong>Purpose:</strong> Remembers the light or dark theme, if you pick
        one
      </p>
      <p>
        <strong>Value:</strong> light/dark
      </p>
      <p>
        <strong>Duration:</strong> Persistent (until manually cleared)
      </p>
      <h3>cookieConsent</h3>
      <p className="meta text-muted">Preference</p>
      <p>
        <strong>Purpose:</strong> Remembers which optional cookies you allowed
      </p>
      <p>
        <strong>Duration:</strong> Persistent (until manually cleared)
      </p>
      <h3>sound &amp; world-sound</h3>
      <p className="meta text-muted">Preference</p>
      <p>
        <strong>Purpose:</strong> Remembers if you explicitly toggled interface
        or 3D world audio on (off by default)
      </p>
      <p>
        <strong>Duration:</strong> Persistent (until manually cleared)
      </p>
      <h3>3D world discovery progress &amp; weather cache</h3>
      <p className="meta text-muted">Functional</p>
      <p>
        <strong>Purpose:</strong> Remembers discovered city landmarks in{" "}
        <code>localStorage</code> and briefly caches live weather in{" "}
        <code>sessionStorage</code> to avoid repeated API calls
      </p>
      <p>
        <strong>Duration:</strong> Persistent / current tab session
      </p>
      <h2>Legal Basis</h2>
      <h3>Strictly Necessary Cookies</h3>
      <p>
        These cookies are essential for the website to function properly. They
        cannot be disabled as they are necessary for core functionality like
        authentication and security.
        <br />
        <strong>Legal Basis:</strong> Legitimate Interest (Article 6(1)(f) GDPR)
      </p>
      <h3>Analytics and Marketing Cookies</h3>
      <p>
        We use them only if you say yes, and you can take that back at any time.
        <br />
        <strong>Legal Basis:</strong> Consent (Article 6(1)(a) GDPR)
      </p>
      <h2>Managing Your Cookie Preferences</h2>
      <p>You have the right to manage your cookie preferences. Here is how:</p>
      <p>
        <CookieSettingsButton className="btn" />
      </p>
      <ul>
        <li>
          <strong>Browser Settings:</strong> You can configure your browser to
          refuse all cookies or indicate when a cookie is being sent. However,
          some website features may not function properly.
        </li>
      </ul>
      <h2>Third-Party Services</h2>
      <p>
        We use the following third-party services, which may set their own
        cookies:
      </p>
      <h3>Cloudflare</h3>
      <p>
        Content delivery network, security services and cookie-free visit
        counts.
        <br />
        <a
          href="https://www.cloudflare.com/privacypolicy/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Cloudflare Privacy Policy
        </a>
      </p>
      <h3>Google Tag Manager and Analytics</h3>
      <p>
        Only after you allow it.
        <br />
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Privacy Policy
        </a>
      </p>
      <h2>Your Rights Under GDPR</h2>
      <p>
        Under the General Data Protection Regulation (GDPR), you have the
        following rights:
      </p>
      <ul>
        <li>
          <strong>Right to Access:</strong> Request information about the
          personal data we process
        </li>
        <li>
          <strong>Right to Rectification:</strong> Request correction of
          inaccurate personal data
        </li>
        <li>
          <strong>Right to Erasure:</strong> Request deletion of your personal
          data
        </li>
        <li>
          <strong>Right to Restrict Processing:</strong> Request limitation of
          data processing
        </li>
        <li>
          <strong>Right to Data Portability:</strong> Request transfer of your
          data to another service
        </li>
        <li>
          <strong>Right to Object:</strong> Object to processing based on
          legitimate interests
        </li>
        <li>
          <strong>Right to Withdraw Consent:</strong> Withdraw consent for
          cookie usage at any time
        </li>
      </ul>
      <p>
        To exercise any of these rights, please contact us through our{" "}
        <Link prefetch={false} href="/contact">
          contact form
        </Link>{" "}
        or refer to our{" "}
        <Link prefetch={false} href="/legal/privacy">
          Privacy Policy
        </Link>
        .
      </p>
      <h2>Changes to This Policy</h2>
      <p>
        We may update this Cookie Policy from time to time to reflect changes in
        our practices, technologies, legal requirements, or other factors. When
        we make changes, we will update the &quot;Last Updated&quot; date at the
        top of this policy.
      </p>
      <p>
        We encourage you to review this policy periodically to stay informed
        about how we use cookies and protect your information.
      </p>
      <h2>Contact Information</h2>
      <p>
        If you have questions about this Cookie Policy, our use of cookies, or
        wish to exercise your rights regarding cookies, please contact us:
      </p>
      <ul>
        <li>
          Through our{" "}
          <Link prefetch={false} href="/contact">
            contact form
          </Link>
        </li>
        <li>By email (address available on our contact page)</li>
        <li>
          For data protection matters, you can also contact your local
          supervisory authority
        </li>
      </ul>
    </LegalPage>
  );
}
