import { redirect } from "next/navigation";
import { PostEditor } from "@/components/dashboard/post-editor";
import { getCurrentUser, isStaff } from "@/lib/auth-guards";
import { cloudinaryAccount } from "@/lib/cloudinary";
import { getAllCategories, getAllTags } from "@/lib/data/taxonomy";

export default async function CreatePostPage() {
  if (!isStaff(await getCurrentUser())) redirect("/blog");
  const [{ categories }, { tags }] = await Promise.all([
    getAllCategories({ returnAll: true }),
    getAllTags({ returnAll: true }),
  ]);
  return (
    <PostEditor
      categories={categories}
      tags={tags}
      coverTools={{ upload: !!cloudinaryAccount(), make: false }}
    />
  );
}
