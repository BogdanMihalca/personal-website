import type { Metadata } from "next";
import { signIn } from "@/auth";
import { PageHeader } from "@/components/site/page-header";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

const providers = [
  { id: "google", name: "Google" },
  { id: "github", name: "GitHub" },
];

async function signInWith(provider: string) {
  "use server";
  // Server actions are public endpoints, so check the value again here
  if (!providers.some(({ id }) => id === provider)) return;
  await signIn(provider, { redirectTo: "/blog/dashboard" });
}

export default function SignInPage() {
  return (
    <PageHeader
      label="Staff only"
      title="Sign in"
      intro="For the people who write here. Reading needs no account."
    >
      <div className="mt-8 flex flex-wrap gap-3">
        {providers.map(({ id, name }) => (
          <form key={id} action={signInWith.bind(null, id)}>
            <button type="submit" className="btn">
              Continue with {name}
            </button>
          </form>
        ))}
      </div>
    </PageHeader>
  );
}
