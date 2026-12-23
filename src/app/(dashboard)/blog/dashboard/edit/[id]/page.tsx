import Link from "next/link";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { BehindDraft } from "@/components/dashboard/behind-draft";
import { PostEditor } from "@/components/dashboard/post-editor";
import { getCurrentUser, isStaff } from "@/lib/auth-guards";
import { cloudinaryAccount } from "@/lib/cloudinary";
import { hasEditorDesk } from "@/lib/data/editor-desk";
import { getRunForPost } from "@/lib/data/ideas";
import { getPostById } from "@/lib/data/posts";
import { getAllCategories, getAllTags } from "@/lib/data/taxonomy";
import { checksOf } from "@/lib/draft-checks";
import { toMarkdown } from "@/lib/to-markdown";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const user = await getCurrentUser();
  if (!isStaff(user)) redirect("/blog");

  const id = Number((await params).id);
  const post =
    Number.isInteger(id) && id > 0 && id <= 2_147_483_647
      ? await getPostById(id)
      : null;
  // The same rule the save action checks: your own notes, or any as an admin
  const allowed =
    post && (post.authorId === user.id || user.role === UserRole.ADMIN);

  if (!allowed) {
    return (
      <>
        <h1 className="text-[38px] leading-none font-semibold tracking-[-0.035em] md:text-[56px]">
          {post ? "Not yours to edit" : "No such note"}
        </h1>
        <p className="mt-5 mb-7 text-body">
          {post
            ? "Only its author or an admin can change this note."
            : "It may have been deleted."}
        </p>
        <Link href="/blog/dashboard" className="btn">
          Back to the dashboard
        </Link>
      </>
    );
  }

  const [{ categories }, { tags }, run] = await Promise.all([
    getAllCategories({ returnAll: true }),
    getAllTags({ returnAll: true }),
    getRunForPost(post.id),
  ]);
  const { seo } = post;
  const canAsk = user.role === UserRole.ADMIN && hasEditorDesk();

  return (
    <>
      {run && (
        <BehindDraft
          idea={run.idea.text}
          report={run.report}
          current={[post.title, post.shortDesc, toMarkdown(post.content)].join(
            "\n",
          )}
        />
      )}
      <PostEditor
        key={post.id}
        categories={categories}
        tags={tags}
        coverTools={{
          upload: !!cloudinaryAccount(),
          make: canAsk,
        }}
        canChangeText={canAsk}
        checks={checksOf(run?.report)}
        post={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          shortDesc: post.shortDesc ?? "",
          mainImage: post.mainImage ?? "",
          featured: post.featured,
          status: post.status,
          categoryId: post.categoryId,
          tags: post.tags.map(({ tagId }) => tagId),
          content:
            typeof post.content === "string"
              ? post.content
              : JSON.stringify(post.content ?? {}),
          seo: {
            metaTitle: seo?.metaTitle ?? "",
            metaDesc: seo?.metaDesc ?? "",
            ogTitle: seo?.ogTitle ?? "",
            ogDesc: seo?.ogDesc ?? "",
            ogImage: seo?.ogImage ?? "",
            keywords: seo?.keywords ?? "",
            canonicalUrl: seo?.canonicalUrl ?? "",
          },
        }}
      />
    </>
  );
}
