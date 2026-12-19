import { LegalPage } from "@/components/site/legal-page";
import { DeletionForm } from "@/components/site/deletion-form";
import { fixedPageMetadata } from "@/lib/seo";
import { person } from "@/site.config";

export const metadata = fixedPageMetadata("/legal/data-deletion");

export default function DataDeletionPolicy() {
  return (
    <LegalPage path="/legal/data-deletion" updated="April 6, 2025">
      <h2>Introduction</h2>
      <p>
        This Data Deletion Policy outlines the procedures and responsibilities
        for the deletion of personal data collected by this website. We are
        committed to ensuring that your personal information is handled in
        accordance with applicable data protection laws and regulations,
        including GDPR, CCPA, and other relevant privacy frameworks.
      </p>
      <p>
        We respect your right to control your personal information and provide
        transparent processes for requesting the deletion of your data from our
        systems.
      </p>
      <h2>Data We Collect</h2>
      <p>
        We may collect and process the following types of personal information:
      </p>
      <ul>
        <li>Identity information (name, username)</li>
        <li>Contact information (email address, phone number)</li>
        <li>
          Technical data (IP address, browser information, device details)
        </li>
        <li>Usage data (how you interact with our website)</li>
        <li>Communication preferences and marketing choices</li>
      </ul>
      <h2>Data Retention</h2>
      <p>
        We retain your personal information only for as long as necessary to
        fulfill the purposes for which we collected it, including to satisfy
        legal requirements, resolve disputes, and enforce our agreements.
        Different types of data may be kept for different periods based on
        operational and legal considerations.
      </p>
      <h2>Data Deletion Procedures</h2>
      <p>If you wish to request the deletion of your personal data, you may:</p>
      <ol>
        <li>Submit a request through our contact form below</li>
        <li>Email us directly at {person.email}</li>
        <li>
          Use the account deletion option in your profile settings (if
          applicable)
        </li>
      </ol>
      <p>Upon receiving your request, we will:</p>
      <ul>
        <li>Verify your identity to ensure data security</li>
        <li>Process your request within 30 days</li>
        <li>Notify you when the deletion is complete</li>
        <li>Provide a confirmation of data removal</li>
      </ul>
      <h2>Exceptions to Deletion</h2>
      <p>
        In some circumstances, we may be unable to delete certain information
        due to:
      </p>
      <ul>
        <li>Legal obligations requiring data retention</li>
        <li>Legitimate business purposes (with appropriate safeguards)</li>
        <li>
          Technical limitations (including backup systems that cycle
          periodically)
        </li>
        <li>Anonymized data that no longer identifies you</li>
      </ul>
      <p>
        We will clearly explain any limitations to your deletion request and
        provide alternative solutions where possible.
      </p>
      <h2>Data Deletion Request</h2>
      <DeletionForm />
      <p>
        For urgent data concerns, please email:{" "}
        <a href={`mailto:${person.email}`}>{person.email}</a>
      </p>
    </LegalPage>
  );
}
