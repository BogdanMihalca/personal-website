import type { Metadata } from "next";
import { signIn } from "@/auth";
import { PageHeader } from "@/components/site/page-header";
import { localPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

const providers = [
  { id: "google", name: "Google" },
  { id: "github", name: "GitHub" },
];

async function signInWith(provider: string, next: string | null) {
  "use server";
  // Server actions are public endpoints, so check the values again here
  if (!providers.some(({ id }) => id === provider)) return;
  await signIn(provider, { redirectTo: localPath(next) ?? "/blog/dashboard" });
}

interface SignInPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const next = localPath((await searchParams).next);

  return (
    <PageHeader
      label="Account"
      title="Sign in"
      intro={
        next
          ? "To like and comment. You go straight back to what you were reading."
          : "To like and comment, or to write. Reading needs no account."
      }
    >
      <div className="mt-8 flex flex-wrap gap-3">
        {providers.map(({ id, name }) => (
          <form key={id} action={signInWith.bind(null, id, next)}>
            <button type="submit" className="btn">
              Continue with {name}
            </button>
          </form>
        ))}
      </div>
    </PageHeader>
  );
}
