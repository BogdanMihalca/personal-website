import { MessageForm, Required } from "./message-form";

const requestTypes = [
  "Full account deletion",
  "Specific data only",
  "Marketing data only",
  "Other",
];

/** Sent like a contact message, so requests arrive in the same inbox. */
export function DeletionForm() {
  return (
    <MessageForm
      kind="data-deletion"
      submitLabel="Submit deletion request"
      messageLabel="Details: what should be removed, and how do we recognise it?"
    >
      <label className="field">
        <span>
          Request type
          <Required />
        </span>
        <select name="requestType" required defaultValue="">
          <option value="" disabled>
            Choose one
          </option>
          {requestTypes.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      <label className="flex items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          required
          className="mt-1 size-4 accent-[var(--ink)]"
        />
        I confirm that I am the owner of this data and understand that deletion
        may be permanent.
      </label>
    </MessageForm>
  );
}
