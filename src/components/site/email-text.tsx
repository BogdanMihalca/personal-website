import { person } from "@/site.config";

const [user, domain] = person.email.split("@");

/** The address at display size. On phones it breaks after the @, nowhere else. */
export function EmailText() {
  return (
    <>
      <span className="whitespace-nowrap">{user}@</span>
      <wbr />
      <span className="whitespace-nowrap">{domain}</span>
    </>
  );
}
