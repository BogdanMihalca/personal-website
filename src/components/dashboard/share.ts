import { toast } from "sonner";

interface SharedPost {
  title: string;
  slug: string;
  summary?: string;
  image?: string;
}

/** Sends a published post to the social media automation. */
export async function shareToSocial({
  title,
  slug,
  summary,
  image,
}: SharedPost) {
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
    toast.success("Sent to social media");
  } catch {
    toast.error("Couldn't share it. Check the share webhook.");
  }
}
