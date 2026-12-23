import { toast } from "sonner";

interface SharedPost {
  title: string;
  slug: string;
  summary?: string;
  image?: string;
}

/** Notes on their way: a second click would post the same note twice. */
const sending = new Set<string>();

/** Sends a published post to the social media automation. */
export async function shareToSocial({
  title,
  slug,
  summary,
  image,
}: SharedPost) {
  if (sending.has(slug)) return;
  sending.add(slug);
  const id = toast.loading("Sending to social media…");
  try {
    const response = await fetch("/api/automation/share-post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        content: summary || title,
        url: `${window.location.origin}/blog/${slug}`,
        imageUrl: image ?? "",
        tags: [],
      }),
    });
    if (!response.ok) throw new Error(String(response.status));
    toast.success("Sent to social media", { id });
  } catch {
    toast.error("Couldn't share it. Check the share webhook.", { id });
  } finally {
    sending.delete(slug);
  }
}
